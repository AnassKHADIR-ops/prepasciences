"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  X,
  FileText,
  CheckCircle2,
  Play,
  Sparkles,
  BookOpen,
  Trophy,
  ArrowRight,
  Compass,
  Filter,
  Award,
  Clock,
} from "lucide-react";
import {
  ConcoursBlock,
  EpreuveItem,
  FiliereConcours,
  THEMES_MODULES,
} from "./pcConcoursData";
import {
  SOUS_THEME_MAP,
  findSimilarConcours,
  findRelatedExercises,
} from "@/lib/concoursCorrespondances";
import type { PdfDocOption } from "./PdfViewerModal";

interface SubjectTrainingModalProps {
  isOpen: boolean;
  block: ConcoursBlock | null;
  epreuve: EpreuveItem | null;
  allBlocks: ConcoursBlock[];
  selectedFiliere: FiliereConcours;
  onClose: () => void;
  onOpenPdf: (
    url: string,
    title: string,
    docs?: PdfDocOption[],
    initialIndex?: number
  ) => void;
  onOpenVideo: (url: string, title: string) => void;
  onSelectSubject: (block: ConcoursBlock, epreuve: EpreuveItem) => void;
  onFilterByTheme: (themeId: string) => void;
  onFilterBySousTheme: (sousThemeId: string) => void;
}

const THEME_MAP = Object.fromEntries(THEMES_MODULES.map((t) => [t.id, t]));

export function SubjectTrainingModal({
  isOpen,
  block,
  epreuve,
  allBlocks,
  selectedFiliere,
  onClose,
  onOpenPdf,
  onOpenVideo,
  onSelectSubject,
  onFilterByTheme,
  onFilterBySousTheme,
}: SubjectTrainingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeTab, setActiveTab] = useState<"concours" | "exercices">("concours");
  const [onlyMyFiliere, setOnlyMyFiliere] = useState(false);
  const [onlyWithCorrige, setOnlyWithCorrige] = useState(false);

  // Sync native <dialog> top-layer modal open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && epreuve && block) {
      if (!dialog.open) {
        dialog.showModal();
      }
      // Reset scroll inside modal body when switching subjects
      const scroller = dialog.querySelector("[data-training-scroll]");
      if (scroller) scroller.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, epreuve, block]);

  // Safari fallback for closedby="any" (pointer-position light-dismiss)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === "undefined") return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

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
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const similarConcours = useMemo(() => {
    if (!epreuve) return [];
    return findSimilarConcours(epreuve, allBlocks, {
      onlyFiliere: onlyMyFiliere ? selectedFiliere : null,
      onlyWithCorrige,
      limit: 20,
    });
  }, [epreuve, allBlocks, onlyMyFiliere, onlyWithCorrige, selectedFiliere]);

  const relatedExercises = useMemo(() => {
    if (!epreuve) return [];
    return findRelatedExercises(epreuve, 12);
  }, [epreuve]);

  const blockLookup = useMemo(
    () => Object.fromEntries(allBlocks.map((b) => [b.id, b])),
    [allBlocks]
  );

  const buildEpreuveDocs = (ep: EpreuveItem): PdfDocOption[] => {
    const docs: PdfDocOption[] = [];
    if (ep.enonce && ep.enonce.trim()) {
      docs.push({ label: "Énoncé", url: ep.enonce });
    }
    const corrs =
      ep.corriges && ep.corriges.length > 0
        ? ep.corriges
        : ep.correction && ep.correction.trim()
        ? [{ id: "legacy", titre: "Corrigé", url: ep.correction }]
        : [];
    corrs.forEach((c, idx) => {
      if (c.url && c.url.trim()) {
        docs.push({ label: c.titre || `Corrigé ${idx + 1}`, url: c.url });
      }
    });
    return docs;
  };

  const openEpreuvePdf = (
    blkTitle: string,
    ep: EpreuveItem,
    targetUrl: string,
    docLabel: string
  ) => {
    const docs = buildEpreuveDocs(ep);
    const idx = docs.findIndex((d) => d.url === targetUrl);
    const fullTitle = `${blkTitle} ${ep.annee} (${ep.filiere}) — ${ep.titreSujet || ep.label}`;
    // Close training modal before opening PdfViewerModal so top-layer dialogs don't fight
    onClose();
    if (docs.length > 1 && idx !== -1) {
      onOpenPdf(targetUrl, fullTitle, docs, idx);
    } else {
      onOpenPdf(targetUrl, `${fullTitle} (${docLabel})`);
    }
  };

  const currentCorriges = useMemo(() => {
    if (!epreuve) return [];
    if (epreuve.corriges && epreuve.corriges.length > 0) return epreuve.corriges;
    if (epreuve.correction && epreuve.correction.trim()) {
      return [{ id: "legacy-c", titre: "Corrigé Détaillé", url: epreuve.correction }];
    }
    return [];
  }, [epreuve]);

  const currentVideos = useMemo(() => {
    if (!epreuve) return [];
    if (epreuve.videos && epreuve.videos.length > 0) return epreuve.videos;
    if (epreuve.video) return [{ id: "legacy-v", title: epreuve.label, url: epreuve.video }];
    return [];
  }, [epreuve]);

  const hasCurrentEnonce = Boolean(epreuve?.enonce && epreuve.enonce.trim());
  const blockShort = block ? block.titre.split("—")[0].trim() : "";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      className="ps-training-dialog w-[min(96vw,960px)] max-h-[90vh] m-auto p-0 rounded-2xl border border-purple-200/80 dark:border-purple-500/30 bg-white dark:bg-[#0D1322] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
    >
      {isOpen && epreuve && block && (
        <div className="flex flex-col max-h-[90vh]">
          {/* En-tête du sujet sélectionné */}
          <header className="px-5 py-4 sm:px-6 bg-gradient-to-r from-[#162A4A] via-[#2b1e5c] to-[#4C1D95] text-white shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20">
                    <span>{block.icon}</span>
                    <span>{blockShort}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-400/25 border border-purple-300/30">
                    {epreuve.annee}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-400/25 border border-indigo-300/30">
                    Filière {epreuve.filiere}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-purple-100">
                    {epreuve.label}
                  </span>
                  {epreuve.isPrepaSciencesCorrige && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
                      <Award className="w-3 h-3" />
                      <span>Corrigé PrepaSciences</span>
                    </span>
                  )}
                </div>

                <h1
                  id={titleId}
                  className="text-lg sm:text-xl font-black tracking-tight leading-snug text-white"
                >
                  {epreuve.titreSujet || epreuve.label}
                </h1>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre d'entraînement"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Accès rapide aux PDFs / Vidéos de CE sujet */}
            <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-white/15">
              {hasCurrentEnonce ? (
                <button
                  type="button"
                  onClick={() =>
                    openEpreuvePdf(blockShort, epreuve, epreuve.enonce, "Énoncé")
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-[#162A4A] hover:bg-purple-50 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Ouvrir l&apos;Énoncé</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/35 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{epreuve.statusNote || "Énoncé complet bientôt disponible"}</span>
                </span>
              )}

              {currentCorriges.map((corr, idx) => (
                <button
                  key={corr.id || idx}
                  type="button"
                  onClick={() =>
                    openEpreuvePdf(blockShort, epreuve, corr.url, corr.titre || "Corrigé")
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{corr.titre || `Corrigé ${idx + 1}`}</span>
                </button>
              ))}

              {currentVideos.map((v, idx) => (
                <button
                  key={v.id || idx}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVideo(v.url, `${blockShort} ${epreuve.annee} — ${v.title}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/35 hover:bg-purple-500/50 text-white border border-purple-300/35 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {currentVideos.length > 1 ? `Vidéo ${idx + 1}` : "Corrigé Vidéo"}
                  </span>
                </button>
              ))}
            </div>
          </header>

          {/* Corps défilable */}
          <div
            data-training-scroll
            className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F6F7FA] dark:bg-[#080C17]"
          >
            {/* Fiche analytique du sujet : Résumé, Plan des parties, Thèmes & Notions */}
            <section className="rounded-2xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-2xs">
              {epreuve.description && (
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {epreuve.description}
                </p>
              )}

              {epreuve.parties && epreuve.parties.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Structure &amp; parties abordées
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {epreuve.parties.map((p, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 rounded-lg px-2.5 py-1.5 leading-snug"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Thèmes & Sous-thèmes cliquables */}
              {((epreuve.themes && epreuve.themes.length > 0) ||
                (epreuve.sousThemes && epreuve.sousThemes.length > 0)) && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {(epreuve.themes || []).map((thId) => {
                    const info = THEME_MAP[thId];
                    if (!info) return null;
                    return (
                      <button
                        key={thId}
                        type="button"
                        onClick={() => {
                          onFilterByTheme(thId);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer"
                        title={`Filtrer tous les concours sur : ${info.label}`}
                      >
                        <span>{info.icon}</span>
                        <span>{info.label}</span>
                      </button>
                    );
                  })}

                  {(epreuve.sousThemes || []).map((stId) => {
                    const st = SOUS_THEME_MAP[stId];
                    if (!st) return null;
                    return (
                      <button
                        key={stId}
                        type="button"
                        onClick={() => {
                          onFilterBySousTheme(stId);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50/90 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-500/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                        title={`Filtrer tous les concours sur la notion : ${st.label}`}
                      >
                        <Compass className="w-3 h-3 shrink-0" />
                        <span>{st.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Onglets d'entraînement intelligent */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab("concours")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === "concours"
                        ? "bg-purple-700 text-white shadow-2xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Concours correspondants ({similarConcours.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("exercices")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === "exercices"
                        ? "bg-emerald-700 text-white shadow-2xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Exercices ciblés · 24 Jours ({relatedExercises.length})</span>
                  </button>
                </div>

                {activeTab === "concours" && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setOnlyMyFiliere((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        onlyMyFiliere
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white dark:bg-[#0E1525] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                      }`}
                    >
                      <Filter className="w-3 h-3" />
                      <span>Filière {selectedFiliere} uniquement</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOnlyWithCorrige((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        onlyWithCorrige
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white dark:bg-[#0E1525] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Avec corrigé</span>
                    </button>
                  </div>
                )}
              </div>

              {/* TAB 1 : CONCOURS SIMILAIRES POUR S'EXERCER INTELLIGEMMENT */}
              {activeTab === "concours" && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>
                      Sujets classés par proximité de notions pour travailler ce thème sur plusieurs banques de concours (CNC, Mines-Ponts, Centrale, CCINP, X-ENS, e3a).
                    </span>
                  </div>

                  {similarConcours.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0E1525] border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                      Aucun concours similaire ne correspond à ces filtres. Essayez de désactiver « Filière {selectedFiliere} uniquement » ou « Avec corrigé ».
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {similarConcours.map((match, idx) => {
                        const mEp = match.epreuve;
                        const mCorrs =
                          mEp.corriges && mEp.corriges.length > 0
                            ? mEp.corriges
                            : mEp.correction && mEp.correction.trim()
                            ? [{ id: "m-c", titre: "Corrigé", url: mEp.correction }]
                            : [];
                        const targetBlk = blockLookup[match.blockId];

                        return (
                          <article
                            key={mEp.id || idx}
                            className="p-3.5 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/40 transition-colors space-y-2"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30">
                                    <span>{match.blockIcon}</span>
                                    <span>{match.blockShortTitre}</span>
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums">
                                    {mEp.annee}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                                    {mEp.filiere}
                                  </span>
                                  <span className="text-slate-500 dark:text-slate-400 font-semibold">
                                    {mEp.label}
                                  </span>
                                </div>

                                <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                  {mEp.titreSujet || mEp.label}
                                </h2>
                              </div>

                              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-purple-100/90 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-500/30 tabular-nums">
                                {match.scorePct}% proche
                              </span>
                            </div>

                            {match.sharedSousThemes.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500 mr-0.5">
                                  Notions communes :
                                </span>
                                {match.sharedSousThemes.map((stId) => (
                                  <span
                                    key={stId}
                                    className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-amber-500/25"
                                  >
                                    {SOUS_THEME_MAP[stId]?.shortLabel || stId}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {match.hasEnonce && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEpreuvePdf(
                                        match.blockShortTitre,
                                        mEp,
                                        mEp.enonce,
                                        "Énoncé"
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 text-[11.5px] font-semibold cursor-pointer"
                                  >
                                    <FileText className="w-3 h-3" />
                                    <span>Énoncé</span>
                                  </button>
                                )}
                                {mCorrs.slice(0, 2).map((c, ci) => (
                                  <button
                                    key={c.id || ci}
                                    type="button"
                                    onClick={() =>
                                      openEpreuvePdf(
                                        match.blockShortTitre,
                                        mEp,
                                        c.url,
                                        c.titre || "Corrigé"
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 text-[11.5px] font-semibold cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span className="truncate max-w-[140px]">
                                      {c.titre || "Corrigé"}
                                    </span>
                                  </button>
                                ))}
                              </div>

                              {targetBlk && (
                                <button
                                  type="button"
                                  onClick={() => onSelectSubject(targetBlk, mEp)}
                                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                                >
                                  <span>Explorer ce sujet</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2 : EXERCICES CIBLÉS 24 JOURS */}
              {activeTab === "exercices" && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      Exercices courts extraits et corrigés (CCINP, Mines-Ponts, Sup à Spé) pour maîtriser les méthodes clés avant d&apos;aborder le sujet complet.
                    </span>
                  </div>

                  {relatedExercises.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0E1525] border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                      Aucun exercice court séparé rattaché à ces notions spécifiques pour le moment.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {relatedExercises.map(({ exercice: ex, sharedSousThemes }) => {
                        const exDocs: PdfDocOption[] = [
                          { label: "Énoncé", url: ex.enonceUrl },
                          { label: `Corrigé (${ex.recueil})`, url: ex.corrigeUrl },
                        ];
                        return (
                          <article
                            key={ex.id}
                            className="p-3.5 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center flex-wrap gap-1.5 text-[10.5px] font-bold">
                                <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                                  {ex.recueil} · Ex. {ex.exerciceSource}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                  {ex.niveau}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 truncate">
                                  {ex.chapitreTitre}
                                </span>
                              </div>
                              <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                {ex.titre}
                              </h2>
                              {sharedSousThemes.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {sharedSousThemes.map((stId) => (
                                    <span
                                      key={stId}
                                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-amber-500/25"
                                    >
                                      {SOUS_THEME_MAP[stId]?.shortLabel || stId}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenPdf(
                                    ex.enonceUrl,
                                    `${ex.titre} (${ex.recueil})`,
                                    exDocs,
                                    0
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Énoncé</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenPdf(
                                    ex.corrigeUrl,
                                    `${ex.titre} (${ex.recueil})`,
                                    exDocs,
                                    1
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Corrigé</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
