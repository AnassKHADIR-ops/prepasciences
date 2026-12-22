import type { TrackId } from "@/lib/tracks";

/**
 * Niveau d'auto-évaluation de l'étudiant sur un chapitre (aiguille de maîtrise) :
 * 0 = Non évalué | 1 = Faible | 2 = Fragile | 3 = Moyen | 4 = Bon | 5 = Fort
 */
export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type WorkspaceItemCategory = "exercice" | "notion" | "methode" | "objectif";

export type WorkspaceItemStatus = "todo" | "in_progress" | "done";

export type WorkspaceItemPriority = "basse" | "normale" | "haute";

export interface StudentWorkspaceItem {
  id: string;
  category: WorkspaceItemCategory;
  title: string;
  content: string;
  priority: WorkspaceItemPriority;
  status: WorkspaceItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudentChapterWorkspace {
  trackId: TrackId;
  chapterId: string;
  masteryLevel: MasteryLevel;
  items: StudentWorkspaceItem[];
  freeNotes: string;
  /** État coché « Chapitre terminé » dans le tableau de bord Sup & Spé */
  isCompleted?: boolean;
  /** Clés des sous-notions du programme officiel cochées par l'étudiant (ex. "0:1") */
  checkedNotions?: string[];
  /** Horodatage ISO de la validation du chapitre */
  completedAt?: string | null;
  updatedAt: string;
}

export type WorkspaceStorageBackend = "supabase" | "memory" | "table_missing";
export type WorkspaceSchemaMode = "upgraded" | "legacy_jsonb";

export interface MasteryLevelMeta {
  level: MasteryLevel;
  label: string;
  shortLabel: string;
  description: string;
  /** Angle de l'aiguille en degrés (-90° = extrême gauche, 0° = haut, +90° = extrême droite) */
  needleAngle: number;
  /** Couleur principale (SVG / accent) */
  color: string;
  /** Classes Tailwind de badge clair/sombre */
  badgeClass: string;
}

export const MASTERY_LEVELS: readonly MasteryLevelMeta[] = [
  {
    level: 0,
    label: "Non évalué",
    shortLabel: "À évaluer",
    description: "Positionnez l'aiguille pour évaluer votre niveau sur ce chapitre.",
    needleAngle: -84,
    color: "#64748B",
    badgeClass:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700",
  },
  {
    level: 1,
    label: "Faible",
    shortLabel: "Faible",
    description: "Chapitre à reprendre depuis les bases du cours et les définitions.",
    needleAngle: -68,
    color: "#DC2626",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-500/30",
  },
  {
    level: 2,
    label: "Fragile",
    shortLabel: "Fragile",
    description: "Notions vues mais exercices classiques encore difficiles sans aide.",
    needleAngle: -34,
    color: "#EA580C",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-500/30",
  },
  {
    level: 3,
    label: "Moyen",
    shortLabel: "Moyen",
    description: "Cours compris et méthodes de base acquises ; à consolider en TD.",
    needleAngle: 0,
    color: "#D97706",
    badgeClass:
      "bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-500/30",
  },
  {
    level: 4,
    label: "Bon",
    shortLabel: "Bon",
    description: "Bonne maîtrise des exercices types et raisonnement fluide.",
    needleAngle: 36,
    color: "#0F766E",
    badgeClass:
      "bg-teal-50 text-teal-800 border-teal-200/90 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-500/30",
  },
  {
    level: 5,
    label: "Fort",
    shortLabel: "Fort",
    description: "Chapitre solidement maîtrisé, prêt pour les sujets de concours.",
    needleAngle: 70,
    color: "#15803D",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200/90 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-500/30",
  },
] as const;

export function getMasteryMeta(level?: number | null): MasteryLevelMeta {
  const n = typeof level === "number" && Number.isFinite(level) ? Math.round(level) : 0;
  const clamped = Math.max(0, Math.min(5, n)) as MasteryLevel;
  return MASTERY_LEVELS[clamped];
}

export const WORKSPACE_CATEGORY_META: Record<
  WorkspaceItemCategory,
  { label: string; shortLabel: string; placeholder: string; badgeClass: string }
> = {
  exercice: {
    label: "Exercice à traiter",
    shortLabel: "Exercice",
    placeholder: "Ex : Refaire l'ex. 4 du TD3 (théorème de Gauss) ou CNC 2023 Q2",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-500/30",
  },
  notion: {
    label: "Point à revoir",
    shortLabel: "Point à revoir",
    placeholder: "Ex : Revoir les conditions de validité et la démonstration du cours",
    badgeClass:
      "bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-500/30",
  },
  methode: {
    label: "Méthode / Astuce",
    shortLabel: "Méthode",
    placeholder: "Ex : Toujours vérifier symétries et invariances avant d'intégrer",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-500/30",
  },
  objectif: {
    label: "Objectif libre",
    shortLabel: "Objectif",
    placeholder: "Ex : Boucler 2 annales chronométrées avant le DS de samedi",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-500/30",
  },
};

export const WORKSPACE_STATUS_META: Record<
  WorkspaceItemStatus,
  { label: string; badgeClass: string }
> = {
  todo: {
    label: "À traiter",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  },
  in_progress: {
    label: "En cours",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-500/30",
  },
  done: {
    label: "Traité",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-500/30",
  },
};

export function createEmptyChapterWorkspace(
  trackId: TrackId,
  chapterId: string
): StudentChapterWorkspace {
  return {
    trackId,
    chapterId,
    masteryLevel: 0,
    items: [],
    freeNotes: "",
    isCompleted: false,
    checkedNotions: [],
    completedAt: null,
    updatedAt: new Date().toISOString(),
  };
}
