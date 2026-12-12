import {
  AiEscalationSuggestion,
  AiHistoryMessage,
  AiImageAttachment,
  AiPageHit,
  AiResourceRecommendation,
} from "@/types/ai";

export type ThreadPole = "maths" | "pc";

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant" | "professor";
  text: string;
  imagePreview?: string;
  /** Non persisté dans localStorage pour éviter de saturer le quota navigateur */
  imageAttachment?: AiImageAttachment;
  hadPhoto?: boolean;
  resources?: AiResourceRecommendation[];
  /** Pages précises des documents contenant la notion demandée (agent IA). */
  pageHits?: AiPageHit[];
  escalation?: AiEscalationSuggestion;
  escalationPoleOverride?: "maths" | "pc";
  escalationState?: "idle" | "sending" | "sent" | "error";
  escalationFeedback?: string;
  professorName?: string;
  professorPole?: "maths" | "pc";
  professorTime?: string;
  inboxItemId?: string;
  isError?: boolean;
}

export interface SupportThread {
  id: string;
  title: string;
  pole: ThreadPole;
  messages: ChatMessageItem[];
  createdAt: string;
  updatedAt: string;
  hasProfessorReply?: boolean;
}

const STORAGE_PREFIX = "ps_support_threads_v1:";
const MAX_THREADS = 30;
const MAX_MESSAGES_PER_THREAD = 40;

const MATHS_HINTS = [
  "matrice", "matrices", "determinant", "diagonalisation", "diagonalisable",
  "valeur propre", "valeurs propres", "endomorphisme", "espace vectoriel",
  "algebre", "euclidien", "gram schmidt", "produit scalaire", "polynome",
  "serie", "series", "suite", "suites", "integrale", "integrales", "riemann",
  "taylor", "developpement limite", "probabilite", "probabilites", "topologie",
  "equadiff", "equation differentielle", "bijection", "anass", "khadir",
  "maths", "mathematique", "mathematiques",
];

const PC_HINTS = [
  "physique", "chimie", "electronique", "arqs", "kirchhoff", "thevenin",
  "norton", "millman", "rlc", "bode", "filtre", "aop", "oscillateur",
  "thermodynamique", "thermo", "entropie", "enthalpie", "carnot", "mecanique",
  "cinematique", "newton", "kepler", "coriolis", "inertie", "optique",
  "lentille", "michelson", "young", "interference", "diffraction",
  "electrostatique", "magnetostatique", "gauss", "ampere", "induction",
  "faraday", "laplace", "maxwell", "onde", "ondes", "quantique", "schrodinger",
  "fluide", "fluides", "bernoulli", "navier", "stokes", "cristallographie",
  "thermochimie", "ellingham", "nernst", "electrochimie", "eddams", "td",
];

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function detectThreadPole(
  text: string,
  resources?: AiResourceRecommendation[],
  currentPath?: string,
  fallback: ThreadPole = "maths"
): ThreadPole {
  // 1. Si les ressources recommandées pointent clairement vers un pôle
  if (resources && resources.length > 0) {
    const pcCount = resources.filter((r) => r.pole === "pc").length;
    const mathsCount = resources.filter((r) => r.pole === "maths").length;
    if (pcCount > mathsCount) return "pc";
    if (mathsCount > pcCount) return "maths";
  }

  // 2. Analyse lexicale du message
  const norm = normalize(text);
  let mScore = 0;
  let pcScore = 0;
  for (const kw of MATHS_HINTS) {
    if (norm.includes(kw)) mScore += 1;
  }
  for (const kw of PC_HINTS) {
    if (norm.includes(kw)) pcScore += 1;
  }
  if (mScore > pcScore) return "maths";
  if (pcScore > mScore) return "pc";

  // 3. Contexte de page
  if (currentPath?.startsWith("/eddams")) return "pc";
  return fallback;
}

export function generateThreadTitle(firstUserText: string, pole: ThreadPole): string {
  const cleaned = firstUserText
    .replace(/\s+/g, " ")
    .replace(/^(bonjour|salut|bonsoir|svp|stp|s'il te plait|peux-tu|est-ce que tu peux|explique-moi|aide-moi\s*(a|à)?)\s*[,:!?-]?\s*/i, "")
    .trim();
  if (!cleaned) {
    return pole === "maths" ? "Discussion Mathématiques" : "Discussion Physique-Chimie";
  }
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return capitalized.length > 54 ? `${capitalized.slice(0, 51).trim()}…` : capitalized;
}

function getStorageKey(userEmail: string): string {
  return `${STORAGE_PREFIX}${userEmail.trim().toLowerCase()}`;
}

function sanitizeForStorage(threads: SupportThread[]): SupportThread[] {
  return threads.slice(0, MAX_THREADS).map((t) => ({
    ...t,
    messages: t.messages.slice(-MAX_MESSAGES_PER_THREAD).map((m) => ({
      ...m,
      // Ne jamais stocker le base64 lourd de pièce jointe dans localStorage
      imageAttachment: undefined,
      // Garder imagePreview uniquement si c'est une petite vignette (ou URL) pour rester sous le quota localStorage
      imagePreview:
        m.imagePreview && m.imagePreview.length <= 120_000
          ? m.imagePreview
          : undefined,
    })),
  }));
}

export function loadUserThreads(userEmail: string): SupportThread[] {
  if (typeof window === "undefined" || !userEmail) return [];
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as SupportThread[])
      .filter((t) => t && typeof t.id === "string" && Array.isArray(t.messages))
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  } catch {
    return [];
  }
}

/**
 * Marquage définitif des conversations supprimées (« tombstones »).
 *
 * Bug corrigé : supprimer une conversation la retirait de l'écran, mais au
 * rechargement la fusion local+cloud la ramenait — le DELETE cloud était
 * « fire-and-forget » (jamais vérifié) et un PUT encore en vol pouvait
 * recréer la ligne après le DELETE. Désormais, dès le clic sur la poubelle,
 * l'identifiant est inscrit ici de façon synchrone et persistante : aucune
 * fusion, aucun PUT, aucune réinjection professeur ne peut ressusciter la
 * conversation, sur cet appareil, même si le DELETE cloud a échoué (il est
 * alors retenté à chaque hydratation jusqu'à confirmation).
 */
export interface DeletedThreadRecord {
  id: string;
  deletedAt: string;
  /** true uniquement lorsque le cloud a confirmé la suppression. */
  cloudDeleted: boolean;
}

const DELETED_STORAGE_PREFIX = "ps_deleted_threads_v1:";
const MAX_DELETED_RECORDS = 200;

function getDeletedStorageKey(userEmail: string): string {
  return `${DELETED_STORAGE_PREFIX}${userEmail.trim().toLowerCase()}`;
}

export function loadDeletedThreads(userEmail: string): DeletedThreadRecord[] {
  if (typeof window === "undefined" || !userEmail) return [];
  try {
    const raw = localStorage.getItem(getDeletedStorageKey(userEmail));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as DeletedThreadRecord[]).filter(
      (r) => r && typeof r.id === "string" && r.id.length > 0
    );
  } catch {
    return [];
  }
}

export function saveDeletedThreads(
  userEmail: string,
  records: DeletedThreadRecord[]
): void {
  if (typeof window === "undefined" || !userEmail) return;
  try {
    const clean = [...records]
      .filter((r) => r && typeof r.id === "string" && r.id.length > 0)
      .sort((a, b) => (b.deletedAt || "").localeCompare(a.deletedAt || ""))
      .slice(0, MAX_DELETED_RECORDS);
    localStorage.setItem(getDeletedStorageKey(userEmail), JSON.stringify(clean));
  } catch {
    // Stockage indisponible : les marqueurs en mémoire restent actifs le temps de la session.
  }
}

export function saveUserThreads(userEmail: string, threads: SupportThread[]): void {
  if (typeof window === "undefined" || !userEmail) return;
  try {
    const clean = sanitizeForStorage(threads);
    localStorage.setItem(getStorageKey(userEmail), JSON.stringify(clean));
  } catch {
    // Si le quota est proche de la limite, on enlève toutes les images miniatures et on réessaie
    try {
      const stripped = threads.slice(0, 20).map((t) => ({
        ...t,
        messages: t.messages.slice(-24).map((m) => ({
          ...m,
          imageAttachment: undefined,
          imagePreview: undefined,
        })),
      }));
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(stripped));
    } catch {
      // Ignore storage disabled
    }
  }
}

/**
 * Compactage intelligent de l'historique d'une discussion pour permettre à l'étudiant
 * de reprendre n'importe quelle discussion longue sans perte de contexte ni saturation de tokens,
 * tout en préservant INTÉGRALEMENT les réponses officielles des professeurs (Maths / PC).
 */
export function buildCompactedHistoryPayload(
  messages: ChatMessageItem[]
): AiHistoryMessage[] {
  const valid = messages.filter((m) => !m.isError && m.text.trim().length > 0);
  if (valid.length === 0) return [];

  const toHistoryEntry = (m: ChatMessageItem): AiHistoryMessage => ({
    role: m.role === "user" ? "user" : "assistant",
    text:
      m.role === "professor"
        ? `[Réponse officielle de ${m.professorName || "Professeur PrépaSciences"}] : ${m.text.trim()}`
        : m.text.trim(),
  });

  // Si la discussion est courte (<= 8 messages), envoyer tout tel quel
  if (valid.length <= 8) {
    return valid.map(toHistoryEntry);
  }

  // Sinon : compacter les anciens échanges en un résumé structuré + conserver intacts
  // toutes les réponses officielles des professeurs + les 6 derniers messages récents
  const splitIdx = valid.length - 6;
  const older = valid.slice(0, splitIdx);
  const recent = valid.slice(splitIdx);

  const summaryParts: string[] = [
    "[RÉSUMÉ COMPACTÉ DU DÉBUT DE CETTE DISCUSSION — À UTILISER POUR CONTINUER COHÉREMMENT]",
  ];

  const firstUser = older.find((m) => m.role === "user");
  if (firstUser) {
    summaryParts.push(`• Sujet initial de l'étudiant : ${firstUser.text.replace(/\s+/g, " ").slice(0, 260)}`);
  }

  // Préserver chaque intervention officielle d'un professeur dans la partie ancienne
  const olderProfReplies = older.filter((m) => m.role === "professor");
  for (const profMsg of olderProfReplies) {
    summaryParts.push(
      `• [Réponse officielle de ${profMsg.professorName || "Professeur PrépaSciences"}] : ${profMsg.text.replace(/\s+/g, " ").slice(0, 420)}`
    );
  }

  // Condenser les autres échanges clés (questions/réponses intermédiaires)
  const condensedTurns = older
    .filter((m) => m !== firstUser && m.role !== "professor")
    .slice(-6)
    .map((m) => {
      const who = m.role === "user" ? "Étudiant" : "Support";
      const snippet = m.text.replace(/\s+/g, " ").slice(0, 180);
      return `  - ${who} : ${snippet}${m.text.length > 180 ? "…" : ""}`;
    });

  if (condensedTurns.length > 0) {
    summaryParts.push("• Points déjà abordés :");
    summaryParts.push(...condensedTurns);
  }

  const compactedSummary: AiHistoryMessage = {
    role: "assistant",
    text: summaryParts.join("\n").slice(0, 2100),
  };

  return [compactedSummary, ...recent.map(toHistoryEntry)];
}

export function formatThreadDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    if (sameDay) {
      return `Aujourd'hui · ${d.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    }
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return "";
  }
}
