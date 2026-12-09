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

/**
 * Filtre de flux en temps réel :
 * - Supprime les blocs <think>...</think> des modèles de raisonnement
 * - Retient toute fin de message contenant la balise interne [[ESCALADE_PROF|...]]
 *   pour ne jamais l'afficher à l'étudiant pendant le streaming.
 */
function createCleanStreamFilter(onDelta: (chunk: string) => void) {
  let rawFull = "";
  let emittedLength = 0;
  let inThink = false;
  let pending = "";

  const flushSafe = (final: boolean) => {
    while (pending.length > 0) {
      if (inThink) {
        const endIdx = pending.search(/<\/think>/i);
        if (endIdx === -1) {
          if (final) pending = "";
          else if (pending.length > 12) pending = pending.slice(-12);
          return;
        }
        pending = pending.slice(endIdx + 8);
        inThink = false;
        continue;
      }

      const thinkIdx = pending.search(/<think>/i);
      const tagIdx = pending.indexOf("[[ESCALADE_PROF");

      if (thinkIdx !== -1 && (tagIdx === -1 || thinkIdx < tagIdx)) {
        if (thinkIdx > 0) {
          const out = pending.slice(0, thinkIdx);
          onDelta(out);
          emittedLength += out.length;
        }
        pending = pending.slice(thinkIdx + 7);
        inThink = true;
        continue;
      }

      if (tagIdx !== -1) {
        if (tagIdx > 0) {
          const out = pending.slice(0, tagIdx);
          onDelta(out);
          emittedLength += out.length;
        }
        // Tout ce qui suit [[ESCALADE_PROF est retenu jusqu'à la fin (traité par extractEscalationTag)
        pending = "";
        return;
      }

      if (final) {
        if (pending.length > 0) {
          onDelta(pending);
          emittedLength += pending.length;
          pending = "";
        }
        return;
      }

      // Garder une petite marge de 18 caractères pour ne pas couper un début de "<think>" ou "[[ESCALADE_PROF"
      const holdBack = 18;
      if (pending.length > holdBack) {
        const out = pending.slice(0, pending.length - holdBack);
        onDelta(out);
        emittedLength += out.length;
        pending = pending.slice(pending.length - holdBack);
      }
      return;
    }
  };

  return {
    push(chunk: string) {
      if (!chunk) return;
      rawFull += chunk;
      pending += chunk;
      flushSafe(false);
    },
    finish(): string {
      flushSafe(true);
      return rawFull.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    },
    hasEmitted(): boolean {
      return emittedLength > 0;
    },
  };
}

async function consumeOpenAiSseStream(
  res: Response,
  onDelta: (chunk: string) => void
): Promise<string> {
  if (!res.body) {
    throw new Error("Flux SSE absent");
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const filter = createCleanStreamFilter(onDelta);
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string | null } }>;
          };
          const piece = parsed.choices?.[0]?.delta?.content;
          if (typeof piece === "string" && piece.length > 0) {
            filter.push(piece);
          }
        } catch {
          // Ignorer les lignes de keep-alive partielles
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return filter.finish();
}

async function tryGroqStream(
  params: AiGenerationParams,
  deadlineMs: number,
  onDelta: (chunk: string) => void
): Promise<AiGenerationResult> {
  const apiKey = getGroqApiKey();
  if (!apiKey) throw new Error("GROQ_API_KEY non configurée");
  if (params.image) throw new Error("Groq ignoré pour image");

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
    if (remainingMs < 2000) break;

    let emittedAny = false;
    try {
      const payload: Record<string, unknown> = {
        model,
        messages,
        max_tokens: 2200,
        temperature: 0.3,
        stream: true,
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
        signal: AbortSignal.timeout(Math.min(16000, remainingMs)),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`Groq Stream HTTP ${res.status}: ${errBody.slice(0, 160)}`);
      }

      const fullText = await consumeOpenAiSseStream(res, (chunk) => {
        emittedAny = true;
        onDelta(chunk);
      });

      if (fullText) {
        return { text: fullText, provider: "groq", model };
      }
      lastError = new Error(`Flux vide Groq (${model})`);
    } catch (err) {
      if (emittedAny) {
        // Si des tokens ont déjà été envoyés au client, ne pas repartir sur un autre modèle
        throw err;
      }
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Router Stream] Groq "${model}" failed:`, msg.slice(0, 160));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec Groq Stream");
}

async function tryOpenRouterStream(
  params: AiGenerationParams,
  deadlineMs: number,
  onDelta: (chunk: string) => void
): Promise<AiGenerationResult> {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) throw new Error("OPENROUTER_API_KEY non configurée");

  const remainingMs = deadlineMs - Date.now();
  if (remainingMs < 2000) throw new Error("Budget temps insuffisant pour OpenRouter");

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

    let emittedAny = false;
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
          stream: true,
        }),
        signal: AbortSignal.timeout(Math.min(15000, curRemaining)),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`OpenRouter Stream HTTP ${res.status}: ${errBody.slice(0, 160)}`);
      }

      const fullText = await consumeOpenAiSseStream(res, (chunk) => {
        emittedAny = true;
        onDelta(chunk);
      });

      if (fullText) {
        return { text: fullText, provider: "openrouter", model };
      }
      lastError = new Error(`Flux vide OpenRouter (${model})`);
    } catch (err) {
      if (emittedAny) throw err;
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Router Stream] OpenRouter "${model}" failed:`, msg.slice(0, 160));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Échec OpenRouter Stream");
}

/**
 * Génération en streaming mot par mot (SSE) :
 * - Texte : Groq Stream (premier token < 200ms) -> Gemini -> OpenRouter Stream
 * - Photo : Gemini v1beta -> OpenRouter Stream
 */
export async function generateAiResponseStream(
  params: AiGenerationParams,
  onDelta: (chunk: string) => void
): Promise<AiGenerationResult> {
  const status = getAiProviderStatus();
  if (!status.anyConfigured) {
    throw new Error("NO_PROVIDER_CONFIGURED");
  }

  const deadlineMs = Date.now() + 24000;
  const errors: string[] = [];

  if (params.image) {
    if (status.gemini) {
      try {
        const res = await tryGemini(params, deadlineMs);
        const clean = res.text.replace(/\[\[ESCALADE_PROF\|[^\]]+\]\]/gi, "").trim();
        onDelta(clean);
        return res;
      } catch (err) {
        errors.push(`gemini: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    if (status.openrouter && deadlineMs - Date.now() > 2000) {
      try {
        return await tryOpenRouterStream(params, deadlineMs, onDelta);
      } catch (err) {
        errors.push(`openrouter: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    throw new Error(`ALL_VISION_PROVIDERS_FAILED (${errors.join(" | ")})`);
  }

  // Texte : Groq SSE en priorité (ultra-rapide, mot par mot en direct)
  if (status.groq) {
    try {
      return await tryGroqStream(params, deadlineMs, onDelta);
    } catch (err) {
      errors.push(`groq: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Secours Gemini rapide (~0.9s)
  if (status.gemini && deadlineMs - Date.now() > 2000) {
    try {
      const res = await tryGemini(params, deadlineMs);
      const clean = res.text.replace(/\[\[ESCALADE_PROF\|[^\]]+\]\]/gi, "").trim();
      onDelta(clean);
      return res;
    } catch (err) {
      errors.push(`gemini: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Filet OpenRouter SSE
  if (status.openrouter && deadlineMs - Date.now() > 2000) {
    try {
      return await tryOpenRouterStream(params, deadlineMs, onDelta);
    } catch (err) {
      errors.push(`openrouter: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  throw new Error(`ALL_PROVIDERS_FAILED (${errors.join(" | ")})`);
}
