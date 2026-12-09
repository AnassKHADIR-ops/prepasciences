import { AiChapterContext } from "@/types/ai";

export const SUPPORT_OPEN_EVENT = "ps:open-support-with-context";

export interface SupportOpenPayload {
  chapterContext: AiChapterContext;
  prefillPrompt?: string;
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
