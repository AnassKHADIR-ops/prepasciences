export type AiSubject = "auto" | "pc" | "maths";

export type AiMode = "guide" | "solution";

export type AiProviderName = "gemini" | "groq" | "openrouter" | "local";

export type AiEscalationReason = "essai" | "blocage" | "probleme";

export interface AiResourceRecommendation {
  id: string;
  pole: "pc" | "maths";
  kind: "cours" | "td" | "annale" | "exercice" | "plateforme";
  title: string;
  subtitle: string;
  href: string;
  isExternal?: boolean;
  badge?: string;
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

export interface AiChatRequest {
  message: string;
  subject?: AiSubject;
  mode?: AiMode;
  history?: AiHistoryMessage[];
  image?: AiImageAttachment;
  currentPath?: string;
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
  whatsappRelay?: {
    mathsConfigured: boolean;
    pcConfigured: boolean;
  };
}

export interface AiChatResponse {
  success: boolean;
  reply?: string;
  resources?: AiResourceRecommendation[];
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
  currentPath?: string;
}

export interface AiEscalateResponse {
  success: boolean;
  deliveredVia?: "callmebot" | "whatsapp_cloud" | "webhook" | "queued";
  professorName?: string;
  message?: string;
  needsProfessorSetup?: boolean;
  error?: string;
}
