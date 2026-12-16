"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { AiTutorAvatar } from "./AiTutorAvatar";
import { SUPPORT_OPEN_EVENT, type SupportOpenPayload } from "@/lib/supportEvents";

const CALLOUT_STORAGE_KEY = "ps_ai_callout_dismissed_v1";

const LazyAiTutorWidget = dynamic(
  () => import("./AiTutorWidget").then((m) => m.AiTutorWidget),
  { ssr: false }
);

/**
 * Coquille ultra-légère (~3 Ko) du bouton flottant Support PrépaSciences.
 * Ne charge AiTutorWidget (134 Ko) et KaTeX (267 Ko + CSS) qu'au premier clic
 * ou lors d'un événement SUPPORT_OPEN_EVENT ("Question sur ce chapitre").
 */
export function AiTutorLauncher() {
  const pathname = usePathname();
  const [activated, setActivated] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<SupportOpenPayload | null>(null);
  const [showCallout, setShowCallout] = useState(false);

  const isHiddenRoute = pathname === "/connexion" || pathname === "/inscription";
  const allowCalloutOnRoute = pathname === "/" || pathname.startsWith("/eddams");

  const dismissCallout = useCallback(() => {
    setShowCallout(false);
    try {
      sessionStorage.setItem(CALLOUT_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  }, []);

  const handleActivate = useCallback(
    (payload?: SupportOpenPayload | null) => {
      dismissCallout();
      if (payload) setPendingPayload(payload);
      setActivated(true);
    },
    [dismissCallout]
  );

  // Écouter le bouton "Question sur ce chapitre" avant même que le widget complet soit chargé
  useEffect(() => {
    if (activated) return;
    const onOpenWithChapter = (evt: Event) => {
      const detail = (evt as CustomEvent<SupportOpenPayload>).detail;
      if (!detail?.chapterContext) return;
      handleActivate(detail);
    };
    window.addEventListener(SUPPORT_OPEN_EVENT, onOpenWithChapter);
    return () => window.removeEventListener(SUPPORT_OPEN_EVENT, onOpenWithChapter);
  }, [activated, handleActivate]);

  useEffect(() => {
    if (activated || isHiddenRoute || !allowCalloutOnRoute) {
      return;
    }
    try {
      if (sessionStorage.getItem(CALLOUT_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const showTimer = window.setTimeout(() => {
      setShowCallout(true);
    }, 1800);

    return () => window.clearTimeout(showTimer);
  }, [activated, isHiddenRoute, allowCalloutOnRoute]);

  const visibleCallout = showCallout && !activated && !isHiddenRoute && allowCalloutOnRoute;

  if (activated) {
    return (
      <LazyAiTutorWidget
        initialOpen={true}
        initialSupportPayload={pendingPayload}
      />
    );
  }

  if (isHiddenRoute) return null;

  return (
    <div className="ps-ai-dock flex flex-col items-end pointer-events-none">
      {visibleCallout && (
        <div className="hidden lg:flex items-start gap-2.5 mb-3 max-w-[248px] rounded-2xl rounded-br-sm bg-white/95 dark:bg-[#10172A]/95 backdrop-blur-xl border border-indigo-200/70 dark:border-purple-500/30 shadow-[0_14px_36px_rgba(22,42,74,0.16)] px-3.5 py-2.5 pointer-events-auto ps-ai-callout-enter">
          <button
            type="button"
            onClick={() => handleActivate()}
            className="text-left flex-1 min-w-0 cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5B21B6] dark:text-[#E3C789]">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Support PrépaSciences</span>
            </div>
            <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 leading-snug mt-0.5 group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
              Une question en Maths ou PC ?
            </p>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Écris ou envoie une photo d&apos;exercice
            </p>
          </button>
          <button
            type="button"
            onClick={dismissCallout}
            aria-label="Masquer ce message"
            className="p-1 -mr-1 -mt-0.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="relative flex items-center group pointer-events-auto">
        {!visibleCallout && (
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-2 absolute bottom-full right-0 mb-2.5 px-3.5 py-2 rounded-full bg-[#162A4A]/95 dark:bg-[#0E1525]/95 text-white border border-white/15 shadow-[0_10px_28px_rgba(22,42,74,0.32)] backdrop-blur-md whitespace-nowrap pointer-events-none opacity-0 translate-y-1.5 scale-95 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-200"
          >
            <span className="font-display font-bold text-xs tracking-tight text-white">
              Support PrépaSciences
            </span>
            <span className="h-3 w-px bg-white/20" />
            <span className="text-[11px] font-medium text-[#E3C789]">
              Maths &amp; PC
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => handleActivate()}
          aria-label="Ouvrir le Support PrépaSciences (Maths & Physique-Chimie)"
          aria-expanded={false}
          className="ps-ai-orb-float relative w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full flex items-center justify-center bg-gradient-to-br from-[#162A4A] via-[#341D74] to-[#5B21B6] border border-[#E3C789]/45 shadow-[0_12px_32px_rgba(22,42,74,0.42),0_0_0_4px_rgba(91,33,182,0.12)] hover:shadow-[0_16px_40px_rgba(91,33,182,0.52),0_0_0_5px_rgba(227,199,137,0.28)] hover:scale-[1.06] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5B21B6] transition-all duration-200 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="ps-ai-halo pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#5B21B6]/35 via-[#E3C789]/25 to-[#162A4A]/30 blur-md -z-10"
          />

          <AiTutorAvatar
            size="lg"
            className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
          />

          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center"
          >
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#162A4A]" />
          </span>
        </button>
      </div>
    </div>
  );
}
