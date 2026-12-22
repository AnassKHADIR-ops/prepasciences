"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  X,
  BookOpenCheck,
  Clock,
  FileText,
  Sparkles,
  AlertCircle,
  Check,
  Code2,
  Compass,
  Info,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import type { TrackId } from "@/lib/tracks";
import { trackSlug } from "@/lib/tracks";
import type { ChapterProgrammeOfficiel, ProgrammeStatus } from "@/data/programmes";

interface ProgrammeOfficielDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  trackId: TrackId;
  chapterId: string;
  chapterTitle: string;
  moduleTitle?: string;
  programme: ChapterProgrammeOfficiel | null;
  onOpenOfficialPdf?: (url: string, title: string, page?: number) => void;
  /** Synchronisation cloud optionnelle des sous-notions cochées (Supabase) */
  syncedCheckedNotions?: string[];
  onToggleNotion?: (key: string) => void;
  onResetNotions?: () => void;
}

const STATUS_META: Record<
  ProgrammeStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  in_programme: {
    label: "Au programme officiel",
    dotClass: "bg-teal-600 dark:bg-teal-400",
    badgeClass:
      "bg-[#E7F5F2] text-[#0F5E56] border-[#0F766E]/20 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-400/25",
  },
  partial: {
    label: "Partiellement au programme",
    dotClass: "bg-sky-600 dark:bg-sky-400",
    badgeClass:
      "bg-[#EDF4FA] text-[#1D4E73] border-[#1D4E73]/20 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-400/25",
  },
  approfondissement: {
    label: "Approfondissement concours",
    dotClass: "bg-[#9A7828] dark:bg-[#E3C789]",
    badgeClass:
      "bg-[#F9F4E8] text-[#7D601E] border-[#C6A15B]/35 dark:bg-amber-950/45 dark:text-amber-200 dark:border-amber-400/25",
  },
  hors_programme: {
    label: "Hors programme dans cette filière",
    dotClass: "bg-amber-600 dark:bg-amber-400",
    badgeClass:
      "bg-[#FDF6EA] text-[#8A5A12] border-[#D9A13A]/35 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-400/30",
  },
};

/**
 * Détecte fiablement le support natif des transitions discrètes sur `display` + `overlay`
 * (Modern Web Guidance : animate-to-from-top-layer).
 */
let cachedDisplayTransitionSupport: boolean | undefined;
function supportsTopLayerExit(): boolean {
  if (typeof window === "undefined" || !document.body) return false;
  if (!window.CSS?.supports?.("overlay", "auto")) return false;
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete")) {
    cachedDisplayTransitionSupport = false;
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function storageKeyFor(trackId: TrackId, chapterId: string): string {
  return `prepasciences_prog_check_v1:${trackSlug(trackId)}:${chapterId}`;
}

function readStoredChecks(trackId: TrackId, chapterId: string): string[] {
  if (typeof window === "undefined" || !chapterId) return [];
  try {
    const raw = localStorage.getItem(storageKeyFor(trackId, chapterId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function ProgrammeOfficielDrawer({
  isOpen,
  onClose,
  trackId,
  chapterId,
  chapterTitle,
  moduleTitle,
  programme,
  onOpenOfficialPdf,
  syncedCheckedNotions,
  onToggleNotion,
  onResetNotions,
}: ProgrammeOfficielDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const closingRef = useRef(false);

  // Suivi discret de révision des notions (cloud Supabase si fourni, sinon localStorage)
  const activeKey = chapterId ? storageKeyFor(trackId, chapterId) : "";
  const [checksByKey, setChecksByKey] = useState<Record<string, string[]>>({});
  const useCloudChecks = syncedCheckedNotions !== undefined && Boolean(onToggleNotion);
  const checkedList = useCloudChecks
    ? syncedCheckedNotions
    : activeKey && checksByKey[activeKey] !== undefined
    ? checksByKey[activeKey]
    : isOpen && chapterId
    ? readStoredChecks(trackId, chapterId)
    : [];
  const checkedKeys = new Set(checkedList);

  const toggleNotionCheck = (key: string) => {
    if (useCloudChecks && onToggleNotion) {
      onToggleNotion(key);
      return;
    }
    if (!activeKey) return;
    setChecksByKey((prev) => {
      const base = prev[activeKey] ?? readStoredChecks(trackId, chapterId);
      const nextSet = new Set(base);
      if (nextSet.has(key)) nextSet.delete(key);
      else nextSet.add(key);
      const nextArr = [...nextSet];
      try {
        localStorage.setItem(activeKey, JSON.stringify(nextArr));
      } catch {
        // Ignore storage errors
      }
      return { ...prev, [activeKey]: nextArr };
    });
  };

  const resetChecks = () => {
    if (useCloudChecks && onResetNotions) {
      onResetNotions();
      return;
    }
    if (!activeKey) return;
    setChecksByKey((prev) => ({ ...prev, [activeKey]: [] }));
    try {
      localStorage.removeItem(activeKey);
    } catch {
      // Ignore
    }
  };

  // Fermeture fluide respectant le fallback top-layer (Safari / Firefox)
  const requestSmoothClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (closingRef.current) return;
    closingRef.current = true;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 420)),
        ]);
      }
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
    closingRef.current = false;
    onClose();
  }, [onClose]);

  // Ouverture / fermeture native <dialog>.showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      closingRef.current = false;
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Déjà ouvert
        }
      }
    } else if (dialog.open && !closingRef.current) {
      dialog.close();
    }
  }, [isOpen]);

  // Intercepte Esc (`cancel`) pour jouer l'animation de sortie + fallback light-dismiss Safari
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void requestSmoothClose();
    };

    const handleNativeClose = () => {
      if (!closingRef.current) {
        onClose();
      }
    };

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        void requestSmoothClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleNativeClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleNativeClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [requestSmoothClose, onClose]);

  const totalNotions = programme
    ? programme.sections.reduce((acc, s) => acc + s.items.length, 0)
    : 0;
  const checkedCount = checkedKeys.size;
  const progressPct =
    totalNotions > 0 ? Math.min(100, Math.round((checkedCount / totalNotions) * 100)) : 0;

  const statusMeta = programme
    ? STATUS_META[programme.status]
    : STATUS_META.in_programme;

  const handleOpenPdf = () => {
    if (!programme?.pdfUrl || !onOpenOfficialPdf) return;
    const url = programme.pdfUrl;
    const label = programme.pdfLabel || `Programme officiel — ${programme.filiereLabel}`;
    const page = programme.pdfPage;
    void requestSmoothClose().then(() => {
      onOpenOfficialPdf(url, label, page);
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="ps-prog-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex flex-col w-full h-full bg-[#F8FBFA] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 sm:rounded-l-[24px] shadow-[0_24px_70px_rgba(10,37,35,0.22)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.65)] border-l border-[#0F766E]/12 dark:border-teal-400/15 overflow-hidden">
        {/* Bandeau d'en-tête apaisant */}
        <header className="relative shrink-0 px-5 sm:px-6 pt-5 pb-4 bg-gradient-to-br from-[#F0F8F6] via-[#F7FBFA] to-[#FFFFFF] dark:from-[#0E1C28] dark:via-[#0D1626] dark:to-[#0B1220] border-b border-[#0F766E]/12 dark:border-slate-800/90">
          {/* Filet supérieur eucalyptus discret */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F766E]/70 via-[#2D9C8F]/60 to-[#C6A15B]/50"
            aria-hidden="true"
          />

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-[#134E4A] dark:bg-teal-500/20 text-white dark:text-teal-200 border border-transparent dark:border-teal-400/30">
                  <Compass className="w-3 h-3" />
                  <span>{programme?.filiereLabel || `Filière ${trackId}`}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusMeta.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                  <span>{statusMeta.label}</span>
                </span>
                {programme?.volumeHoraire && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-white/90 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80">
                    <Clock className="w-3 h-3 text-[#0F766E] dark:text-teal-400" />
                    <span>{programme.volumeHoraire}</span>
                  </span>
                )}
              </div>

              <h1
                id={titleId}
                className="font-display text-lg sm:text-[20px] font-extrabold text-[#12263A] dark:text-white leading-snug tracking-tight"
              >
                {chapterTitle}
              </h1>

              {(programme?.themeOfficiel || moduleTitle) && (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {programme?.reference && (
                    <span className="font-semibold text-[#0F766E] dark:text-teal-300 mr-1.5">
                      {programme.reference} ·
                    </span>
                  )}
                  <span>{programme?.themeOfficiel || moduleTitle}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void requestSmoothClose()}
              aria-label="Fermer le programme officiel"
              autoFocus
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-white/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:bg-[#E7F5F2] hover:text-[#0F5E56] hover:border-[#0F766E]/30 dark:hover:bg-teal-950/60 dark:hover:text-teal-200 transition-all duration-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Barre de progression douce d'auto-évaluation des notions */}
          {programme && totalNotions > 0 && programme.status !== "hors_programme" && (
            <div className="mt-3.5 pt-3 border-t border-[#0F766E]/10 dark:border-slate-800/80 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="font-medium text-slate-600 dark:text-slate-400">
                    Mon avancement sur les notions officielles
                  </span>
                  <span className="font-bold tabular-nums text-[#0F766E] dark:text-teal-300">
                    {checkedCount} / {totalNotions}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DCECE8] dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#2BB3A3] dark:from-teal-500 dark:to-emerald-400 transition-all duration-300 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={resetChecks}
                  title="Réinitialiser mon suivi"
                  aria-label="Réinitialiser mon suivi sur ce chapitre"
                  className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-[#0F766E] dark:hover:text-teal-300 hover:bg-[#E7F5F2] dark:hover:bg-teal-950/50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </header>

        {/* Corps défilant au calme */}
        <div className="flex-1 min-h-0 overflow-y-auto ps-ai-scroll px-5 sm:px-6 py-5 space-y-5">
          {!programme ? (
            <div className="rounded-2xl bg-white dark:bg-[#0F1829] border border-slate-200/80 dark:border-slate-800 p-6 text-center space-y-2">
              <BookOpenCheck className="w-8 h-8 mx-auto text-[#0F766E]/70 dark:text-teal-400/70" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Référentiel en cours de chargement
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Les éléments officiels de la filière {trackId} pour ce chapitre apparaîtront ici.
              </p>
            </div>
          ) : (
            <>
              {/* Note spécifique filière (si présente) */}
              {programme.noteFiliere && (
                <div className="ps-prog-stagger rounded-2xl bg-[#EEF6F5] dark:bg-teal-950/35 border border-[#0F766E]/18 dark:border-teal-500/25 px-4 py-3 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-[#0F766E] dark:text-teal-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-[#154A45] dark:text-teal-100/90 leading-relaxed">
                    {programme.noteFiliere}
                  </p>
                </div>
              )}

              {/* Objectifs pédagogiques officiels */}
              {programme.objectifs.length > 0 && (
                <section
                  aria-label="Objectifs officiels"
                  className="ps-prog-stagger rounded-2xl bg-white dark:bg-[#0F1829] border border-slate-200/80 dark:border-slate-800/90 p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-lg bg-[#E7F5F2] dark:bg-teal-950/70 text-[#0F766E] dark:text-teal-300 flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#163638] dark:text-teal-200">
                      Objectifs du programme officiel
                    </h2>
                  </div>
                  <ul className="space-y-2">
                    {programme.objectifs.map((obj, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#0F766E]/70 dark:bg-teal-400/80 shrink-0 mt-2"
                          aria-hidden="true"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Sections détaillées (Notions & Commentaires / Attendus) */}
              <div className="space-y-3.5">
                {programme.sections.map((section, sIdx) => (
                  <details
                    key={`${section.ref || sIdx}-${section.titre}`}
                    open
                    className="ps-prog-details ps-prog-stagger group rounded-2xl bg-white dark:bg-[#0F1829] border border-slate-200/85 dark:border-slate-800/90 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden"
                  >
                    <summary className="ps-prog-summary flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 cursor-pointer select-none hover:bg-[#F3FAF8] dark:hover:bg-teal-950/25 transition-colors">
                      <span className="flex items-center gap-2.5 min-w-0">
                        {section.ref && (
                          <span className="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[#E7F5F2] dark:bg-teal-950/70 text-[#0F5E56] dark:text-teal-200 border border-[#0F766E]/15 dark:border-teal-500/25">
                            {section.ref}
                          </span>
                        )}
                        <span className="font-display text-[13.5px] sm:text-sm font-bold text-[#12263A] dark:text-white leading-snug">
                          {section.titre}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        {section.horaire && (
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                            {section.horaire}
                          </span>
                        )}
                        <ChevronDown className="ps-prog-chevron w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200" />
                      </span>
                    </summary>

                    <div className="border-t border-slate-100 dark:border-slate-800/80 divide-y divide-slate-100/90 dark:divide-slate-800/70">
                      {section.items.map((item, iIdx) => {
                        const key = `${sIdx}:${iIdx}`;
                        const isChecked = checkedKeys.has(key);
                        const canCheck = programme.status !== "hors_programme";

                        return (
                          <div
                            key={key}
                            className={`px-4 sm:px-5 py-3.5 flex items-start gap-3 transition-colors duration-150 ${
                              isChecked
                                ? "bg-[#F2FAF8]/75 dark:bg-teal-950/20"
                                : "hover:bg-slate-50/60 dark:hover:bg-slate-800/25"
                            }`}
                          >
                            {canCheck ? (
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={isChecked}
                                aria-label={`Marquer comme maîtrisé : ${item.notion}`}
                                onClick={() => toggleNotionCheck(key)}
                                className={`mt-0.5 w-[18px] h-[18px] rounded-[6px] border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
                                  isChecked
                                    ? "bg-[#0F766E] border-[#0F766E] text-white dark:bg-teal-500 dark:border-teal-500 dark:text-slate-950 scale-100"
                                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 hover:border-[#0F766E] dark:hover:border-teal-400"
                                }`}
                              >
                                {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                              </button>
                            ) : (
                              <span
                                className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-500/70 shrink-0"
                                aria-hidden="true"
                              />
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              <p
                                className={`text-[13px] font-semibold leading-snug transition-colors ${
                                  isChecked
                                    ? "text-[#0F5E56] dark:text-teal-200"
                                    : "text-slate-900 dark:text-slate-100"
                                }`}
                              >
                                {item.notion}
                              </p>
                              {item.attendu && (
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                  {item.attendu}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </details>
                ))}
              </div>

              {/* Activités numériques (Python) officielles */}
              {programme.activitesNumeriques && programme.activitesNumeriques.length > 0 && (
                <section
                  aria-label="Activités numériques exigibles"
                  className="ps-prog-stagger rounded-2xl bg-[#F3F6FB] dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-500/25 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-lg bg-indigo-100/90 dark:bg-indigo-950/70 text-[#3730A3] dark:text-indigo-300 flex items-center justify-center shrink-0">
                      <Code2 className="w-3.5 h-3.5" />
                    </div>
                    <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#26236B] dark:text-indigo-200">
                      Activités numériques exigibles (Python)
                    </h2>
                  </div>
                  <ul className="space-y-1.5">
                    {programme.activitesNumeriques.map((act, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2"
                      >
                        <span className="text-indigo-500 dark:text-indigo-400 font-bold">›</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Limites & Hors-programme officiel (couleur sable douce et apaisante) */}
              {programme.horsProgramme && programme.horsProgramme.length > 0 && (
                <section
                  aria-label="Limites et hors programme"
                  className="ps-prog-stagger rounded-2xl bg-[#FCF8F0] dark:bg-amber-950/20 border border-[#D9B675]/45 dark:border-amber-500/25 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-lg bg-[#F6EBD4] dark:bg-amber-950/70 text-[#8A5A12] dark:text-amber-300 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-3.5 h-3.5" />
                    </div>
                    <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#7A5114] dark:text-amber-200">
                      Limites &amp; Hors programme ({trackId})
                    </h2>
                  </div>
                  <ul className="space-y-1.5">
                    {programme.horsProgramme.map((hp, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-[#61451A] dark:text-amber-100/85 leading-relaxed flex items-start gap-2"
                      >
                        <span className="text-[#B07A23] dark:text-amber-400 font-bold">•</span>
                        <span>{hp}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        {/* Pied de tiroir : lien direct vers le PDF officiel à la bonne page */}
        <footer className="shrink-0 px-5 sm:px-6 py-3.5 bg-white/95 dark:bg-[#0D1526] border-t border-slate-200/80 dark:border-slate-800/90 flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Référentiel officiel CPGE · Filière <strong className="text-slate-700 dark:text-slate-200">{trackId}</strong>
          </p>
          <div className="flex items-center gap-2 ml-auto">
            {programme?.pdfUrl && onOpenOfficialPdf && (
              <button
                type="button"
                onClick={handleOpenPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0F766E] hover:bg-[#115E59] dark:bg-teal-600 dark:hover:bg-teal-500 text-white shadow-xs transition-all duration-200 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  Consulter le PDF officiel
                  {programme.pdfPage ? ` · p. ${programme.pdfPage}` : ""}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void requestSmoothClose()}
              className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
