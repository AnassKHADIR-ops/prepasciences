"use client";

import React from "react";
import { ArrowRight, Check, GraduationCap } from "lucide-react";
import { BRANCH_SELECTOR_OPTIONS } from "@/lib/curriculumSummary";
import type { TrackId } from "@/lib/tracks";

interface BranchSelectorScreenProps {
  studentFirstName?: string;
  currentBranch?: TrackId | null;
  onSelectBranch: (trackId: TrackId) => void;
  onCancel?: () => void;
}

/**
 * Écran de sélection de branche façon Apple (affiché dès le départ tant que
 * l'étudiant n'a pas choisi sa filière, et rouvrable via « Changer de branche »).
 * Garantit qu'un étudiant PCSI/PC ne voit jamais le même programme que MPSI/MP, PSI ou TSI.
 */
export function BranchSelectorScreen({
  studentFirstName,
  currentBranch = null,
  onSelectBranch,
  onCancel,
}: BranchSelectorScreenProps) {
  return (
    <section
      aria-labelledby="branch-selector-title"
      className="flex-1 flex flex-col justify-center items-center w-full max-w-[980px] mx-auto px-4 sm:px-6 py-10 sm:py-16"
    >
      <div className="text-center max-w-xl mx-auto space-y-3 mb-9 sm:mb-11">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.1] text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <GraduationCap className="w-3.5 h-3.5 text-[#0071E3] dark:text-sky-400" />
          <span>
            {studentFirstName
              ? `Bienvenue, ${studentFirstName}`
              : "Programme officiel CPGE · Physique-Chimie"}
          </span>
        </div>

        <h1
          id="branch-selector-title"
          className="font-display text-3xl sm:text-[40px] font-bold tracking-[-0.03em] text-[#1D1D1F] dark:text-white leading-tight"
        >
          Quelle est votre branche ?
        </h1>

        <p className="text-[14px] sm:text-[15.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Sélectionnez votre filière pour afficher uniquement le programme officiel de votre 1ère année (Sup) et de votre 2ème année (Spé).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {BRANCH_SELECTOR_OPTIONS.map((branch) => {
          const isCurrent = currentBranch === branch.id;
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => onSelectBranch(branch.id)}
              className={`group relative text-left rounded-[22px] p-6 bg-white dark:bg-[#0D1322] border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                isCurrent
                  ? "border-[#0071E3] shadow-[0_8px_28px_rgba(0,113,227,0.12)] dark:border-sky-400"
                  : "border-black/[0.07] dark:border-white/[0.08] shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:border-black/[0.18] dark:hover:border-white/[0.22] hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)] hover:-translate-y-0.5"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display text-[13px] font-extrabold tracking-tight shrink-0 ${branch.accentBgClass} ${branch.accentTextClass}`}
                    >
                      {branch.id}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-[19px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-white leading-tight">
                        {branch.title}
                      </h2>
                      <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                        {branch.supLabel} · {branch.speLabel}
                      </p>
                    </div>
                  </div>

                  {isCurrent ? (
                    <span className="shrink-0 w-7 h-7 rounded-full bg-[#0071E3] dark:bg-sky-500 text-white dark:text-slate-950 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="shrink-0 w-7 h-7 rounded-full bg-[#F5F5F7] dark:bg-slate-800 text-slate-400 group-hover:bg-[#1D1D1F] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#1D1D1F] flex items-center justify-center transition-colors">
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  )}
                </div>

                <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {branch.summary}
                </p>
              </div>

              <div className="flex items-center flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                {branch.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F5F7] dark:bg-slate-800/80 text-slate-600 dark:text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {onCancel && currentBranch && (
        <button
          type="button"
          onClick={onCancel}
          className="mt-7 px-4 py-2 rounded-full text-[12.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          Revenir au programme {BRANCH_SELECTOR_OPTIONS.find((b) => b.id === currentBranch)?.title || currentBranch}
        </button>
      )}
    </section>
  );
}
