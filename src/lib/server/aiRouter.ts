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
  return custom.length > 0 ? [...custom, ...defaults.filter((d) => !custom.includes(d))] : defaults;
}

/**
 * Provider 1: Google Gemini API (Official @google/genai SDK — Interactions API)
 * Free Tier models (no credit card): gemini-4-hydrogen, gemini-3.5-flash-lite, gemini-3.1-flash-lite.
 * Supports multimodal vision (photos of exercises, handwritten work, PDF screenshots).
 */
async function tryGemini(params: AiGenerationParams): Promise<AiGenerationResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY non configurée");
  }

  const models = parseModelChain("GEMINI_AI_MODELS", [
    "gemini-4-hydrogen",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ]);

  const ai = new GoogleGenAI({ apiKey });

  // Format recent conversation history into a concise multi-turn transcript
  const historyPrefix =
    params.history.length > 0
      ? `Historique récent de l'échange :\n${params.history
          .slice(-6)
          .map((m) => `${m.role === "user" ? "Étudiant" : "Tuteur PrépaSciences"}: ${m.text}`)
          .join("\n\n")}\n\nNouvelle question de l'étudiant :\n`
      : "";

  const fullTextPrompt = `${historyPrefix}${params.userMessage}`;

  let lastError: unknown = null;

  for (const model of models) {
    try {
      const interactionInput = params.image
        ? [
            {
              type: "text" as const,
              text: fullTextPrompt || "Analyse cette image d'exercice et aide-moi à le résoudre.",
            },
            {
              type: "image" as const,
              data: params.image.base64,
              mime_type: params.image.mimeType,
            },
          ]
        : fullTextPrompt;

      const interaction = await ai.interactions.create({
        model,
        system_instruction: params.systemInstruction,
        input: interactionInput,
        store: false,
        generation_config: {
          max_output_tokens: 2048,
        },
      });

      const text = (interaction.output_text || "").trim();
      if (text) {
        return { text, provider: "gemini", model };
      }
      lastError = new Error(`Réponse vide de Gemini (${model})`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Router] Gemini model "${model}" failed, trying next:`, msg.slice(0, 180));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec Gemini");
}

/**
 * Provider 2: Groq Free Tier (OpenAI-compatible REST API — ultra-fast, 1000 RPD free)
 * Ideal high-throughput text fallback when Gemini free RPM is saturated.
 */
async function tryGroq(params: AiGenerationParams): Promise<AiGenerationResult> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error("GROQ_API_KEY non configurée");
  }
  if (params.image) {
    throw new Error("Groq texte ignoré car une image est jointe");
  }

  const models = parseModelChain("GROQ_AI_MODELS", [
    "openai/gpt-oss-120b",
    "qwen/qwen3-32b",
    "llama-3.3-70b-versatile",
  ]);

  const messages = [
    { role: "system", content: params.systemInstruction },
    ...params.history.slice(-6).map((m) => ({
      role: m.role,
      content: m.text,
    })),
    { role: "user", content: params.userMessage },
  ];

  let lastError: unknown = null;

  for (const model of models) {
    try {
      const payload: Record<string, unknown> = {
        model,
        messages,
        max_tokens: 2500,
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
        signal: AbortSignal.timeout(22000),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`Groq HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      // Strip optional <think>...</think> blocks from reasoning models
      const raw = data?.choices?.[0]?.message?.content || "";
      const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      if (cleaned) {
        return { text: cleaned, provider: "groq", model };
      }
      lastError = new Error(`Réponse vide de Groq (${model})`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Router] Groq model "${model}" failed, trying next:`, msg.slice(0, 180));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec Groq");
}

/**
 * Provider 3: OpenRouter Free Auto-Router ("openrouter/free")
 * Ultimate long-term resilience safety net: never breaks on model deprecations
 * because OpenRouter automatically routes to an active free model.
 */
async function tryOpenRouter(params: AiGenerationParams): Promise<AiGenerationResult> {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY non configurée");
  }

  const models = parseModelChain("OPENROUTER_AI_MODELS", ["openrouter/free"]);

  const userContent = params.image
    ? [
        {
          type: "text",
          text: params.userMessage || "Analyse cette image d'exercice et aide-moi à le résoudre.",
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
    ...params.history.slice(-6).map((m) => ({
      role: m.role,
      content: m.text,
    })),
    { role: "user", content: userContent },
  ];

  let lastError: unknown = null;

  for (const model of models) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://www.prepasciences.com",
          "X-Title": "PrepaSciences CPGE AI Tutor",
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 2500,
          temperature: 0.3,
        }),
        signal: AbortSignal.timeout(25000),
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
 * Unified Resilient Multi-Provider Failover Chain:
 * - With image: Gemini (vision) -> OpenRouter (free)
 * - Text-only: Gemini -> Groq (1000 RPD fast) -> OpenRouter (auto-router safety net)
 */
export async function generateAiResponse(
  params: AiGenerationParams
): Promise<AiGenerationResult> {
  const status = getAiProviderStatus();
  if (!status.anyConfigured) {
    throw new Error("NO_PROVIDER_CONFIGURED");
  }

  const attempts: Array<{ name: AiProviderName; fn: () => Promise<AiGenerationResult> }> = [];

  if (params.image) {
    if (status.gemini) attempts.push({ name: "gemini", fn: () => tryGemini(params) });
    if (status.openrouter) attempts.push({ name: "openrouter", fn: () => tryOpenRouter(params) });
    if (attempts.length === 0) {
      throw new Error("NO_VISION_PROVIDER");
    }
  } else {
    if (status.gemini) attempts.push({ name: "gemini", fn: () => tryGemini(params) });
    if (status.groq) attempts.push({ name: "groq", fn: () => tryGroq(params) });
    if (status.openrouter) attempts.push({ name: "openrouter", fn: () => tryOpenRouter(params) });
  }

  const errors: string[] = [];
  for (const attempt of attempts) {
    try {
      return await attempt.fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${attempt.name}: ${msg}`);
    }
  }

  throw new Error(`ALL_PROVIDERS_FAILED (${errors.join(" | ")})`);
}
