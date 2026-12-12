export type AiSubject = "auto" | "pc" | "maths";

export type AiMode = "guide" | "solution";

export type AiProviderName = "gemini" | "groq" | "openrouter" | "local";

export type AiEscalationReason = "essai" | "blocage" | "probleme";

/**
 * Ce qu'il faut ouvrir quand l'étudiant clique sur la ressource recommandée.
 * L'ouverture se fait dans la visionneuse intégrée (lecture seule, jamais de
 * téléchargement), à l'endroit exact du document.
 */
export interface AiOpenDocSpec {
  kinds: ("enonce" | "corrige" | "fiche" | "session" | "corrige_partie")[];
  targetId?: string;
  /** Page PDF (1-indexée) à ouvrir directement, si l'agent l'a localisée. */
  page?: number;
}

/**
 * Page précise d'un document contenant la notion demandée par l'étudiant,
 * localisée par l'agent dans le PDF (index inversé serveur). Au clic, le
 * document s'ouvre dans la visionneuse intégrée à cette page.
 */
export interface AiPageHit {
  id: string;
  docTitle: string;
  chapterTitle: string;
  /** Numéro de page (1-indexé). */
  page: number;
  totalPages: number;
  /** Extrait de la page autour de la première occurrence. */
  excerpt?: string;
  /** Ressource parente à ouvrir (même href/openDoc que la carte document). */
  resource?: AiResourceRecommendation;
}

export interface AiResourceRecommendation {
  id: string;
  pole: "pc" | "maths";
  kind: "cours" | "td" | "annale" | "exercice" | "reference" | "plateforme" | "rubrique";
  title: string;
  subtitle: string;
  href: string;
  isExternal?: boolean;
  badge?: string;
  /** Document à afficher immédiatement dans la visionneuse intégrée. */
  openDoc?: AiOpenDocSpec;
}

export interface AiEscalationSuggestion {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  professorName: string;
  summary: string;
}

export interface AiHistoryMessage {
  role: "user" | "assistant";
  text: string;
}

export interface AiImageAttachment {
  /** Base64 data without data: URI prefix */
  base64: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
}

export interface AiChapterContext {
  title: string;
  pole: "pc" | "maths";
  chapterId?: string;
  moduleTitle?: string;
  niveau?: "sup" | "spe";
}

export interface AiChatRequest {
  message: string;
  subject?: AiSubject;
  mode?: AiMode;
  history?: AiHistoryMessage[];
  image?: AiImageAttachment;
  currentPath?: string;
  stream?: boolean;
  chapterContext?: AiChapterContext;
  /** Filière de l'étudiant : seuls SES documents peuvent être recommandés. */
  trackId?: string;
}

export interface AiQuotaInfo {
  used: number;
  limit: number;
  remaining: number;
  role: "student" | "teacher" | "admin" | "guest";
}

export interface AiProviderStatus {
  gemini: boolean;
  groq: boolean;
  openrouter: boolean;
  anyConfigured: boolean;
  visionEnabled: boolean;
}

export interface AiChatStatusResponse {
  authenticated: boolean;
  authorized: boolean;
  userStatus?: "pending" | "active" | "suspended";
  userName?: string;
  userRole?: "student" | "teacher" | "admin";
  quota: AiQuotaInfo;
  providers: AiProviderStatus;
  telegramRelay?: {
    botConfigured: boolean;
    mathsConfigured: boolean;
    pcConfigured: boolean;
  };
  whatsappRelay?: {
    mathsConfigured: boolean;
    pcConfigured: boolean;
  };
}

export interface AiChatResponse {
  success: boolean;
  reply?: string;
  resources?: AiResourceRecommendation[];
  /** Pages précises des documents contenant la notion demandée. */
  pageHits?: AiPageHit[];
  escalation?: AiEscalationSuggestion;
  provider?: AiProviderName;
  model?: string;
  quota?: AiQuotaInfo;
  fallbackLocalOnly?: boolean;
  error?: string;
}

export interface AiEscalateRequest {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  studentMessage: string;
  aiSummary?: string;
  hadPhoto?: boolean;
  image?: AiImageAttachment;
  currentPath?: string;
}

export type ProfessorDeliveryChannel =
  | "telegram"
  | "whatsapp_cloud"
  | "callmebot"
  | "webhook"
  | "inbox";

export interface AiEscalateResponse {
  success: boolean;
  deliveredVia?: ProfessorDeliveryChannel;
  savedToInbox?: boolean;
  inboxId?: string;
  professorName?: string;
  message?: string;
  needsRelaySetup?: boolean;
  error?: string;
}

export interface ProfessorReplyEntry {
  id: string;
  authorName: string;
  pole: "maths" | "pc";
  text: string;
  imageDataUrl?: string;
  createdAt: string;
}

export interface ProfessorInboxItem {
  id: string;
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  status: "new" | "resolved";
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentFiliere: string;
  studentMessage: string;
  aiSummary?: string;
  imageDataUrl?: string;
  currentPath?: string;
  deliveredVia: ProfessorDeliveryChannel;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  professorReplies?: ProfessorReplyEntry[];
  studentUnread?: boolean;
}

export interface AiStudentRepliesResponse {
  success: boolean;
  items: ProfessorInboxItem[];
  unreadCount: number;
}
