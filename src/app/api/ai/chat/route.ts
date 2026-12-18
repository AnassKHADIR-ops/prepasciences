import { NextResponse } from "next/server";
import { checkRateLimit, getServerSession } from "@/lib/server/authSecurity";
import { matchPlatformResources } from "@/lib/server/aiCatalogMatcher";
import { matchTrackDocuments } from "@/lib/server/aiAgent";
import { findNotionPages, notionPagesContext } from "@/lib/server/aiDocPages";
import type { AiPageHit } from "@/types/ai";
import { DEFAULT_TRACK, normalizeTrack, type TrackId } from "@/lib/tracks";
import { PLATFORM_RUBRIQUES } from "@/lib/server/aiKnowledge";
import {
  generateAiResponse,
  generateAiResponseStream,
  getAiProviderStatus,
} from "@/lib/server/aiRouter";
import {
  getProfessorTarget,
  getTelegramRelayStatus,
  getWhatsappRelayStatus,
} from "@/lib/server/professorNotify";
import {
  AiChatRequest,
  AiChatResponse,
  AiChatStatusResponse,
  AiEscalationReason,
  AiEscalationSuggestion,
  AiHistoryMessage,
  AiImageAttachment,
  AiMode,
  AiQuotaInfo,
  AiSubject,
} from "@/types/ai";
import { UserProfile } from "@/types/auth";

export const runtime = "nodejs";
export const maxDuration = 30;

// ── Protection silencieuse anti-abus (non affichée à l'étudiant) ──
const dailyUsageMap = new Map<string, { day: string; count: number }>();

function getUtcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyLimitForUser(user: UserProfile | null): number {
  if (!user) return 0;
  if (user.role === "admin" || user.role === "teacher") {
    return 250;
  }
  const configured = Number.parseInt((process.env.AI_STUDENT_DAILY_LIMIT || "40").trim(), 10);
  return Number.isFinite(configured) && configured > 0 ? Math.min(configured, 150) : 40;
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

function detectDirectEscalationIntent(
  message: string,
  hadPhoto: boolean,
  inferredSubject: "pc" | "maths" | "both",
  explicitSubject: AiSubject,
  currentPath?: string
): AiEscalationSuggestion | null {
  const lower = message
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const isProblem =
    /\b(signaler|probleme|bug|marche pas|ne marche pas|lien casse|pdf casse|ne s ouvre pas|erreur dans le corrige|erreur dans le cours|faute dans|acces bloque|compte bloque)\b/.test(
      lower
    );
  const isAskProf =
    /\b(contacter le prof|envoyer au prof|envoyer a mon prof|envoyer mon essai|transmettre au prof|montrer au prof|parler au prof|aide du prof|professeur de maths|professeur de physique|prof de maths|prof de pc)\b/.test(
      lower
    );
  const isAttempt =
    hadPhoto ||
    /\b(mon essai|voici mon essai|j ai essaye|mon brouillon|ma tentative|verifie ma reponse|corrige mon essai)\b/.test(
      lower
    );

  if (!isProblem && !isAskProf && !isAttempt) {
    return null;
  }

  let pole: "maths" | "pc";
  if (explicitSubject === "maths" || inferredSubject === "maths" || /\b(maths|mathematique|khadir)\b/.test(lower)) {
    pole = "maths";
  } else if (explicitSubject === "pc" || inferredSubject === "pc" || /\b(physique|chimie|pc|eddams)\b/.test(lower)) {
    pole = "pc";
  } else if (currentPath?.startsWith("/eddams")) {
    pole = "pc";
  } else {
    pole = "maths";
  }

  const reason: AiEscalationReason = isProblem ? "probleme" : isAttempt ? "essai" : "blocage";
  const target = getProfessorTarget(pole);
  const summary = message.trim()
    ? message.trim().slice(0, 220)
    : "Photo d'exercice / essai partagé par l'étudiant";

  return {
    pole,
    reason,
    professorName: target.name,
    summary,
  };
}

function extractEscalationTag(
  rawReply: string,
  fallbackPole: "maths" | "pc"
): { cleanReply: string; escalation?: AiEscalationSuggestion } {
  const tagRegex =
    /\[\[ESCALADE_PROF\|pole=(maths|pc)\|reason=(essai|blocage|probleme)\|summary=([^\]]+)\]\]/i;
  const match = rawReply.match(tagRegex);
  if (!match) {
    return { cleanReply: rawReply.trim() };
  }

  const pole = (match[1]?.toLowerCase() === "maths" ? "maths" : match[1]?.toLowerCase() === "pc" ? "pc" : fallbackPole) as
    | "maths"
    | "pc";
  const reason = (match[2]?.toLowerCase() || "blocage") as AiEscalationReason;
  const summary = (match[3] || "").trim().slice(0, 260);
  const target = getProfessorTarget(pole);

  const cleanReply = rawReply.replace(tagRegex, "").replace(/\n{3,}/g, "\n\n").trim();

  return {
    cleanReply,
    escalation: {
      pole,
      reason,
      professorName: target.name,
      summary,
    },
  };
}

function buildSystemInstruction(params: {
  user: UserProfile;
  subject: AiSubject;
  inferredSubject: "pc" | "maths" | "both";
  mode: AiMode;
  resourcesContext: string;
  chapterContextLabel?: string;
}): string {
  const modeGuidance = `APPROCHE PÉDAGOGIQUE ADAPTATIVE :
- Adapte naturellement ta réponse à la demande exacte de l'étudiant :
  • S'il demande une méthode, une explication de cours, un plan de travail ou une correction complète, réponds de façon claire, rigoureuse et complète (digne d'une excellente copie de concours CPGE : cadre/hypothèses, étapes détaillées, résultat mis en valeur et vérification rapide).
  • S'il partage son essai ou dit simplement qu'il bloque sur un exercice, valorise ce qui est juste, repère précisément l'endroit du blocage, donne la clé de déblocage et guide-le clairement vers la solution.`;

  const subjectLine =
    params.subject === "maths" || params.inferredSubject === "maths"
      ? "Discipline principale : Mathématiques CPGE (Pr. Anass Khadir)."
      : params.subject === "pc" || params.inferredSubject === "pc"
      ? "Discipline principale : Physique-Chimie CPGE (Pr. Hassan Eddams)."
      : "Discipline : Mathématiques et/ou Physique-Chimie CPGE.";

  const resourceBlock = params.resourcesContext
    ? `DOCUMENTS & RUBRIQUES PRÉPASCIENCES SÉLECTIONNÉS POUR CETTE QUESTION :
${params.resourcesContext}
- L'interface affiche automatiquement ces cartes cliquables sous ta réponse : l'étudiant peut OUVRIR le PDF directement dans la page (visionneuse intégrée), sans téléchargement.
- Ne recopie pas ces liens en markdown. Nomme naturellement le chapitre, le TD, le corrigé, la fiche, l'annale ou l'ouvrage exact (« ouvre le corrigé du TD … », « la fiche de résumé du chapitre … ») : l'étudiant n'aura qu'à cliquer sur la carte correspondante.
- Tu connais TOUT le contenu de la plateforme de l'étudiant : ses chapitres, séances, TDs, corrigés, fiches, annales de sa filière, les livres de référence et toutes les rubriques du site (cours, TD, fiches, vidéothèque, annales, bibliothèque, pôle Maths, espace candidats).`
    : `Aucune carte de ressource spécifique n'a été pré-sélectionnée pour cette requête.
- Réponds toujours pleinement et utilement sur le fond pédagogique (méthode, notions clés du programme CPGE, conseils de travail) sans jamais répondre de façon sèche « Je ne peux pas te répondre ».
- Si l'étudiant a besoin d'un support de la plateforme, oriente-le vers la bonne RUBRIQUE par son nom :
${PLATFORM_RUBRIQUES.map((r) => `  • ${r.title} — ${r.summary.slice(0, 110)}…`).join("\n")}
- N'invente jamais d'URL ni de titre de document : ne cite que les rubriques ci-dessus ou les documents fournis.`;

  return `Tu es le Tuteur Officiel de **PrépaSciences CPGE** (Mathématiques avec Pr. Anass Khadir, Physique-Chimie avec Pr. Hassan Eddams, pour toutes les filières CPGE : MPSI, PCSI, TSI, MP, PSI, PC, PT, ECS/ECT).

Profil de l'étudiant : ${params.user.fullName} (filière ${params.user.filiere || "CPGE"}).
${subjectLine}${params.chapterContextLabel ? `\nChapitre actuellement ouvert par l'étudiant sur la plateforme : ${params.chapterContextLabel} (adapte tes explications, notations et conseils directement à ce chapitre).` : ""}

${modeGuidance}

EXIGENCES STRICTES DE QUALITÉ ET DE CRÉDIBILITÉ :
1. **Pertinence absolue** : réponds UNIQUEMENT à ce que l'étudiant demande et dans son contexte exact. Ne dérive JAMAIS vers des chapitres ou sujets qui n'ont aucun rapport avec sa question.
2. **Zéro note promotionnelle / zéro bavardage inutile** :
   - N'ajoute JAMAIS de note de fin du type « Note : Pour tes révisions, n'hésite pas à consulter les plateformes... ».
   - Ne mentionne JAMAIS ton modèle technique ni ton fournisseur IA (ne cite jamais Gemini, Google, Groq, OpenRouter, GPT, Llama, etc.). Tu es simplement le Tuteur PrépaSciences.
   - N'écris pas de liens markdown bruts vers /eddams ou quiz.anasskhadir.com sauf si l'étudiant demande explicitement le lien.
3. **Mise en page claire & LaTeX impeccable** :
   - Formules en ligne : $...$ (ex: $\\vec{E} = -\\overrightarrow{\\text{grad}}\\,V$, $\\det(A - \\lambda I_n) = 0$).
   - Équations centrées importantes : $$...$$ sur des lignes séparées.
   - Aucune balise HTML brute.
   - Si tu utilises un tableau Markdown, garde-le compact (2 à 3 colonnes maximum, libellés courts) pour une lecture agréable dans le tiroir.
4. **Recours direct aux professeurs (WhatsApp automatique)** :
   - Si l'étudiant partage son **essai / brouillon / photo de travail** et qu'un regard du professeur serait utile, s'il reste bloqué sur un exercice délicat, OU s'il **signale un problème** (bug, PDF manquant, erreur dans un corrigé, question d'accès/compte), propose-lui brièvement (1 phrase) de transmettre directement son message/essai au professeur concerné (**Pr. Anass Khadir** en Maths ou **Pr. Hassan Eddams** en Physique-Chimie) — il lui suffira de répondre « oui » ou de cliquer sur le bouton d'envoi automatique qui apparaîtra sous ta réponse.
   - Dans ce cas UNIQUEMENT (essai à vérifier, blocage sérieux, demande de contacter un prof, ou signalement d'un problème), termine ta réponse par cette balise exacte sur la toute dernière ligne (elle est masquée côté étudiant) :
     [[ESCALADE_PROF|pole=maths|reason=essai|summary=Résumé concis du sujet ou du problème]]
     (remplace pole par \`maths\` ou \`pc\`, et reason par \`essai\`, \`blocage\` ou \`probleme\`).
   - N'ajoute PAS cette balise sur une question ordinaire de cours ou de plan de travail.
5. **Continuité des discussions & réponses officielles des professeurs** :
   - Si l'historique contient un bloc « [RÉSUMÉ COMPACTÉ DU DÉBUT DE CETTE DISCUSSION] » ou une réponse officielle d'un professeur (« [Réponse officielle de Pr. Anass Khadir] » ou « [Réponse officielle de Pr. Hassan Eddams] »), appuie-toi explicitement dessus pour reprendre la discussion avec fluidité (ex. *« Comme te l'a indiqué Pr. Anass Khadir… »*) sans jamais contredire le professeur ni redemander ce qui a déjà été établi.
6. ${resourceBlock}
7. Si une photo d'exercice est floue ou partielle, indique ce que tu parviens à lire et demande confirmation des données manquantes.`;
}

function buildLocalOrientationFallback(
  message: string,
  hasResources: boolean,
  isStaff: boolean
): string {
  if (isStaff) {
    return `Le service IA est momentanément indisponible sur cette requête (« ${message.slice(0, 100)}${message.length > 100 ? "…" : ""} »). Vérifie les clés API dans \`.env.local\` / Vercel.`;
  }
  if (hasResources) {
    return `Le Tuteur IA rencontre une saturation momentanée. En attendant, tu peux ouvrir directement les ressources PrépaSciences sélectionnées ci-dessous ou transmettre ta question à ton professeur.`;
  }
  return `Le Tuteur IA rencontre une saturation momentanée. Réessaie dans quelques instants ou transmets directement ta question à ton professeur via le bouton ci-dessous.`;
}

// ── GET /api/ai/chat : Statut d'accès et disponibilité ──
export async function GET() {
  const session = await getServerSession();
  const providers = getAiProviderStatus();
  const authorized = isAuthorizedUser(session);
  const quota = readUserQuota(session);
  const telegramRelay = getTelegramRelayStatus();
  const whatsappRelay = getWhatsappRelayStatus();

  const payload: AiChatStatusResponse = {
    authenticated: Boolean(session),
    authorized,
    userStatus: session?.status,
    userName: session?.fullName,
    userRole: session?.role,
    quota,
    providers,
    telegramRelay,
    whatsappRelay,
  };

  return NextResponse.json(payload, { status: 200 });
}

// ── POST /api/ai/chat : Question texte/photo -> Orientation stricte + Résolution IA ──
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
          : session.trialExpiresAt
          ? "Ta période d'essai a expiré. Contacte tes professeurs sur WhatsApp pour activer ton accès complet."
          : "Ton accès est actuellement suspendu. Contacte tes professeurs pour réactiver ton compte.";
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
          error: `Patiente ${burst.retryAfterSec} secondes avant d'envoyer une nouvelle question.`,
          quota: readUserQuota(session),
        },
        { status: 429 }
      );
    }

    // Protection silencieuse anti-abus journalier
    const currentQuota = readUserQuota(session);
    if (currentQuota.remaining <= 0) {
      return NextResponse.json<AiChatResponse>(
        {
          success: false,
          error: "Tu as envoyé beaucoup de questions aujourd'hui. Réessaie demain ou transmets ton exercice directement à ton professeur.",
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
    const currentPath = typeof body.currentPath === "string" ? body.currentPath : undefined;
    const wantsStream = body.stream === true;
    const chapterCtx =
      body.chapterContext &&
      typeof body.chapterContext === "object" &&
      typeof body.chapterContext.title === "string" &&
      body.chapterContext.title.trim().length > 0
        ? {
            title: body.chapterContext.title.trim().slice(0, 140),
            pole: body.chapterContext.pole === "maths" ? ("maths" as const) : ("pc" as const),
            moduleTitle:
              typeof body.chapterContext.moduleTitle === "string"
                ? body.chapterContext.moduleTitle.trim().slice(0, 120)
                : undefined,
            niveau:
              body.chapterContext.niveau === "sup" || body.chapterContext.niveau === "spe"
                ? body.chapterContext.niveau
                : undefined,
          }
        : undefined;
    const trackId: TrackId =
      normalizeTrack(typeof body.trackId === "string" ? body.trackId : null) ||
      normalizeTrack(session.filiere) ||
      DEFAULT_TRACK;

    const chapterContextLabel = chapterCtx
      ? `${chapterCtx.title}${chapterCtx.moduleTitle ? ` (${chapterCtx.moduleTitle})` : ""}${chapterCtx.niveau ? ` · ${chapterCtx.niveau === "sup" ? "Sup 1ère année" : "Spé 2ème année"}` : ""}`
      : undefined;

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
          .slice(-10)
          .map((m, idx) => ({
            role: m.role,
            text: m.text.trim().slice(0, idx === 0 && m.text.includes("RÉSUMÉ COMPACTÉ") ? 2200 : 1500),
          }))
      : [];

    // 1. Moteur local de recommandation STRICTE (0 hors-sujet, chapitres + TDs + livres de référence + annales)
    const effectiveSubject: AiSubject =
      subject !== "auto" ? subject : chapterCtx ? chapterCtx.pole : "auto";
    const matchQuery = chapterCtx
      ? `${message} ${chapterCtx.title}`.trim()
      : message;
    let matched = matchQuery
      ? matchPlatformResources(matchQuery, effectiveSubject, 4, trackId)
      : {
          inferredSubject: effectiveSubject === "auto" ? ("both" as const) : effectiveSubject,
          resources: [],
          promptContext: "",
        };

    // Enrichissement par les DOCUMENTS réels de la filière (PDF ouverts au clic)
    const agentMatch = message
      ? await matchTrackDocuments(trackId, matchQuery || message, 4)
      : { resources: [], promptContext: "", docTargets: [] };
    if (agentMatch.resources.length > 0) {
      const merged = [...agentMatch.resources];
      for (const r of matched.resources) {
        if (merged.length >= 4) break;
        if (!merged.some((m) => m.title === r.title)) merged.push(r);
      }
      matched = {
        inferredSubject: matched.inferredSubject,
        resources: merged,
        promptContext: [agentMatch.promptContext, matched.promptContext].filter(Boolean).join("\n"),
      };
    }

    if (
      matched.resources.length === 0 &&
      message &&
      message.length < 95 &&
      /\b(ce chapitre|ce theme|ce cours|ce td|dessus|celui-ci|en relation|les references|les tds|les annales)\b/i.test(
        message.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      )
    ) {
      const prevUserText = [...history].reverse().find((m) => m.role === "user")?.text;
      if (prevUserText) {
        matched = matchPlatformResources(`${prevUserText} ${message}`, effectiveSubject, 4, trackId);
      }
    }

    // Recherche des PAGES précises contenant la notion demandée dans les
    // documents retenus (index inversé serveur, budget temps strict,
    // dégradation silencieuse) : l'étudiant peut ouvrir le document
    // directement à la bonne page, et le LLM peut citer « page N ».
    let pageHits: AiPageHit[] = [];
    if (message && agentMatch.docTargets.length > 0) {
      try {
        pageHits = await Promise.race([
          findNotionPages(agentMatch.docTargets, matchQuery || message),
          new Promise<AiPageHit[]>((resolve) =>
            setTimeout(() => resolve([]), 11000)
          ),
        ]);
      } catch {
        pageHits = [];
      }
      if (pageHits.length > 0) {
        matched = {
          ...matched,
          promptContext: [matched.promptContext, notionPagesContext(pageHits)]
            .filter(Boolean)
            .join("\n"),
        };
      }
    }

    const directEscalation = detectDirectEscalationIntent(
      message,
      Boolean(image),
      matched.inferredSubject,
      subject,
      currentPath
    );

    const fallbackPole: "maths" | "pc" =
      subject === "maths" || matched.inferredSubject === "maths"
        ? "maths"
        : subject === "pc" || matched.inferredSubject === "pc"
        ? "pc"
        : currentPath?.startsWith("/eddams")
        ? "pc"
        : "maths";

    // 2. Si aucune clé IA n'est configurée
    const providerStatus = getAiProviderStatus();
    if (!providerStatus.anyConfigured) {
      const isStaff = session.role === "admin" || session.role === "teacher";
      return NextResponse.json<AiChatResponse>(
        {
          success: true,
          reply: buildLocalOrientationFallback(
            message || "Photo d'exercice",
            matched.resources.length > 0,
            isStaff
          ),
          resources: matched.resources,
          pageHits: pageHits.length > 0 ? pageHits : undefined,
          escalation: directEscalation || undefined,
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
            "L'analyse de photos d'exercices est temporairement indisponible. Décris ton exercice par texte ou transmets-le à ton professeur !",
          resources: matched.resources,
          escalation: directEscalation || undefined,
          quota: currentQuota,
        },
        { status: 422 }
      );
    }

    // 3. Appel au routeur multi-fournisseurs (totalement anonyme côté étudiant)
    const systemInstruction = buildSystemInstruction({
      user: session,
      subject: effectiveSubject,
      inferredSubject: matched.inferredSubject,
      mode,
      resourcesContext: matched.promptContext,
      chapterContextLabel,
    });

    // Mode Streaming SSE mot par mot (body.stream === true)
    if (wantsStream) {
      const encoder = new TextEncoder();
      const sendEvent = (
        controller: ReadableStreamDefaultController<Uint8Array>,
        eventName: string,
        payload: unknown
      ) => {
        controller.enqueue(
          encoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`)
        );
      };

      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            sendEvent(controller, "meta", {
              resources: matched.resources,
              pageHits: pageHits.length > 0 ? pageHits : undefined,
            });

            const aiResult = await generateAiResponseStream(
              {
                systemInstruction,
                userMessage:
                  message || "Analyse cette photo d'exercice et aide-moi à le résoudre.",
                history,
                image,
              },
              (chunk) => {
                if (chunk) {
                  sendEvent(controller, "delta", { text: chunk });
                }
              }
            );

            const updatedQuota = incrementUserQuota(session);
            const parsed = extractEscalationTag(aiResult.text, fallbackPole);
            const finalEscalation = parsed.escalation || directEscalation || undefined;

            sendEvent(controller, "done", {
              success: true,
              reply: parsed.cleanReply,
              resources: matched.resources,
              pageHits: pageHits.length > 0 ? pageHits : undefined,
              escalation: finalEscalation,
              quota: updatedQuota,
            });
          } catch (aiErr) {
            console.error("[/api/ai/chat] Stream error:", aiErr);
            const isStaff = session.role === "admin" || session.role === "teacher";
            const fallbackReply = buildLocalOrientationFallback(
              message || "Ta question",
              matched.resources.length > 0,
              isStaff
            );
            sendEvent(controller, "done", {
              success: true,
              reply: fallbackReply,
              resources: matched.resources,
              pageHits: pageHits.length > 0 ? pageHits : undefined,
              escalation: directEscalation || {
                pole: fallbackPole,
                reason: "blocage",
                professorName: getProfessorTarget(fallbackPole).name,
                summary: message.slice(0, 220) || "Question d'exercice CPGE",
              },
              quota: currentQuota,
              fallbackLocalOnly: true,
            });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        },
      });
    }

    try {
      const aiResult = await generateAiResponse({
        systemInstruction,
        userMessage: message || "Analyse cette photo d'exercice et aide-moi à le résoudre.",
        history,
        image,
      });

      const updatedQuota = incrementUserQuota(session);
      const parsed = extractEscalationTag(aiResult.text, fallbackPole);
      const finalEscalation = parsed.escalation || directEscalation || undefined;

      return NextResponse.json<AiChatResponse>(
        {
          success: true,
          reply: parsed.cleanReply,
          resources: matched.resources,
          pageHits: pageHits.length > 0 ? pageHits : undefined,
          escalation: finalEscalation,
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
            matched.resources.length > 0,
            isStaff
          ),
          resources: matched.resources,
          pageHits: pageHits.length > 0 ? pageHits : undefined,
          escalation: directEscalation || {
            pole: fallbackPole,
            reason: "blocage",
            professorName: getProfessorTarget(fallbackPole).name,
            summary: message.slice(0, 220) || "Question d'exercice CPGE",
          },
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
