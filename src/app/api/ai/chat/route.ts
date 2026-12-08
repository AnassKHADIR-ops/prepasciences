import { NextResponse } from "next/server";
import { checkRateLimit, getServerSession } from "@/lib/server/authSecurity";
import { matchPlatformResources } from "@/lib/server/aiCatalogMatcher";
import { generateAiResponse, getAiProviderStatus } from "@/lib/server/aiRouter";
import {
  AiChatRequest,
  AiChatResponse,
  AiChatStatusResponse,
  AiHistoryMessage,
  AiImageAttachment,
  AiMode,
  AiQuotaInfo,
  AiSubject,
} from "@/types/ai";
import { UserProfile } from "@/types/auth";

export const runtime = "nodejs";
export const maxDuration = 30;

// ── Quota journalier par utilisateur (protège les quotas gratuits Gemini/Groq/OpenRouter) ──
const dailyUsageMap = new Map<string, { day: string; count: number }>();

function getUtcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyLimitForUser(user: UserProfile | null): number {
  if (!user) return 0;
  if (user.role === "admin" || user.role === "teacher") {
    return 200;
  }
  const configured = Number.parseInt((process.env.AI_STUDENT_DAILY_LIMIT || "25").trim(), 10);
  return Number.isFinite(configured) && configured > 0 ? Math.min(configured, 100) : 25;
}

function readUserQuota(user: UserProfile | null): AiQuotaInfo {
  if (!user) {
    return { used: 0, limit: 0, remaining: 0, role: "guest" };
  }
  const limit = getDailyLimitForUser(user);
  const key = user.email.toLowerCase();
  const today = getUtcDayKey();
  const rec = dailyUsageMap.get(key);
  const used = rec && rec.day === today ? rec.count : 0;
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    role: user.role,
  };
}

function incrementUserQuota(user: UserProfile): AiQuotaInfo {
  const key = user.email.toLowerCase();
  const today = getUtcDayKey();
  const rec = dailyUsageMap.get(key);
  const nextCount = rec && rec.day === today ? rec.count + 1 : 1;
  dailyUsageMap.set(key, { day: today, count: nextCount });
  return readUserQuota(user);
}

function isAuthorizedUser(user: UserProfile | null): boolean {
  if (!user) return false;
  if (user.role === "admin" || user.role === "teacher") return true;
  // Tous les étudiants actifs (Offre Maths, Offre PC ou Pack Intégral) ont accès au Tuteur IA
  return user.role === "student" && user.status === "active";
}

function buildSystemInstruction(params: {
  user: UserProfile;
  subject: AiSubject;
  inferredSubject: "pc" | "maths" | "both";
  mode: AiMode;
  resourcesContext: string;
}): string {
  const modeGuidance =
    params.mode === "guide"
      ? `MODE PÉDAGOGIQUE ACTIF : « Indice guidé étape par étape ».
- NE donne PAS la réponse finale d'un coup si l'étudiant bloque sur un exercice.
- Identifie d'abord la méthode/loi physique ou le théorème mathématique clé à mobiliser.
- Donne la 1ère étape claire (mise en équation, symétries/invariances, changement de variable, hypothèses) et pose une courte question de relance pour faire réfléchir l'étudiant.
- Précise qu'il peut cliquer sur « Correction complète » s'il veut la rédaction intégrale.`
      : `MODE PÉDAGOGIQUE ACTIF : « Correction complète type concours CPGE ».
- Rédige une solution rigoureuse, structurée et digne d'une excellente copie de concours (CNC, Mines-Ponts, Centrale, CCINP, X-ENS).
- Structure claire : 1) Hypothèses & cadre / Modélisation, 2) Démonstration & calculs détaillés étape par étape, 3) Résultat encadré/mis en valeur + vérification rapide (homogénéité dimensionnelle en Physique, cas limites ou vérification en Maths), 4) Pièges classiques à éviter.`;

  const subjectLine =
    params.subject === "maths" || params.inferredSubject === "maths"
      ? "Discipline principale détectée : Mathématiques CPGE (Pôle Pr. Anass Khadir — quiz.anasskhadir.com)."
      : params.subject === "pc" || params.inferredSubject === "pc"
      ? "Discipline principale détectée : Physique-Chimie CPGE (Pôle Pr. Hassan Eddams — /eddams)."
      : "Discipline : Mathématiques et/ou Physique-Chimie CPGE (les deux pôles PrépaSciences).";

  return `Tu es le Tuteur IA Officiel de **PrépaSciences CPGE** (plateforme fondée par Pr. Anass Khadir en Mathématiques et Pr. Hassan Eddams en Physique-Chimie pour les classes préparatoires MPSI, PCSI, TSI, MP, MP*, PSI, PC, PT, ECS/ECT au Maroc et en France).

Profil de l'utilisateur connecté : ${params.user.fullName} (filière ${params.user.filiere || "CPGE"}).
${subjectLine}

${modeGuidance}

RÈGLES DE FORMATTAGE & QUALITÉ :
1. Réponds toujours en français clair, bienveillant, exigeant et rigoureux (niveau CPGE).
2. Écris TOUTES les formules mathématiques et physiques en LaTeX standard :
   - Formules en ligne : $...$ (ex: $\\vec{E} = -\\overrightarrow{\\text{grad}}\\,V$, $\\det(A - \\lambda I_n) = 0$)
   - Équations centrées importantes : $$...$$ sur des lignes séparées.
   - N'utilise jamais de balises HTML brutes.
3. Si la question porte sur l'orientation dans les plateformes PrépaSciences, indique clairement où trouver les ressources correspondantes (Pôle Physique-Chimie dans « Cours / TDs / Concours / Références » et Pôle Mathématiques sur la plateforme Pr. Anass Khadir).
4. Mentionne naturellement (sans inventer de liens fictifs) les ressources pertinentes ci-dessous — l'interface affichera automatiquement des cartes cliquables juste en dessous de ta réponse :

RESSOURCES PRÉPASCIENCES PERTINENTES DÉTECTÉES :
${params.resourcesContext}

5. Reste concis mais complet (évite le remplissage inutile). Si une photo d'exercice est floue ou partielle, précise ce que tu arrives à lire et demande confirmation des données manquantes.`;
}

function buildLocalOrientationFallback(
  message: string,
  resourcesContext: string,
  isStaff: boolean
): string {
  const base = `J'ai analysé ta demande (« ${message.slice(0, 120)}${message.length > 120 ? "…" : ""} ») et sélectionné ci-dessous les **ressources PrépaSciences les plus pertinentes** (cours, TDs corrigés, annales et liens directs vers les plateformes Maths et Physique-Chimie).`;

  if (isStaff) {
    return `${base}

> **Mode orientation locale actif** : aucune clé API IA gratuite n'est encore configurée sur cet environnement.
> Ajoute simplement \`GEMINI_API_KEY\` (Google AI Studio — gratuit, active aussi la lecture de photos d'exercices), \`GROQ_API_KEY\` (Groq — gratuit, 1 000 req/jour) et/ou \`OPENROUTER_API_KEY\` dans \`.env.local\` et dans Vercel pour activer la résolution pas à pas.`;
  }

  return `${base}

*La résolution IA détaillée est momentanément en maintenance ou saturée ; clique directement sur les fiches, cours et TDs recommandés ci-dessous pour avancer immédiatement.*`;
}

// ── GET /api/ai/chat : Statut d'accès, quota restant et disponibilité des fournisseurs ──
export async function GET() {
  const session = await getServerSession();
  const providers = getAiProviderStatus();
  const authorized = isAuthorizedUser(session);
  const quota = readUserQuota(session);

  const payload: AiChatStatusResponse = {
    authenticated: Boolean(session),
    authorized,
    userStatus: session?.status,
    userName: session?.fullName,
    userRole: session?.role,
    quota,
    providers,
  };

  return NextResponse.json(payload, { status: 200 });
}

// ── POST /api/ai/chat : Question texte/photo -> Orientation catalogue + Résolution IA multi-fournisseurs ──
export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json<AiChatResponse>(
        {
          success: false,
          error: "Connecte-toi avec ton compte PrépaSciences pour utiliser le Tuteur IA.",
        },
        { status: 401 }
      );
    }

    if (!isAuthorizedUser(session)) {
      const msg =
        session.status === "pending"
          ? "Ton compte est en attente de validation par tes professeurs. Dès activation, tu auras accès au Tuteur IA Maths & PC."
          : "Ton accès est actuellement suspendu. Contacte le support PrépaSciences sur WhatsApp.";
      return NextResponse.json<AiChatResponse>(
        { success: false, error: msg },
        { status: 403 }
      );
    }

    // Protection anti-rafale (max 6 requêtes / minute par utilisateur)
    const burst = checkRateLimit(`ai-burst:${session.email.toLowerCase()}`, 6, 60 * 1000);
    if (!burst.allowed) {
      return NextResponse.json<AiChatResponse>(
        {
          success: false,
          error: `Doucement ! Patiente ${burst.retryAfterSec} secondes avant d'envoyer une nouvelle question.`,
          quota: readUserQuota(session),
        },
        { status: 429 }
      );
    }

    // Vérification du quota journalier
    const currentQuota = readUserQuota(session);
    if (currentQuota.remaining <= 0) {
      return NextResponse.json<AiChatResponse>(
        {
          success: false,
          error: `Tu as atteint ta limite quotidienne de ${currentQuota.limit} questions IA pour aujourd'hui. Ton quota sera réinitialisé demain à minuit UTC.`,
          quota: currentQuota,
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as AiChatRequest | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json<AiChatResponse>(
        { success: false, error: "Requête invalide." },
        { status: 400 }
      );
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const subject: AiSubject =
      body.subject === "pc" || body.subject === "maths" || body.subject === "auto"
        ? body.subject
        : "auto";
    const mode: AiMode = body.mode === "solution" ? "solution" : "guide";

    // Validation de l'image optionnelle (max ~2.5 Mo en base64)
    let image: AiImageAttachment | undefined;
    if (body.image && typeof body.image === "object") {
      const mime = body.image.mimeType;
      const b64 = typeof body.image.base64 === "string" ? body.image.base64.trim() : "";
      const allowedMime = mime === "image/jpeg" || mime === "image/png" || mime === "image/webp";
      if (!allowedMime || !b64) {
        return NextResponse.json<AiChatResponse>(
          { success: false, error: "Format d'image non supporté (utilise JPG, PNG ou WebP)." },
          { status: 400 }
        );
      }
      if (b64.length > 3_500_000) {
        return NextResponse.json<AiChatResponse>(
          { success: false, error: "L'image est trop lourde (maximum 2,5 Mo)." },
          { status: 413 }
        );
      }
      image = { base64: b64, mimeType: mime };
    }

    if (!message && !image) {
      return NextResponse.json<AiChatResponse>(
        { success: false, error: "Pose une question ou joins une photo d'exercice." },
        { status: 400 }
      );
    }

    if (message.length > 2500) {
      return NextResponse.json<AiChatResponse>(
        { success: false, error: "Ta question est trop longue (maximum 2 500 caractères)." },
        { status: 400 }
      );
    }

    const history: AiHistoryMessage[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (m): m is AiHistoryMessage =>
              Boolean(m) &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.text === "string" &&
              m.text.trim().length > 0
          )
          .slice(-8)
          .map((m) => ({
            role: m.role,
            text: m.text.trim().slice(0, 1500),
          }))
      : [];

    // 1. Moteur local d'orientation & recommandation (0 €, instantané, Maths + PC)
    const searchBasis =
      message ||
      (subject === "maths"
        ? "exercice mathematiques cpge"
        : subject === "pc"
        ? "exercice physique chimie cpge"
        : "exercice cpge maths physique chimie");
    const matched = matchPlatformResources(searchBasis, subject, 4);

    // 2. Si aucune clé IA n'est encore configurée, répondre proprement avec l'orientation locale
    const providerStatus = getAiProviderStatus();
    if (!providerStatus.anyConfigured) {
      const isStaff = session.role === "admin" || session.role === "teacher";
      return NextResponse.json<AiChatResponse>(
        {
          success: true,
          reply: buildLocalOrientationFallback(
            message || "Photo d'exercice",
            matched.promptContext,
            isStaff
          ),
          resources: matched.resources,
          provider: "local",
          model: "catalog-matcher-v1",
          quota: currentQuota,
          fallbackLocalOnly: true,
        },
        { status: 200 }
      );
    }

    if (image && !providerStatus.visionEnabled) {
      return NextResponse.json<AiChatResponse>(
        {
          success: false,
          error:
            "L'analyse de photos d'exercices nécessite une clé GEMINI_API_KEY (gratuite sur Google AI Studio). Tu peux déjà poser ta question en texte !",
          resources: matched.resources,
          quota: currentQuota,
        },
        { status: 422 }
      );
    }

    // 3. Appel au routeur multi-fournisseurs (Gemini -> Groq -> OpenRouter)
    const systemInstruction = buildSystemInstruction({
      user: session,
      subject,
      inferredSubject: matched.inferredSubject,
      mode,
      resourcesContext: matched.promptContext,
    });

    try {
      const aiResult = await generateAiResponse({
        systemInstruction,
        userMessage: message || "Analyse cette photo d'exercice et aide-moi à le résoudre.",
        history,
        image,
      });

      const updatedQuota = incrementUserQuota(session);

      return NextResponse.json<AiChatResponse>(
        {
          success: true,
          reply: aiResult.text,
          resources: matched.resources,
          provider: aiResult.provider,
          model: aiResult.model,
          quota: updatedQuota,
        },
        { status: 200 }
      );
    } catch (aiErr) {
      console.error("[/api/ai/chat] All AI providers failed:", aiErr);
      const isStaff = session.role === "admin" || session.role === "teacher";
      return NextResponse.json<AiChatResponse>(
        {
          success: true,
          reply: buildLocalOrientationFallback(
            message || "Ta question",
            matched.promptContext,
            isStaff
          ),
          resources: matched.resources,
          provider: "local",
          model: "fallback-local",
          quota: currentQuota,
          fallbackLocalOnly: true,
        },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("[/api/ai/chat] Unexpected error:", err);
    return NextResponse.json<AiChatResponse>(
      {
        success: false,
        error: "Une erreur interne est survenue. Réessaie dans quelques instants.",
      },
      { status: 500 }
    );
  }
}
