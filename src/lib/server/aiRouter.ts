import { GoogleGenAI } from "@google/genai";
import {
  AiHistoryMessage,
  AiImageAttachment,
  AiProviderName,
  AiProviderStatus,
} from "@/types/ai";

export interface AiGenerationParams {
  systemInstruction: string;
  userMessage: string;
  history: AiHistoryMessage[];
  image?: AiImageAttachment;
}

export interface AiGenerationResult {
  text: string;
  provider: AiProviderName;
  model: string;
}

function getEnvTrimmed(name: string): string {
  return (process.env[name] || "").trim().replace(/^["']|["']$/g, "");
}

function getGeminiApiKey(): string {
  return getEnvTrimmed("GEMINI_API_KEY") || getEnvTrimmed("GOOGLE_API_KEY");
}

function getGroqApiKey(): string {
  return getEnvTrimmed("GROQ_API_KEY");
}

function getOpenRouterApiKey(): string {
  return getEnvTrimmed("OPENROUTER_API_KEY");
}

export function getAiProviderStatus(): AiProviderStatus {
  const gemini = getGeminiApiKey().length > 10;
  const groq = getGroqApiKey().length > 10;
  const openrouter = getOpenRouterApiKey().length > 10;
  return {
    gemini,
    groq,
    openrouter,
    anyConfigured: gemini || groq || openrouter,
    visionEnabled: gemini || openrouter,
  };
}

function parseModelChain(envVarName: string, defaults: string[]): string[] {
  const raw = getEnvTrimmed(envVarName);
  if (!raw) return defaults;
  const custom = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return custom.length > 0
    ? [...custom, ...defaults.filter((d) => !custom.includes(d))]
    : defaults;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`TIMEOUT_${label}_${ms}ms`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * Provider Gemini (SDK officiel @google/genai — Interactions API)
 * - Modèles rapides et vérifiés sur le palier gratuit : gemini-3.5-flash-lite, gemini-3.1-flash-lite (~0.8s–1.3s).
 * - Utilise `apiVersion: "v1beta"` pour les entrées multimodales (photos d'exercices), requis par l'API Interactions.
 * - Timeout strict par tentative pour éviter tout blocage 504 sur Vercel.
 */
async function tryGemini(
  params: AiGenerationParams,
  deadlineMs: number
): Promise<AiGenerationResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY non configurée");
  }

  const models = parseModelChain("GEMINI_AI_MODELS", [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ]);

  const ai = params.image
    ? new GoogleGenAI({ apiKey, apiVersion: "v1beta" })
    : new GoogleGenAI({ apiKey });

  const historyPrefix =
    params.history.length > 0
      ? `Historique récent de l'échange :\n${params.history
          .slice(-8)
          .map(
            (m) =>
              `${m.role === "user" ? "Étudiant" : "Support PrépaSciences"}: ${m.text}`
          )
          .join("\n\n")}\n\nNouvelle question de l'étudiant :\n`
      : "";

  const fullTextPrompt = `${historyPrefix}${params.userMessage}`;
  let lastError: unknown = null;

  for (const model of models) {
    const remainingMs = deadlineMs - Date.now();
    if (remainingMs < 2000) break;

    const perAttemptMs = Math.min(params.image ? 11000 : 7500, remainingMs);

    try {
      const interactionInput = params.image
        ? [
            {
              type: "text" as const,
              text:
                fullTextPrompt ||
                "Analyse cette photo d'exercice et aide-moi à le résoudre.",
            },
            {
              type: "image" as const,
              data: params.image.base64,
              mime_type: params.image.mimeType,
            },
          ]
        : fullTextPrompt;

      const interaction = await withTimeout(
        ai.interactions.create({
          model,
          system_instruction: params.systemInstruction,
          input: interactionInput,
          store: false,
          generation_config: {
            max_output_tokens: 2048,
          },
        }),
        perAttemptMs,
        `GEMINI_${model}`
      );

      const text = (interaction.output_text || "").trim();
      if (text) {
        return { text, provider: "gemini", model };
      }
      lastError = new Error(`Réponse vide de Gemini (${model})`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(
        `[AI Router] Gemini model "${model}" failed, trying next:`,
        msg.slice(0, 180)
      );
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec Gemini");
}

/**
 * Provider Groq Free Tier (ultra-rapide : 0.3s à 1.1s, quotas généreux gratuits)
 * Modèles actifs vérifiés : openai/gpt-oss-120b, qwen/qwen3.8-27b, openai/gpt-oss-20b.
 */
async function tryGroq(
  params: AiGenerationParams,
  deadlineMs: number
): Promise<AiGenerationResult> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error("GROQ_API_KEY non configurée");
  }
  if (params.image) {
    throw new Error("Groq texte ignoré car une image est jointe");
  }

  const models = parseModelChain("GROQ_AI_MODELS", [
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-20b",
  ]);

  const messages = [
    { role: "system", content: params.systemInstruction },
    ...params.history.slice(-8).map((m) => ({
      role: m.role,
      content: m.text,
    })),
    { role: "user", content: params.userMessage },
  ];

  let lastError: unknown = null;

  for (const model of models) {
    const remainingMs = deadlineMs - Date.now();
    if (remainingMs < 1800) break;

    const perAttemptMs = Math.min(7500, remainingMs);

    try {
      const payload: Record<string, unknown> = {
        model,
        messages,
        max_tokens: 2200,
        temperature: 0.3,
      };
      if (model.startsWith("openai/gpt-oss")) {
        payload.reasoning_effort = "low";
      }

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(perAttemptMs),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`Groq HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = data?.choices?.[0]?.message?.content || "";
      const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      if (cleaned) {
        return { text: cleaned, provider: "groq", model };
      }
      lastError = new Error(`Réponse vide de Groq (${model})`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(
        `[AI Router] Groq model "${model}" failed, trying next:`,
        msg.slice(0, 180)
      );
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec Groq");
}

/**
 * Provider OpenRouter Free Auto-Router ("openrouter/free")
 * Filet de sécurité long terme avec timeout strict.
 */
async function tryOpenRouter(
  params: AiGenerationParams,
  deadlineMs: number
): Promise<AiGenerationResult> {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY non configurée");
  }

  const remainingMs = deadlineMs - Date.now();
  if (remainingMs < 2000) {
    throw new Error("Budget temps insuffisant pour OpenRouter");
  }

  const models = parseModelChain("OPENROUTER_AI_MODELS", ["openrouter/free"]);

  const userContent = params.image
    ? [
        {
          type: "text",
          text:
            params.userMessage ||
            "Analyse cette photo d'exercice et aide-moi à le résoudre.",
        },
        {
          type: "image_url",
          image_url: {
            url: `data:${params.image.mimeType};base64,${params.image.base64}`,
          },
        },
      ]
    : params.userMessage;

  const messages = [
    { role: "system", content: params.systemInstruction },
    ...params.history.slice(-8).map((m) => ({
      role: m.role,
      content: m.text,
    })),
    { role: "user", content: userContent },
  ];

  let lastError: unknown = null;

  for (const model of models) {
    const curRemaining = deadlineMs - Date.now();
    if (curRemaining < 2000) break;

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://www.prepasciences.com",
          "X-Title": "PrepaSciences CPGE Support",
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 2200,
          temperature: 0.3,
        }),
        signal: AbortSignal.timeout(Math.min(8000, curRemaining)),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`OpenRouter HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = data?.choices?.[0]?.message?.content || "";
      const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      if (cleaned) {
        return { text: cleaned, provider: "openrouter", model: data.model || model };
      }
      lastError = new Error(`Réponse vide d'OpenRouter (${model})`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Router] OpenRouter "${model}" failed:`, msg.slice(0, 180));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec OpenRouter");
}

/**
 * Routeur multi-fournisseurs ultra-rapide et anti-timeout (budget global 20s) :
 * - Avec photo : Gemini v1beta (gemini-3.5-flash-lite -> gemini-3.1-flash-lite) -> OpenRouter
 * - Texte seul : Groq (0.3s–1.1s, quotas généreux) -> Gemini (0.9s–1.1s) -> OpenRouter
 * Préserve le quota Gemini pour les photos tout en garantissant des réponses quasi instantanées.
 */
export async function generateAiResponse(
  params: AiGenerationParams
): Promise<AiGenerationResult> {
  const status = getAiProviderStatus();
  if (!status.anyConfigured) {
    throw new Error("NO_PROVIDER_CONFIGURED");
  }

  const deadlineMs = Date.now() + 20000;
  const attempts: Array<{
    name: AiProviderName;
    fn: () => Promise<AiGenerationResult>;
  }> = [];

  if (params.image) {
    if (status.gemini)
      attempts.push({ name: "gemini", fn: () => tryGemini(params, deadlineMs) });
    if (status.openrouter)
      attempts.push({
        name: "openrouter",
        fn: () => tryOpenRouter(params, deadlineMs),
      });
    if (attempts.length === 0) {
      throw new Error("NO_VISION_PROVIDER");
    }
  } else {
    if (status.groq)
      attempts.push({ name: "groq", fn: () => tryGroq(params, deadlineMs) });
    if (status.gemini)
      attempts.push({ name: "gemini", fn: () => tryGemini(params, deadlineMs) });
    if (status.openrouter)
      attempts.push({
        name: "openrouter",
        fn: () => tryOpenRouter(params, deadlineMs),
      });
  }

  const errors: string[] = [];
  for (const attempt of attempts) {
    if (deadlineMs - Date.now() < 1500) break;
    try {
      return await attempt.fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${attempt.name}: ${msg}`);
    }
  }

  throw new Error(`ALL_PROVIDERS_FAILED (${errors.join(" | ")})`);
}
