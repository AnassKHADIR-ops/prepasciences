"use client";

import React from "react";
import { Check } from "lucide-react";
import { activeTracks, type TrackId } from "@/lib/tracks";

interface TrackSelectorCheckboxesProps {
  selected: TrackId[];
  onChange: (tracks: TrackId[]) => void;
  currentTrackId: TrackId;
  label?: string;
  helperText?: string;
  compact?: boolean;
}

/**
 * Sélecteur multi-filières réutilisable pour insérer un module, chapitre,
 * cours, TD ou fiche dans plusieurs branches CPGE en une seule fois
 * (MP, PSI, PC, TSI, PT).
 */
export function TrackSelectorCheckboxes({
  selected,
  onChange,
  currentTrackId,
  label = "Filières concernées",
  helperText = "Cochez toutes les branches dans lesquelles insérer cet élément.",
  compact = false,
}: TrackSelectorCheckboxesProps) {
  const tracks = activeTracks();
  const allIds = tracks.map((t) => t.id);
  const allSelected = allIds.every((id) => selected.includes(id));

  const toggle = (id: TrackId) => {
    if (selected.includes(id)) {
      // Toujours garder au moins une filière sélectionnée
      if (selected.length <= 1) return;
      onChange(selected.filter((t) => t !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div
      className={`rounded-xl border border-purple-200/80 dark:border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20 ${
        compact ? "p-2.5 space-y-2" : "p-3.5 space-y-2.5"
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-200">
          {label} ({selected.length}/{tracks.length})
        </span>
        <div className="flex items-center gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => onChange(allSelected ? [currentTrackId] : allIds)}
            className="font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
          >
            {allSelected ? `Uniquement ${currentTrackId}` : "Tout cocher"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tracks.map((track) => {
          const isChecked = selected.includes(track.id);
          const isCurrent = track.id === currentTrackId;
          return (
            <button
              key={track.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggle(track.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none ${
                isChecked
                  ? "bg-purple-600 border-purple-600 text-white shadow-2xs"
                  : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-400"
              }`}
            >
              <span
                className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                  isChecked
                    ? "bg-white/20 border-white/60 text-white"
                    : "border-slate-400 dark:border-slate-600"
                }`}
              >
                {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </span>
              <span>{track.shortLabel}</span>
              {isCurrent && (
                <span
                  className={`text-[9px] font-black uppercase px-1 rounded ${
                    isChecked
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  actuelle
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!compact && helperText && (
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
          {helperText}
        </p>
      )}
    </div>
  );
}
