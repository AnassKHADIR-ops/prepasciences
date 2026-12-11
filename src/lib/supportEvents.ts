import { AiChapterContext } from "@/types/ai";

export const SUPPORT_OPEN_EVENT = "ps:open-support-with-context";

export interface SupportOpenPayload {
  chapterContext: AiChapterContext;
  prefillPrompt?: string;
}

/**
 * Identifiant unique (horodatage) attaché à une navigation, pour rejouer la
 * mise en évidence d'un chapitre et l'ouverture d'un document recommandé.
 * Appelé uniquement dans des gestionnaires d'événements (jamais au rendu).
 */
export function getDocFocusToken(): string {
  return `${Date.now()}`;
}

/**
 * Ouvre le tiroir Support PrépaSciences pré-ciblé sur un chapitre précis
 * (appelable depuis n'importe quel chapitre de CoursesWidget ou autre page).
 */
export function openSupportWithChapter(payload: SupportOpenPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SupportOpenPayload>(SUPPORT_OPEN_EVENT, { detail: payload })
  );
}
