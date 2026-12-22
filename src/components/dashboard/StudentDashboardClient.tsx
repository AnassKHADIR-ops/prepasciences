"use client";

import React, { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Search,
  X,
  ChevronDown,
  BarChart3,
  BookOpen,
  NotebookPen,
  BookOpenCheck,
  Loader2,
  ArrowUpRight,
  RotateCcw,
  Sparkles,
  LogIn,
  AlertCircle,
  ArrowLeftRight,
} from "lucide-react";
import { EddamsNavbar } from "@/components/eddams/EddamsNavbar";
import { MasteryNeedleMini } from "@/components/eddams/MasteryGauge";
import { StudentChapterWorkspaceDrawer } from "@/components/eddams/StudentChapterWorkspaceDrawer";
import { ProgrammeOfficielDrawer } from "@/components/eddams/ProgrammeOfficielDrawer";
import { PdfViewerModal } from "@/components/eddams/PdfViewerModal";
import { StudentProgressRing } from "./StudentProgressRing";
import { BranchSelectorScreen } from "./BranchSelectorScreen";
import {
  StudentRemindersStrip,
  type DashboardReminderEntry,
} from "./StudentRemindersStrip";
import { useAuth } from "@/context/AuthContext";
import { useCourses } from "@/context/CoursesContext";
import { useStudentWorkspace } from "@/hooks/useStudentWorkspace";
import {
  normalizeTrack,
  trackSlug,
  type TrackId,
} from "@/lib/tracks";
import {
  loadTrackProgrammes,
  getLoadedTrackProgrammes,
  type TrackProgrammeMap,
} from "@/data/programmes";
import {
  loadStaticTrackModules,
  getLoadedStaticModules,
} from "@/data/tracks/loader";
import {
  MASTERY_LEVELS,
  createEmptyChapterWorkspace,
  getMasteryMeta,
  type MasteryLevel,
  type StudentChapterWorkspace,
} from "@/types/studentWorkspace";
import {
  BRANCH_SELECTOR_OPTIONS,
  buildDashboardRows,
  computeLevelSummary,
  getTrackColumnHeaders,
  type DashboardChapterRow,
} from "@/lib/curriculumSummary";
import type { ModuleCoursBlock } from "@/types/courses";

type ViewMode = "both" | "sup" | "spe";
type StatusFilter = "all" | "todo" | "done" | "weak" | "strong";

function branchChoiceKey(userEmail?: string | null): string {
  const clean = (userEmail || "").trim().toLowerCase();
  return `prepasciences_branch_choice_v1:${clean || "guest"}`;
}

function readSavedBranchChoice(userEmail?: string | null): TrackId | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeTrack(localStorage.getItem(branchChoiceKey(userEmail)));
  } catch {
    return null;
  }
}

function saveBranchChoice(trackId: TrackId, userEmail?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(branchChoiceKey(userEmail), trackId);
  } catch {
    // Ignore storage errors
  }
}

function guestStorageKey(trackId: TrackId): string {
  return `prepasciences_guest_ws_v1:${trackSlug(trackId)}`;
}

function readGuestWorkspaces(trackId: TrackId): Record<string, StudentChapterWorkspace> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(guestStorageKey(trackId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeGuestWorkspaces(trackId: TrackId, data: Record<string, StudentChapterWorkspace>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(guestStorageKey(trackId), JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

interface ChapterRowItemProps {
  row: DashboardChapterRow;
  workspace: StudentChapterWorkspace;
  trackId: TrackId;
  expanded: boolean;
  levelPickerOpen: boolean;
  onToggleExpand: () => void;
  onToggleCompleted: () => void;
  onToggleNotion: (key: string) => void;
  onToggleLevelPicker: () => void;
  onSelectLevel: (level: MasteryLevel) => void;
  onOpenWorkspaceDrawer: () => void;
  onOpenProgrammeDrawer: () => void;
}

const ChapterRowItem = React.memo(function ChapterRowItem({
  row,
  workspace,
  trackId,
  expanded,
  levelPickerOpen,
  onToggleExpand,
  onToggleCompleted,
  onToggleNotion,
  onToggleLevelPicker,
  onSelectLevel,
  onOpenWorkspaceDrawer,
  onOpenProgrammeDrawer,
}: ChapterRowItemProps) {
  const isDone = Boolean(workspace.isCompleted);
  const checkedSet = useMemo(
    () => new Set(workspace.checkedNotions ?? []),
    [workspace.checkedNotions]
  );
  const checkedCount = row.bullets.reduce(
    (acc, b) => acc + (checkedSet.has(b.key) ? 1 : 0),
    0
  );
  const totalBullets = row.bullets.length;
  const masteryMeta = getMasteryMeta(workspace.masteryLevel);
  const pendingItems = useMemo(
    () => workspace.items.filter((i) => i.status !== "done").length,
    [workspace.items]
  );
  const hasNotes = Boolean((workspace.freeNotes || "").trim()) || workspace.items.length > 0;
  const isPartial = row.status === "partial";
  const isApprof = row.status === "approfondissement";

  return (
    <article
      className={`group relative px-4 sm:px-5 py-3.5 sm:py-4 transition-colors duration-150 ${
        isDone
          ? "bg-[#F4FAF6]/75 dark:bg-emerald-950/15"
          : "bg-white dark:bg-[#0D1322] hover:bg-[#FAFAFC] dark:hover:bg-[#11192D]"
      }`}
    >
      <div className="flex items-start justify-between gap-3.5">
        {/* Colonne gauche : Numéro, titre, étiquette de domaine, sous-points & boutons discrets */}
        <div className="min-w-0 flex-1 space-y-2">
          {/* Ligne de titre façon programme officiel minimaliste */}
          <div className="flex items-start gap-2">
            <button
              type="button"
              onClick={onToggleExpand}
              className="text-left min-w-0 flex-1 cursor-pointer group/title focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-md"
              aria-expanded={expanded}
            >
              <span
                className={`text-[13.5px] sm:text-[14px] leading-snug tracking-[-0.01em] transition-colors ${
                  isDone
                    ? "font-semibold text-slate-600 dark:text-slate-300"
                    : "font-semibold text-[#1D1D1F] dark:text-slate-100 group-hover/title:text-[#0066CC] dark:group-hover/title:text-sky-400"
                }`}
              >
                <span className="font-mono text-[12px] font-bold text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                  {row.code}
                </span>
                <span className={isDone ? "line-through decoration-emerald-600/45" : ""}>
                  {row.title}
                </span>
              </span>{" "}
              <span className={`inline text-[12px] font-medium ${row.domain.textClass}`}>
                ({row.domain.label})
              </span>
              {isPartial && (
                <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-50 dark:bg-sky-950/50 text-[#1D4E73] dark:text-sky-300 border border-sky-200/70 dark:border-sky-500/30 align-middle">
                  Partiel
                </span>
              )}
              {isApprof && (
                <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#F8F3E6] dark:bg-amber-950/45 text-[#7D601E] dark:text-amber-300 border border-[#C6A15B]/35 dark:border-amber-500/30 align-middle">
                  Approf.
                </span>
              )}
            </button>
          </div>

          {/* Liste des sous-notions (comme les puces 1.3.1, 1.3.2 du modèle Maths MPSI/MP) */}
          {expanded && totalBullets > 0 && (
            <ul className="mt-2 pl-5 space-y-1.5 border-l border-slate-200/80 dark:border-slate-700/70 ml-1.5">
              {row.bullets.map((b) => {
                const isNotionChecked = checkedSet.has(b.key);
                return (
                  <li key={b.key} className="flex items-start gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isNotionChecked}
                      aria-label={`Cocher la notion : ${b.label}`}
                      onClick={() => onToggleNotion(b.key)}
                      className={`mt-0.5 w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 cursor-pointer ps-check-tile ${
                        isNotionChecked
                          ? "bg-[#0071E3] border-[#0071E3] text-white dark:bg-sky-500 dark:border-sky-500 dark:text-slate-950"
                          : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 hover:border-[#0071E3] dark:hover:border-sky-400"
                      }`}
                    >
                      {isNotionChecked && <Check className="w-2.5 h-2.5 stroke-[3.5]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleNotion(b.key)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span
                        className={`block text-[12px] leading-relaxed transition-colors ${
                          isNotionChecked
                            ? "text-slate-400 dark:text-slate-500 line-through"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {b.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Barre d'actions sobre & minimaliste sous le titre */}
          <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
            {/* Pastille de niveau (clic -> sélecteur rapide 1..5) */}
            <button
              type="button"
              onClick={onToggleLevelPicker}
              aria-expanded={levelPickerOpen}
              className={`inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer hover:shadow-2xs ${masteryMeta.badgeClass}`}
              title="Définir mon niveau dans ce chapitre"
            >
              <MasteryNeedleMini level={workspace.masteryLevel} className="w-5 h-[13px]" />
              <span>
                {workspace.masteryLevel === 0 ? "Niveau" : masteryMeta.shortLabel}
              </span>
              {workspace.masteryLevel > 0 && (
                <span className="font-mono text-[10px] opacity-75">
                  {workspace.masteryLevel}/5
                </span>
              )}
            </button>

            {/* Compteur de sous-notions / Déplier */}
            {totalBullets > 0 && (
              <button
                type="button"
                onClick={onToggleExpand}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer tabular-nums"
              >
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                />
                <span>
                  {checkedCount > 0 ? `${checkedCount}/${totalBullets}` : `${totalBullets} pts`}
                </span>
              </button>
            )}

            {/* Lien discret vers le cours & TDs */}
            <Link
              href={`/eddams?rubrique=cours&filiere=${encodeURIComponent(trackId)}&niveau=${row.niveau}&chapitre=${encodeURIComponent(row.id)}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#0066CC] dark:hover:text-sky-300 hover:bg-[#0071E3]/8 dark:hover:bg-sky-500/15 transition-colors"
              title="Ouvrir le polycopié, les TDs et vidéos de ce chapitre"
            >
              <BookOpen className="w-3 h-3" />
              <span className="hidden sm:inline">Cours</span>
            </Link>

            {/* Carnet personnel & aiguille détaillée */}
            <button
              type="button"
              onClick={onOpenWorkspaceDrawer}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                hasNotes
                  ? "text-[#5B21B6] dark:text-purple-300 bg-purple-50/80 dark:bg-purple-950/45 hover:bg-purple-100 dark:hover:bg-purple-900/50"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
              title="Ouvrir mon carnet de travail et mon aiguille de maîtrise"
            >
              <NotebookPen className="w-3 h-3" />
              <span className="hidden sm:inline">Carnet</span>
              {pendingItems > 0 && (
                <span className="font-mono text-[10px] font-bold px-1 rounded-full bg-purple-200/70 dark:bg-purple-500/30 tabular-nums">
                  {pendingItems}
                </span>
              )}
            </button>

            {/* Référentiel officiel */}
            {row.programme && (
              <button
                type="button"
                onClick={onOpenProgrammeDrawer}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#0F766E] dark:hover:text-teal-300 hover:bg-teal-50/80 dark:hover:bg-teal-950/45 transition-colors cursor-pointer"
                title="Consulter le programme officiel détaillé"
              >
                <BookOpenCheck className="w-3 h-3" />
                <span className="hidden md:inline">Officiel</span>
              </button>
            )}

            {row.volumeHoraire && (
              <span className="hidden sm:inline text-[10.5px] text-slate-400 dark:text-slate-500 tabular-nums ml-0.5">
                {row.volumeHoraire}
              </span>
            )}
          </div>

          {/* Sélecteur rapide de niveau en 1 clic (ouvert à la demande) */}
          {levelPickerOpen && (
            <div
              role="group"
              aria-label={`Choisir votre niveau pour ${row.title}`}
              className="mt-2 p-2 rounded-2xl bg-[#F5F5F7] dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center gap-1.5"
            >
              {MASTERY_LEVELS.map((m) => {
                const active = workspace.masteryLevel === m.level;
                return (
                  <button
                    key={m.level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectLevel(m.level)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                      active
                        ? "text-white border-transparent shadow-2xs"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-slate-300"
                    }`}
                    style={active ? { backgroundColor: m.color } : undefined}
                  >
                    {m.shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onOpenWorkspaceDrawer}
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#5B21B6] dark:text-purple-300 hover:bg-purple-100/70 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
              >
                <span>Détails</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Colonne droite : Grande case à cocher minimaliste (signature visuelle du modèle MPSI/MP) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={
            isDone
              ? `Marquer "${row.title}" comme non terminé`
              : `Cocher "${row.title}" comme terminé`
          }
          onClick={onToggleCompleted}
          className={`ps-check-tile mt-0.5 w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] border-2 flex items-center justify-center shrink-0 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0D1322] ${
            isDone
              ? "bg-[#16A34A] border-[#16A34A] text-white shadow-[0_3px_10px_rgba(22,163,74,0.28)] dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950"
              : "bg-[#EEF4FC]/70 dark:bg-slate-800/70 border-[#93B4E8]/80 dark:border-slate-600 hover:border-[#0071E3] hover:bg-[#E3EEFB] dark:hover:border-sky-400 dark:hover:bg-slate-800"
          }`}
        >
          {isDone && <Check className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[3]" />}
        </button>
      </div>
    </article>
  );
});

export function StudentDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlFiliere = searchParams.get("filiere");

  const { currentUser, isAuthReady } = useAuth();
  const { setTrackId } = useCourses();

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const activeUser = isMounted ? currentUser : null;

  // Thème clair par défaut (identique à /eddams)
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("eddams_theme");
      if (saved === "dark" || saved === "light") {
        const t = setTimeout(() => setTheme(saved), 0);
        return () => clearTimeout(t);
      }
    } catch {
      // Ignore
    }
  }, []);
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }, [theme]);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("eddams_theme", next);
    } catch {
      // Ignore
    }
  };

  // Branche choisie par l'étudiant (null tant qu'il n'a pas répondu à « Quelle est votre branche ? »)
  const [chosenTrack, setChosenTrack] = useState<TrackId | null>(null);
  const [branchChecked, setBranchChecked] = useState(false);
  const [showBranchPicker, setShowBranchPicker] = useState(false);

  const selectedTrack: TrackId = chosenTrack ?? "PC";

  useEffect(() => {
    if (!isMounted || !isAuthReady) return;
    const fromUrl = normalizeTrack(urlFiliere);
    const saved = readSavedBranchChoice(activeUser?.email);
    const resolved = fromUrl ?? saved ?? null;

    const t = setTimeout(() => {
      if (resolved) {
        setChosenTrack(resolved);
        setTrackId(resolved);
        if (fromUrl) {
          saveBranchChoice(fromUrl, activeUser?.email);
        }
      } else {
        setChosenTrack(null);
      }
      setBranchChecked(true);
    }, 0);
    return () => clearTimeout(t);
  }, [isMounted, isAuthReady, urlFiliere, activeUser?.email, setTrackId]);

  const handleChangeTrack = (next: TrackId) => {
    setChosenTrack(next);
    setShowBranchPicker(false);
    setTrackId(next);
    setOpenLevelPickerId(null);
    setExpandedIds(new Set());
    setViewMode("both");
    setStatusFilter("all");
    setSearchQuery("");
    saveBranchChoice(next, activeUser?.email);
    const params = new URLSearchParams(searchParams.toString());
    params.set("filiere", next);
    router.replace(`/dashboard?${params.toString()}`, { scroll: false });
  };

  // Chargement dynamique des modules et programmes officiels de la seule branche active
  const [modules, setModules] = useState<ModuleCoursBlock[]>([]);
  const [programmes, setProgrammes] = useState<TrackProgrammeMap | null>(null);
  const [isLoadingCurriculum, setIsLoadingCurriculum] = useState(true);

  useEffect(() => {
    if (!chosenTrack) return;
    let cancelled = false;
    const cachedMods = getLoadedStaticModules(chosenTrack);
    const cachedProgs = getLoadedTrackProgrammes(chosenTrack);

    if (cachedMods.length > 0 && cachedProgs !== null) {
      const syncTimer = setTimeout(() => {
        if (cancelled) return;
        setModules(cachedMods);
        setProgrammes(cachedProgs);
        setIsLoadingCurriculum(false);
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(syncTimer);
      };
    }

    const loadTimer = setTimeout(() => {
      if (!cancelled) setIsLoadingCurriculum(true);
    }, 0);

    Promise.all([
      loadStaticTrackModules(chosenTrack).catch(() => []),
      loadTrackProgrammes(chosenTrack).catch(() => null),
    ]).then(([mods, progs]) => {
      clearTimeout(loadTimer);
      if (cancelled) return;
      setModules(mods);
      setProgrammes(progs);
      setIsLoadingCurriculum(false);
    });

    return () => {
      cancelled = true;
      clearTimeout(loadTimer);
    };
  }, [chosenTrack]);

  // Synchronisation Cloud Supabase (uniquement une fois la branche choisie) + repli invité localStorage
  const cloud = useStudentWorkspace(selectedTrack, chosenTrack ? (activeUser?.email ?? null) : null);
  const [guestMap, setGuestMap] = useState<Record<string, StudentChapterWorkspace>>({});

  useEffect(() => {
    if (!isMounted || activeUser?.email) return;
    const loaded = readGuestWorkspaces(selectedTrack);
    const t = setTimeout(() => setGuestMap(loaded), 0);
    return () => clearTimeout(t);
  }, [isMounted, activeUser?.email, selectedTrack]);

  const activeWorkspaces = activeUser?.email ? cloud.workspaces : guestMap;

  const getWorkspace = useCallback(
    (chapterId: string): StudentChapterWorkspace => {
      return activeWorkspaces[chapterId] ?? createEmptyChapterWorkspace(selectedTrack, chapterId);
    },
    [activeWorkspaces, selectedTrack]
  );

  const updateWorkspace = useCallback(
    (
      chapterId: string,
      updater: (cur: StudentChapterWorkspace) => StudentChapterWorkspace,
      options?: { debounceMs?: number }
    ) => {
      if (activeUser?.email) {
        cloud.updateChapterWorkspace(chapterId, updater, options);
        return;
      }
      setGuestMap((prev) => {
        const base = prev[chapterId] ?? createEmptyChapterWorkspace(selectedTrack, chapterId);
        const updated: StudentChapterWorkspace = {
          ...updater(base),
          trackId: selectedTrack,
          chapterId,
          updatedAt: new Date().toISOString(),
        };
        const next = { ...prev, [chapterId]: updated };
        writeGuestWorkspaces(selectedTrack, next);
        return next;
      });
    },
    [activeUser?.email, cloud, selectedTrack]
  );

  const toggleCompleted = useCallback(
    (chapterId: string) => {
      const nowIso = new Date().toISOString();
      updateWorkspace(chapterId, (cur) => {
        const nextDone = !cur.isCompleted;
        return {
          ...cur,
          isCompleted: nextDone,
          completedAt: nextDone ? nowIso : null,
        };
      });
    },
    [updateWorkspace]
  );

  const toggleNotion = useCallback(
    (chapterId: string, notionKey: string) => {
      updateWorkspace(chapterId, (cur) => {
        const set = new Set(cur.checkedNotions ?? []);
        if (set.has(notionKey)) set.delete(notionKey);
        else set.add(notionKey);
        return { ...cur, checkedNotions: [...set] };
      });
    },
    [updateWorkspace]
  );

  const resetNotions = useCallback(
    (chapterId: string) => {
      updateWorkspace(chapterId, (cur) => ({ ...cur, checkedNotions: [] }));
    },
    [updateWorkspace]
  );

  const setMastery = useCallback(
    (chapterId: string, level: MasteryLevel) => {
      updateWorkspace(chapterId, (cur) => ({ ...cur, masteryLevel: level }));
    },
    [updateWorkspace]
  );

  const handleMarkReminderDone = useCallback(
    (chapterId: string, itemId: string) => {
      const nowIso = new Date().toISOString();
      updateWorkspace(chapterId, (cur) => ({
        ...cur,
        items: cur.items.map((it) =>
          it.id === itemId ? { ...it, status: "done", updatedAt: nowIso } : it
        ),
      }));
    },
    [updateWorkspace]
  );

  // Construction des lignes numérotées Sup & Spé (strictement au programme de la branche)
  const { supRows, speRows, allRows, excludedHorsProgramme } = useMemo(
    () => buildDashboardRows(modules, programmes),
    [modules, programmes]
  );
  const headers = useMemo(() => getTrackColumnHeaders(selectedTrack), [selectedTrack]);
  const activeBranchMeta = useMemo(
    () => BRANCH_SELECTOR_OPTIONS.find((b) => b.id === selectedTrack) ?? BRANCH_SELECTOR_OPTIONS[0],
    [selectedTrack]
  );

  // États UI minimalistes
  const [viewMode, setViewMode] = useState<ViewMode>("both");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [openLevelPickerId, setOpenLevelPickerId] = useState<string | null>(null);

  // Tiroirs existants réutilisés pour 100 % de cohérence
  const [workspaceDrawerRow, setWorkspaceDrawerRow] = useState<DashboardChapterRow | null>(null);
  const [programmeDrawerRow, setProgrammeDrawerRow] = useState<DashboardChapterRow | null>(null);
  const [pdfModal, setPdfModal] = useState<{
    isOpen: boolean;
    url: string | null;
    title: string;
    initialPage?: number;
  }>({ isOpen: false, url: null, title: "" });

  // Si la filière n'a pas de chapitres Sup (ex. PSI), basculer automatiquement sur la vue Spé
  const effectiveViewMode: ViewMode =
    supRows.length === 0 && viewMode === "both"
      ? "spe"
      : supRows.length === 0 && viewMode === "sup"
      ? "spe"
      : viewMode;

  // Filtrage
  const matchesFilters = useCallback(
    (row: DashboardChapterRow): boolean => {
      const ws = getWorkspace(row.id);
      if (statusFilter === "done" && !ws.isCompleted) return false;
      if (statusFilter === "todo" && ws.isCompleted) return false;
      if (statusFilter === "weak" && !(ws.masteryLevel >= 1 && ws.masteryLevel <= 2)) return false;
      if (statusFilter === "strong" && ws.masteryLevel < 4) return false;

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = [
          row.code,
          row.title,
          row.moduleTitle,
          row.domain.label,
          ...row.bullets.map((b) => b.label),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    },
    [getWorkspace, statusFilter, searchQuery]
  );

  const visibleSupRows = useMemo(() => supRows.filter(matchesFilters), [supRows, matchesFilters]);
  const visibleSpeRows = useMemo(() => speRows.filter(matchesFilters), [speRows, matchesFilters]);

  // Statistiques globales & analyse par domaine
  const stats = useMemo(() => {
    const computeGroup = (rows: DashboardChapterRow[]) => {
      let done = 0;
      let rated = 0;
      let levelSum = 0;
      let weak = 0;
      let medium = 0;
      let strong = 0;
      let pendingTasks = 0;
      let checkedNotionsTotal = 0;
      let notionsTotal = 0;

      for (const r of rows) {
        const ws = getWorkspace(r.id);
        if (ws.isCompleted) done += 1;
        if (ws.masteryLevel > 0) {
          rated += 1;
          levelSum += ws.masteryLevel;
          if (ws.masteryLevel <= 2) weak += 1;
          else if (ws.masteryLevel === 3) medium += 1;
          else strong += 1;
        }
        pendingTasks += ws.items.filter((i) => i.status !== "done").length;

        notionsTotal += r.bullets.length;
        const cSet = new Set(ws.checkedNotions ?? []);
        checkedNotionsTotal += r.bullets.reduce((acc, b) => acc + (cSet.has(b.key) ? 1 : 0), 0);
      }

      const pct = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;
      const avg = rated > 0 ? levelSum / rated : 0;
      const notionPct = notionsTotal > 0 ? Math.round((checkedNotionsTotal / notionsTotal) * 100) : 0;
      return {
        total: rows.length,
        done,
        pct,
        rated,
        avg,
        weak,
        medium,
        strong,
        pendingTasks,
        checkedNotionsTotal,
        notionsTotal,
        notionPct,
      };
    };

    const all = computeGroup(allRows);
    const sup = computeGroup(supRows);
    const spe = computeGroup(speRows);

    // Distribution par palier (0..5)
    const dist = [0, 0, 0, 0, 0, 0];
    for (const r of allRows) {
      const lvl = getWorkspace(r.id).masteryLevel;
      dist[lvl] = (dist[lvl] || 0) + 1;
    }

    // Analyse par domaine (Physique / Chimie)
    const domainMap = new Map<
      string,
      {
        key: string;
        label: string;
        accentHex: string;
        total: number;
        done: number;
        rated: number;
        levelSum: number;
      }
    >();
    for (const r of allRows) {
      const existing = domainMap.get(r.domain.key) ?? {
        key: r.domain.key,
        label: r.domain.label,
        accentHex: r.domain.accentHex,
        total: 0,
        done: 0,
        rated: 0,
        levelSum: 0,
      };
      const ws = getWorkspace(r.id);
      existing.total += 1;
      if (ws.isCompleted) existing.done += 1;
      if (ws.masteryLevel > 0) {
        existing.rated += 1;
        existing.levelSum += ws.masteryLevel;
      }
      domainMap.set(r.domain.key, existing);
    }

    const byDomain = [...domainMap.values()]
      .map((d) => ({
        ...d,
        pct: d.total > 0 ? Math.round((d.done / d.total) * 100) : 0,
        avg: d.rated > 0 ? d.levelSum / d.rated : 0,
      }))
      .sort((a, b) => a.pct - b.pct || b.total - a.total);

    // Recommandations prioritaires (faible niveau d'abord, puis exercices en attente, puis non cochés)
    const priorities = [...allRows]
      .filter((r) => r.status !== "hors_programme")
      .map((r) => {
        const ws = getWorkspace(r.id);
        const pending = ws.items.filter((i) => i.status !== "done").length;
        let score = 0;
        let reason = "";
        if (ws.masteryLevel >= 1 && ws.masteryLevel <= 2) {
          score = 100 - ws.masteryLevel * 10 + pending * 5;
          reason = `Niveau ${getMasteryMeta(ws.masteryLevel).shortLabel.toLowerCase()}`;
        } else if (pending > 0) {
          score = 60 + pending * 5;
          reason = `${pending} exercice${pending > 1 ? "s" : ""} à traiter`;
        } else if (!ws.isCompleted) {
          score = r.niveau === "spe" ? 30 : 20;
          reason = r.niveau === "spe" ? "À valider (Spé)" : "À valider (Sup)";
        }
        return { row: r, ws, score, reason };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return { all, sup, spe, dist, byDomain, priorities };
  }, [allRows, supRows, speRows, getWorkspace]);

  const levelSummary = useMemo(
    () => computeLevelSummary(stats.all.avg, stats.all.rated),
    [stats.all.avg, stats.all.rated]
  );

  // Rappels du carnet : tous les exercices / points / objectifs non encore traités
  const reminderEntries = useMemo<DashboardReminderEntry[]>(() => {
    const priorityRank = { haute: 0, normale: 1, basse: 2 } as const;
    const collected: DashboardReminderEntry[] = [];
    for (const row of allRows) {
      const ws = getWorkspace(row.id);
      for (const item of ws.items) {
        if (item.status !== "done") {
          collected.push({ item, row });
        }
      }
    }
    collected.sort((a, b) => {
      const pr = priorityRank[a.item.priority] - priorityRank[b.item.priority];
      if (pr !== 0) return pr;
      return (b.item.updatedAt || "").localeCompare(a.item.updatedAt || "");
    });
    return collected;
  }, [allRows, getWorkspace]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const firstName = activeUser?.fullName?.trim().split(/\s+/)[0] || "";

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  // ── 0. ÉCRAN D'ATTENTE DISCRET AVANT RÉSOLUTION DE LA BRANCHE ──
  if (!branchChecked) {
    return (
      <div
        className={`min-h-screen transition-colors duration-300 flex flex-col ${
          theme === "dark"
            ? "dark bg-[#070B14] text-slate-100"
            : "bg-[#F5F5F7] text-[#1D1D1F]"
        }`}
      >
        <EddamsNavbar
          activeTab="student-dashboard"
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#0071E3] dark:text-sky-400" />
        </div>
      </div>
    );
  }

  // ── 0 bis. QUESTION DÈS LE DÉPART : « QUELLE EST VOTRE BRANCHE ? » ──
  if (!chosenTrack || showBranchPicker) {
    return (
      <div
        className={`min-h-screen transition-colors duration-300 flex flex-col ${
          theme === "dark"
            ? "dark bg-[#070B14] text-slate-100"
            : "bg-[#F5F5F7] text-[#1D1D1F]"
        }`}
      >
        <EddamsNavbar
          activeTab="student-dashboard"
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <BranchSelectorScreen
          studentFirstName={firstName}
          currentBranch={chosenTrack}
          onSelectBranch={handleChangeTrack}
          onCancel={chosenTrack ? () => setShowBranchPicker(false) : undefined}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 flex flex-col ${
        theme === "dark"
          ? "dark bg-[#070B14] text-slate-100"
          : "bg-[#F5F5F7] text-[#1D1D1F]"
      }`}
    >
      <EddamsNavbar
        activeTab="student-dashboard"
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
        {/* ── 1. EN-TÊTE MINIMALISTE FAÇON APPLE ── */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <p className="text-[12px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                {firstName ? `Bonjour, ${firstName}` : "Tableau de bord étudiant"}
              </p>

              {/* Lien discret pour invité uniquement (aucun bruit technique de synchro) */}
              {!activeUser?.email && (
                <Link
                  href="/connexion"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:border-[#0071E3] hover:text-[#0066CC] dark:hover:text-sky-300 transition-colors"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Se connecter</span>
                </Link>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-[-0.025em] text-[#1D1D1F] dark:text-white leading-tight">
              {headers.pageTitle}
            </h1>
          </div>

          {/* Badge de branche active + action Changer de branche + Analyser */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] font-bold border border-black/[0.06] dark:border-white/[0.1] bg-white dark:bg-[#0D1322] text-[#1D1D1F] dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeBranchMeta.accentHex }}
                aria-hidden="true"
              />
              <span>{activeBranchMeta.title}</span>
            </span>

            <button
              type="button"
              onClick={() => setShowBranchPicker(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold bg-white dark:bg-[#0D1322] text-slate-600 dark:text-slate-300 border border-black/[0.08] dark:border-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white hover:border-black/[0.18] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Changer de branche</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAnalytics((v) => !v)}
              aria-expanded={showAnalytics}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold border transition-all cursor-pointer ${
                showAnalytics
                  ? "bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F] border-transparent shadow-xs"
                  : "bg-white dark:bg-[#0D1322] text-[#1D1D1F] dark:text-slate-200 border-black/[0.08] dark:border-white/[0.1] hover:border-black/[0.16] dark:hover:border-white/[0.2]"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analyser</span>
            </button>
          </div>
        </header>

        {/* Bandeau doux non-bloquant pour les invités */}
        {isMounted && !activeUser && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-white/85 dark:bg-[#0D1322]/90 border border-black/[0.06] dark:border-white/[0.08] text-[12.5px] text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0071E3] dark:text-sky-400 shrink-0" />
              <span>
                Mode aperçu — connectez-vous pour retrouver votre progression sur tous vos appareils.
              </span>
            </div>
            <Link
              href="/connexion"
              className="shrink-0 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-[#0071E3] hover:bg-[#0066CC] text-white text-[12px] font-semibold transition-colors"
            >
              Connexion
            </Link>
          </div>
        )}

        {/* ── 2. INDICATEURS CLÉS (4 CARTES AÉRÉES FAÇON APPLE) ── */}
        <section
          aria-label="Synthèse de mon avancement"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
        >
          {/* Carte 1 : Progression globale (Progress Ring natif) */}
          <div className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex items-center gap-4">
            <StudentProgressRing
              percent={stats.all.pct}
              label="Progression globale du programme"
              size={72}
              thickness={7}
              centerLabel={`${stats.all.pct}%`}
            />
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Progression globale
              </p>
              <p className="font-display text-xl font-bold text-[#1D1D1F] dark:text-white tabular-nums tracking-tight mt-0.5">
                {stats.all.done}
                <span className="text-slate-400 dark:text-slate-500 font-semibold text-base">
                  {" / "}
                  {stats.all.total}
                </span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {stats.all.checkedNotionsTotal}/{stats.all.notionsTotal} notions cochées
              </p>
            </div>
          </div>

          {/* Carte 2 : 1ère année · Sup */}
          <div className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  {headers.supSubtitle}
                </p>
                <p className="font-display text-2xl font-bold text-[#1D1D1F] dark:text-white tabular-nums tracking-tight mt-0.5">
                  {stats.sup.total > 0 ? `${stats.sup.pct}%` : "—"}
                </p>
              </div>
              <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums bg-[#F5F5F7] dark:bg-slate-800 px-2.5 py-1 rounded-full">
                {stats.sup.total > 0 ? `${stats.sup.done}/${stats.sup.total}` : "Acquis"}
              </span>
            </div>
            <div className="space-y-1.5">
              <progress
                className="ps-linear-progress"
                value={stats.sup.pct}
                max={100}
                aria-label="Avancement programme Sup"
                style={{ "--progress-bar-fill": "#0071E3" } as React.CSSProperties}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {stats.sup.total > 0
                  ? `${stats.sup.rated} évalué${stats.sup.rated > 1 ? "s" : ""} · ${stats.sup.strong} maîtrisé${stats.sup.strong > 1 ? "s" : ""}`
                  : "Socle de 1ère année"}
              </p>
            </div>
          </div>

          {/* Carte 3 : 2ème année · Spé */}
          <div className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  {headers.speSubtitle}
                </p>
                <p className="font-display text-2xl font-bold text-[#1D1D1F] dark:text-white tabular-nums tracking-tight mt-0.5">
                  {stats.spe.pct}%
                </p>
              </div>
              <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums bg-[#F5F5F7] dark:bg-slate-800 px-2.5 py-1 rounded-full">
                {stats.spe.done}/{stats.spe.total}
              </span>
            </div>
            <div className="space-y-1.5">
              <progress
                className="ps-linear-progress"
                value={stats.spe.pct}
                max={100}
                aria-label="Avancement programme Spé"
                style={{ "--progress-bar-fill": "#5B21B6" } as React.CSSProperties}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {stats.spe.rated} évalué{stats.spe.rated > 1 ? "s" : ""} · {stats.spe.strong} maîtrisé{stats.spe.strong > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Carte 4 : Niveau estimé global */}
          <div className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  Niveau moyen estimé
                </p>
                <p
                  className={`font-display text-2xl font-bold tracking-tight mt-0.5 ${levelSummary.colorClass}`}
                >
                  {levelSummary.label}
                </p>
              </div>
              <MasteryNeedleMini
                level={stats.all.rated === 0 ? 0 : (Math.round(stats.all.avg) as MasteryLevel)}
                className="w-11 h-7 mt-1"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                {stats.all.rated > 0
                  ? `${stats.all.avg.toFixed(1)}/5 (${stats.all.rated} chap.)`
                  : "Cliquez sur « Niveau »"}
              </span>
              {stats.all.weak > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("weak")}
                  className="font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  {stats.all.weak} à revoir
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── 2 bis. RAPPELS ÉLÉGANTS DU CARNET (visible uniquement si exercices en attente) ── */}
        <StudentRemindersStrip
          entries={reminderEntries}
          onMarkDone={handleMarkReminderDone}
          onOpenChapterCarnet={(row) => setWorkspaceDrawerRow(row)}
        />

        {/* ── 3. PANNEAU D'ANALYSE À LA DEMANDE (AFFICHAGE PROGRESSIF) ── */}
        {showAnalytics && (
          <section
            aria-label="Analyse détaillée de mon avancement"
            className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fadeIn"
          >
            {/* Col 1 & 2 : Avancement par domaine */}
            <div className="lg:col-span-2 rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[15px] font-bold text-[#1D1D1F] dark:text-white">
                  Avancement par domaine
                </h2>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {stats.byDomain.length} domaines
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                {stats.byDomain.map((d) => {
                  const lvl = computeLevelSummary(d.avg, d.rated);
                  return (
                    <div key={d.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="font-semibold text-[#1D1D1F] dark:text-slate-200 truncate">
                          {d.label}
                        </span>
                        <span className="flex items-center gap-2 shrink-0 tabular-nums">
                          {d.rated > 0 && (
                            <span className={`text-[10.5px] font-semibold ${lvl.colorClass}`}>
                              {lvl.label}
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {d.done}/{d.total}
                          </span>
                        </span>
                      </div>
                      <progress
                        className="ps-linear-progress"
                        value={d.pct}
                        max={100}
                        aria-label={`Avancement ${d.label}`}
                        style={{ "--progress-bar-fill": d.accentHex } as React.CSSProperties}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Répartition visuelle des niveaux */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    Répartition de mes niveaux
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 tabular-nums">
                    {stats.all.total} chapitres
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                  {[1, 2, 3, 4, 5, 0].map((lvl) => {
                    const count = stats.dist[lvl] || 0;
                    if (count === 0 || stats.all.total === 0) return null;
                    const width = (count / stats.all.total) * 100;
                    const meta = getMasteryMeta(lvl);
                    return (
                      <div
                        key={lvl}
                        style={{
                          width: `${width}%`,
                          backgroundColor: lvl === 0 ? "rgba(148,163,184,0.3)" : meta.color,
                        }}
                        title={`${meta.label} : ${count} chapitre${count > 1 ? "s" : ""}`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {[1, 2, 3, 4, 5, 0].map((lvl) => {
                    const count = stats.dist[lvl] || 0;
                    const meta = getMasteryMeta(lvl);
                    return (
                      <span key={lvl} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: lvl === 0 ? "rgba(148,163,184,0.45)" : meta.color,
                          }}
                        />
                        <span>
                          {meta.shortLabel}: <strong className="text-slate-700 dark:text-slate-200">{count}</strong>
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Col 3 : Prochains chapitres prioritaires */}
            <div className="rounded-[20px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[15px] font-bold text-[#1D1D1F] dark:text-white">
                  Priorités conseillées
                </h2>
                <AlertCircle className="w-4 h-4 text-slate-400" />
              </div>

              {stats.priorities.length === 0 ? (
                <div className="py-8 text-center space-y-1.5">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    Programme intégralement validé !
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Entraînez-vous maintenant sur les annales de concours.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {stats.priorities.map(({ row, reason }) => (
                    <li key={row.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#1D1D1F] dark:text-slate-100 truncate">
                          <span className="font-mono text-[11px] text-slate-400 mr-1.5">
                            {row.code}
                          </span>
                          {row.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {reason} · {row.domain.label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWorkspaceDrawerRow(row)}
                        className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#0071E3] hover:text-white dark:hover:bg-sky-500 dark:hover:text-slate-950 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        Ouvrir
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* ── 4. BARRE DE CONTRÔLES MINIMALISTE ── */}
        <section
          aria-label="Filtres et affichage du programme"
          className="flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 flex-wrap">
            {/* Switch Vue Sup & Spé / Sup / Spé (uniquement si la branche couvre les 2 années) */}
            {supRows.length > 0 && speRows.length > 0 ? (
              <div
                role="group"
                aria-label="Disposition des colonnes"
                className="inline-flex items-center p-1 rounded-full bg-black/[0.045] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.08]"
              >
                {(
                  [
                    { id: "both", label: "Sup & Spé" },
                    { id: "sup", label: "Sup" },
                    { id: "spe", label: "Spé" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={effectiveViewMode === tab.id}
                    onClick={() => setViewMode(tab.id)}
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                      effectiveViewMode === tab.id
                        ? "bg-white dark:bg-[#1E293B] text-[#1D1D1F] dark:text-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                        : "text-slate-600 dark:text-slate-400 hover:text-[#1D1D1F] dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] text-slate-600 dark:text-slate-300">
                2ème année (Spé) · après MPSI ou PCSI
              </span>
            )}

            {/* Filtres de statut */}
            <div
              role="group"
              aria-label="Filtrer par statut"
              className="flex items-center gap-1.5 flex-wrap"
            >
              {(
                [
                  { id: "all", label: "Tous" },
                  { id: "todo", label: "À faire" },
                  { id: "done", label: `Cochés (${stats.all.done})` },
                  { id: "weak", label: `À revoir (${stats.all.weak})` },
                  { id: "strong", label: `Maîtrisés (${stats.all.strong})` },
                ] as const
              ).map((f) => {
                const active = statusFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? "bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F] border-transparent"
                        : "bg-white dark:bg-[#0D1322] text-slate-600 dark:text-slate-300 border-black/[0.07] dark:border-white/[0.09] hover:border-black/[0.18] dark:hover:border-white/[0.2]"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recherche */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un chapitre…"
                aria-label="Rechercher un chapitre ou une notion"
                className="w-full pl-8.5 pr-8 py-1.5 rounded-full bg-white dark:bg-[#0D1322] border border-black/[0.08] dark:border-white/[0.1] text-[12.5px] text-[#1D1D1F] dark:text-white placeholder:text-slate-400 focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── 5. TABLEAU MINIMALISTE DEUX COLONNES (SUP | SPÉ) ── */}
        {isLoadingCurriculum ? (
          <div className="rounded-[24px] bg-white dark:bg-[#0D1322] border border-black/[0.06] dark:border-white/[0.08] py-20 text-center space-y-3">
            <Loader2 className="w-6 h-6 mx-auto animate-spin text-[#0071E3] dark:text-sky-400" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Chargement du programme {selectedTrack}…
            </p>
          </div>
        ) : (
          <section
            aria-label={headers.pageTitle}
            className="rounded-[24px] bg-white dark:bg-[#0D1322] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden"
          >
            <div
              className={`grid grid-cols-1 ${
                effectiveViewMode === "both" ? "lg:grid-cols-2 lg:divide-x divide-slate-200/80 dark:divide-slate-800" : ""
              }`}
            >
              {/* COLONNE GAUCHE : SUP (1ère année) */}
              {(effectiveViewMode === "both" || effectiveViewMode === "sup") && (
                <div className="flex flex-col min-w-0">
                  {/* En-tête de colonne minimaliste */}
                  <div className="px-5 py-3.5 bg-[#FAFAFC] dark:bg-[#10182A] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.06em] text-[#1D1D1F] dark:text-white truncate">
                        {headers.supTitle}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {stats.sup.done} / {stats.sup.total} validés · {stats.sup.pct}%
                      </p>
                    </div>
                    <div className="w-24 shrink-0">
                      <progress
                        className="ps-linear-progress"
                        value={stats.sup.pct}
                        max={100}
                        aria-label={`Progression ${headers.supTitle}`}
                        style={{ "--progress-bar-fill": "#0071E3" } as React.CSSProperties}
                      />
                    </div>
                  </div>

                  {supRows.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Programme spécifique de 2ème année
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        Pour réviser les chapitres de 1ère année (Sup), consultez le programme PC / PCSI ou MP / MPSI.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleChangeTrack("PC")}
                        className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#0071E3] hover:text-white text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        Voir PCSI / PC
                      </button>
                    </div>
                  ) : visibleSupRows.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Aucun chapitre Sup ne correspond à vos filtres.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-semibold text-[#0066CC] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Réinitialiser</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                      {visibleSupRows.map((row) => (
                        <ChapterRowItem
                          key={row.id}
                          row={row}
                          workspace={getWorkspace(row.id)}
                          trackId={selectedTrack}
                          expanded={expandedIds.has(row.id)}
                          levelPickerOpen={openLevelPickerId === row.id}
                          onToggleExpand={() => toggleExpand(row.id)}
                          onToggleCompleted={() => toggleCompleted(row.id)}
                          onToggleNotion={(key) => toggleNotion(row.id, key)}
                          onToggleLevelPicker={() =>
                            setOpenLevelPickerId((cur) => (cur === row.id ? null : row.id))
                          }
                          onSelectLevel={(lvl) => {
                            setMastery(row.id, lvl);
                            setOpenLevelPickerId(null);
                          }}
                          onOpenWorkspaceDrawer={() => setWorkspaceDrawerRow(row)}
                          onOpenProgrammeDrawer={() => setProgrammeDrawerRow(row)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* COLONNE DROITE : SPÉ (2ème année) */}
              {(effectiveViewMode === "both" || effectiveViewMode === "spe") && (
                <div className="flex flex-col min-w-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
                  <div className="px-5 py-3.5 bg-[#FAFAFC] dark:bg-[#10182A] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.06em] text-[#1D1D1F] dark:text-white truncate">
                        {headers.speTitle}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {stats.spe.done} / {stats.spe.total} validés · {stats.spe.pct}%
                      </p>
                    </div>
                    <div className="w-24 shrink-0">
                      <progress
                        className="ps-linear-progress"
                        value={stats.spe.pct}
                        max={100}
                        aria-label={`Progression ${headers.speTitle}`}
                        style={{ "--progress-bar-fill": "#5B21B6" } as React.CSSProperties}
                      />
                    </div>
                  </div>

                  {visibleSpeRows.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Aucun chapitre Spé ne correspond à vos filtres.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-semibold text-[#0066CC] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Réinitialiser</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                      {visibleSpeRows.map((row) => (
                        <ChapterRowItem
                          key={row.id}
                          row={row}
                          workspace={getWorkspace(row.id)}
                          trackId={selectedTrack}
                          expanded={expandedIds.has(row.id)}
                          levelPickerOpen={openLevelPickerId === row.id}
                          onToggleExpand={() => toggleExpand(row.id)}
                          onToggleCompleted={() => toggleCompleted(row.id)}
                          onToggleNotion={(key) => toggleNotion(row.id, key)}
                          onToggleLevelPicker={() =>
                            setOpenLevelPickerId((cur) => (cur === row.id ? null : row.id))
                          }
                          onSelectLevel={(lvl) => {
                            setMastery(row.id, lvl);
                            setOpenLevelPickerId(null);
                          }}
                          onOpenWorkspaceDrawer={() => setWorkspaceDrawerRow(row)}
                          onOpenProgrammeDrawer={() => setProgrammeDrawerRow(row)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Note transparente & repliée : chapitres d'autres branches exclus automatiquement */}
        {!isLoadingCurriculum && excludedHorsProgramme.length > 0 && (
          <details className="ps-dash-details rounded-2xl bg-white/75 dark:bg-[#0D1322]/75 border border-black/[0.05] dark:border-white/[0.08] px-4 py-3 text-[12px] text-slate-500 dark:text-slate-400">
            <summary className="ps-dash-summary flex items-center justify-between gap-2 cursor-pointer select-none font-medium text-slate-600 dark:text-slate-300">
              <span>
                {excludedHorsProgramme.length} chapitre{excludedHorsProgramme.length > 1 ? "s" : ""} hors programme en {activeBranchMeta.title} exclu{excludedHorsProgramme.length > 1 ? "s" : ""} de votre suivi
              </span>
              <ChevronDown className="ps-dash-chevron w-3.5 h-3.5 transition-transform duration-200 shrink-0" />
            </summary>
            <ul className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1">
              {excludedHorsProgramme.map((ch) => (
                <li key={ch.id} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span>
                    <strong className="text-slate-700 dark:text-slate-200 font-medium">{ch.title}</strong>{" "}
                    <span className="text-slate-400">({ch.domain.label})</span>
                  </span>
                  <span className="text-[10.5px] font-medium text-slate-400 shrink-0">
                    Non exigible en {selectedTrack}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </main>

      {/* Tiroir Carnet personnel & aiguille de maîtrise (réutilisé) */}
      <StudentChapterWorkspaceDrawer
        isOpen={Boolean(workspaceDrawerRow)}
        onClose={() => setWorkspaceDrawerRow(null)}
        trackId={selectedTrack}
        chapterId={workspaceDrawerRow?.id || ""}
        chapterTitle={workspaceDrawerRow?.title || ""}
        moduleTitle={workspaceDrawerRow?.moduleTitle}
        workspace={
          workspaceDrawerRow
            ? getWorkspace(workspaceDrawerRow.id)
            : createEmptyChapterWorkspace(selectedTrack, "")
        }
        isAuthenticated={Boolean(activeUser?.email)}
        studentName={activeUser?.fullName}
        syncState={activeUser?.email ? cloud.syncState : "local_only"}
        storageBackend={activeUser?.email ? cloud.storageBackend : "memory"}
        onUpdateWorkspace={updateWorkspace}
      />

      {/* Tiroir Programme Officiel (notions synchronisées sur Supabase !) */}
      <ProgrammeOfficielDrawer
        isOpen={Boolean(programmeDrawerRow)}
        onClose={() => setProgrammeDrawerRow(null)}
        trackId={selectedTrack}
        chapterId={programmeDrawerRow?.id || ""}
        chapterTitle={programmeDrawerRow?.title || ""}
        moduleTitle={programmeDrawerRow?.moduleTitle}
        programme={programmeDrawerRow?.programme ?? null}
        syncedCheckedNotions={
          programmeDrawerRow ? getWorkspace(programmeDrawerRow.id).checkedNotions ?? [] : []
        }
        onToggleNotion={(key) => {
          if (programmeDrawerRow) toggleNotion(programmeDrawerRow.id, key);
        }}
        onResetNotions={() => {
          if (programmeDrawerRow) resetNotions(programmeDrawerRow.id);
        }}
        onOpenOfficialPdf={(url, title, page) => {
          setPdfModal({ isOpen: true, url, title, initialPage: page });
        }}
      />

      {pdfModal.isOpen && (
        <PdfViewerModal
          isOpen={pdfModal.isOpen}
          onClose={() => setPdfModal({ isOpen: false, url: null, title: "" })}
          url={pdfModal.url}
          title={pdfModal.title}
          initialPage={pdfModal.initialPage}
        />
      )}
    </div>
  );
}
