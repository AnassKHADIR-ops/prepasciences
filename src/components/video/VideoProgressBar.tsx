"use client";

import React from "react";
import { Check } from "lucide-react";
import {
  formatVideoTime,
  getProgressPercent,
  getResumeSeconds,
  useVideoProgress,
} from "@/lib/videoProgress";

/**
 * Barre de progression façon YouTube affichée discrètement en bas d'une vignette
 * vidéo uniquement si l'étudiant l'a déjà commencée ou terminée.
 */
export function VideoThumbnailProgress({
  url,
  showBadge = false,
}: {
  url?: string | null;
  showBadge?: boolean;
}) {
  const entry = useVideoProgress(url);
  if (!entry) return null;

  const pct = getProgressPercent(entry);
  const resumeSec = getResumeSeconds(entry);
  if (!entry.completed && pct < 1 && resumeSec === 0) return null;

  return (
    <>
      {showBadge && (
        entry.completed ? (
          <span
            className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-600/95 text-white text-[9.5px] font-bold shadow-xs pointer-events-none"
            aria-label="Vidéo regardée"
          >
            <Check className="w-2.5 h-2.5 stroke-[3]" />
            <span>Vue</span>
          </span>
        ) : resumeSec > 0 ? (
          <span
            className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center px-1.5 py-0.5 rounded-md bg-black/80 text-white text-[9.5px] font-mono font-semibold tabular-nums backdrop-blur-xs shadow-xs pointer-events-none"
            aria-label={`Reprendre à ${formatVideoTime(resumeSec)}`}
          >
            {formatVideoTime(resumeSec)}
          </span>
        ) : null
      )}

      {/* Fine barre rouge façon YouTube collée au bord inférieur */}
      <div
        className="absolute inset-x-0 bottom-0 h-[3.5px] bg-white/25 z-20 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className={`h-full transition-all duration-300 ${
            entry.completed ? "bg-emerald-500" : "bg-[#FF0033]"
          }`}
          style={{ width: `${Math.max(4, pct)}%` }}
        />
      </div>
    </>
  );
}

/**
 * Badge compact pour la vue liste dans Cours & TDs ou en superposition sur vignette sombre.
 */
export function VideoListProgressBadge({
  url,
  variant = "inline",
}: {
  url?: string | null;
  variant?: "inline" | "overlay";
}) {
  const entry = useVideoProgress(url);
  if (!entry) return null;

  const pct = getProgressPercent(entry);
  const resumeSec = getResumeSeconds(entry);
  if (!entry.completed && resumeSec === 0) return null;

  if (entry.completed) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9.5px] font-bold ${
          variant === "overlay"
            ? "rounded bg-emerald-600/95 text-white"
            : "rounded-full bg-emerald-50 dark:bg-emerald-950/55 text-emerald-700 dark:text-emerald-300"
        }`}
      >
        <Check className="w-2.5 h-2.5 stroke-[3]" />
        <span>Vue</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 font-mono font-semibold tabular-nums ${
        variant === "overlay"
          ? "rounded bg-[#FF0033]/90 text-white text-[9.5px]"
          : "rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[10px]"
      }`}
    >
      <span>{formatVideoTime(resumeSec)}</span>
      {variant === "inline" && <span className="opacity-65">({pct}%)</span>}
    </span>
  );
}
