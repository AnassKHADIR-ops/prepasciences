"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Flag,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import {
  WORKSPACE_CATEGORY_META,
  type StudentWorkspaceItem,
} from "@/types/studentWorkspace";
import type { DashboardChapterRow } from "@/lib/curriculumSummary";

export interface DashboardReminderEntry {
  item: StudentWorkspaceItem;
  row: DashboardChapterRow;
}

type ReminderFilter = "all" | "exercice" | "haute" | "notion";

interface StudentRemindersStripProps {
  entries: DashboardReminderEntry[];
  onMarkDone: (chapterId: string, itemId: string) => void;
  onOpenChapterCarnet: (row: DashboardChapterRow) => void;
}

/**
 * Bandeau de rappels minimaliste inspiré d'Apple Reminders.
 * - Replié par défaut : une seule ligne fine présentant le rappel prioritaire.
 * - Dépliable à la demande : liste filtrable avec coche 1-clic et lien direct au carnet.
 * - Invisible (aucun bruit visuel) tant que l'étudiant n'a rien à traiter.
 */
export function StudentRemindersStrip({
  entries,
  onMarkDone,
  onOpenChapterCarnet,
}: StudentRemindersStripProps) {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<ReminderFilter>("all");

  const counts = useMemo(() => {
    let exercices = 0;
    let hautes = 0;
    let notions = 0;
    for (const e of entries) {
      if (e.item.category === "exercice") exercices += 1;
      if (e.item.priority === "haute") hautes += 1;
      if (e.item.category === "notion") notions += 1;
    }
    return { total: entries.length, exercices, hautes, notions };
  }, [entries]);

  const visibleEntries = useMemo(() => {
    switch (filter) {
      case "exercice":
        return entries.filter((e) => e.item.category === "exercice");
      case "haute":
        return entries.filter((e) => e.item.priority === "haute");
      case "notion":
        return entries.filter((e) => e.item.category === "notion");
      default:
        return entries;
    }
  }, [entries, filter]);

  if (entries.length === 0) return null;

  const top = entries[0];
  const remainingCount = entries.length - 1;

  return (
    <section
      aria-label="Rappels de mon carnet"
      className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_4px_rgba(0,0,0,0.03)] overflow-hidden transition-all"
    >
      {/* Ligne unique minimaliste (toujours aérée) */}
      <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Bouton 1-clic pour valider le rappel prioritaire */}
          <button
            type="button"
            onClick={() => onMarkDone(top.row.id, top.item.id)}
            aria-label={`Marquer comme traité : ${top.item.title}`}
            title="Marquer comme traité"
            className="ps-check-tile w-6 h-6 rounded-full border-[1.75px] border-[#5B21B6]/55 dark:border-purple-400/60 hover:bg-[#16A34A] hover:border-[#16A34A] hover:text-white text-transparent flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer group focus:outline-hidden"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#5B21B6] dark:text-purple-300 shrink-0">
              <NotebookPen className="w-3.5 h-3.5" />
              <span>Rappel</span>
            </span>

            <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>

            <span className="min-w-0 truncate text-[13px] font-medium text-[#1D1D1F] dark:text-slate-100 group-hover:text-[#0066CC] dark:group-hover:text-sky-400 transition-colors">
              {top.item.priority === "haute" && (
                <Flag className="inline w-3 h-3 text-red-500 mr-1.5 -mt-0.5" aria-label="Prioritaire" />
              )}
              {top.item.title}
            </span>

            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-mono font-semibold bg-[#F5F5F7] dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
              {top.row.code}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {remainingCount > 0 && !expanded && (
            <span className="hidden sm:inline text-[11.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              +{remainingCount} autre{remainingCount > 1 ? "s" : ""}
            </span>
          )}

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-semibold bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#1D1D1F] hover:text-white dark:hover:bg-white dark:hover:text-[#1D1D1F] text-[#1D1D1F] dark:text-slate-200 transition-colors cursor-pointer tabular-nums"
          >
            <span>{expanded ? "Masquer" : `Voir (${counts.total})`}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Vue dépliée : liste calme et interactive façon Apple Reminders */}
      {expanded && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 bg-[#FAFAFC]/70 dark:bg-[#0B101E]/60 px-4 sm:px-5 py-3.5 space-y-3 animate-fadeIn">
          {/* Filtres légers uniquement si plusieurs types existent */}
          {counts.total > 2 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: "all", label: `Tous (${counts.total})`, show: true },
                  { id: "exercice", label: `Exercices (${counts.exercices})`, show: counts.exercices > 0 },
                  { id: "haute", label: `Prioritaires (${counts.hautes})`, show: counts.hautes > 0 },
                  { id: "notion", label: `À revoir (${counts.notions})`, show: counts.notions > 0 },
                ] as const
              )
                .filter((t) => t.show)
                .map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                      filter === tab.id
                        ? "bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F]"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
            </div>
          )}

          {visibleEntries.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Aucun rappel dans ce filtre.</span>
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/60 dark:divide-slate-800/70 rounded-2xl bg-white dark:bg-[#0D1322] border border-black/[0.05] dark:border-white/[0.07] overflow-hidden">
              {visibleEntries.map(({ item, row }) => {
                const cat = WORKSPACE_CATEGORY_META[item.category];
                return (
                  <li
                    key={`${row.id}-${item.id}`}
                    className="px-3.5 py-2.5 flex items-start gap-3 hover:bg-[#FAFAFC] dark:hover:bg-[#11192D] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onMarkDone(row.id, item.id)}
                      aria-label={`Marquer comme traité : ${item.title}`}
                      className="ps-check-tile mt-0.5 w-5 h-5 rounded-full border-[1.75px] border-slate-300 dark:border-slate-600 hover:bg-[#16A34A] hover:border-[#16A34A] hover:text-white text-transparent flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </button>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[13px] font-medium text-[#1D1D1F] dark:text-slate-100 leading-snug">
                          {item.priority === "haute" && (
                            <span
                              className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5 align-middle"
                              title="Prioritaire"
                            />
                          )}
                          {item.title}
                        </p>
                        <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500">
                          {cat.shortLabel}
                        </span>
                      </div>

                      {item.content && (
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-1">
                          {item.content}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenChapterCarnet(row)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#5B21B6] dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/45 transition-colors cursor-pointer"
                      title={`Ouvrir le carnet : ${row.title}`}
                    >
                      <span className="font-mono text-[10.5px]">{row.code}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
