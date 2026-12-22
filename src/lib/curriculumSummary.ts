import type { ModuleCoursBlock, ChapitreItem } from "@/types/courses";
import type { ChapterProgrammeOfficiel, TrackProgrammeMap } from "@/data/programmes";
import type { TrackId } from "@/lib/tracks";

export type CurriculumDomainKey =
  | "elec"
  | "thermo"
  | "meca"
  | "optique"
  | "em"
  | "ondes"
  | "fluides"
  | "quantique"
  | "chimie"
  | "autre";

export interface CurriculumDomainMeta {
  key: CurriculumDomainKey;
  label: string;
  /** Couleur sobre façon étiquette programme (texte) */
  textClass: string;
  /** Couleur barre de progression / point */
  accentHex: string;
  /** Fond léger optionnel pour les puces */
  softBgClass: string;
}

export const DOMAIN_META: Record<CurriculumDomainKey, CurriculumDomainMeta> = {
  elec: {
    key: "elec",
    label: "Électrocinétique",
    textClass: "text-[#0066CC] dark:text-sky-400",
    accentHex: "#0071E3",
    softBgClass: "bg-[#0071E3]/8 text-[#0066CC] dark:bg-sky-500/15 dark:text-sky-300",
  },
  thermo: {
    key: "thermo",
    label: "Thermodynamique",
    textClass: "text-[#C2410C] dark:text-orange-400",
    accentHex: "#EA580C",
    softBgClass: "bg-orange-500/10 text-[#C2410C] dark:bg-orange-500/15 dark:text-orange-300",
  },
  meca: {
    key: "meca",
    label: "Mécanique",
    textClass: "text-[#1D4ED8] dark:text-blue-400",
    accentHex: "#2563EB",
    softBgClass: "bg-blue-500/10 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300",
  },
  optique: {
    key: "optique",
    label: "Optique",
    textClass: "text-[#0F766E] dark:text-teal-400",
    accentHex: "#0D9488",
    softBgClass: "bg-teal-500/10 text-[#0F766E] dark:bg-teal-500/15 dark:text-teal-300",
  },
  em: {
    key: "em",
    label: "Électromagnétisme",
    textClass: "text-[#6D28D9] dark:text-violet-400",
    accentHex: "#7C3AED",
    softBgClass: "bg-violet-500/10 text-[#6D28D9] dark:bg-violet-500/15 dark:text-violet-300",
  },
  ondes: {
    key: "ondes",
    label: "Ondes",
    textClass: "text-[#4338CA] dark:text-indigo-400",
    accentHex: "#4F46E5",
    softBgClass: "bg-indigo-500/10 text-[#4338CA] dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  fluides: {
    key: "fluides",
    label: "Fluides",
    textClass: "text-[#0369A1] dark:text-cyan-400",
    accentHex: "#0284C7",
    softBgClass: "bg-cyan-500/10 text-[#0369A1] dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  quantique: {
    key: "quantique",
    label: "Quantique",
    textClass: "text-[#9333EA] dark:text-purple-400",
    accentHex: "#9333EA",
    softBgClass: "bg-purple-500/10 text-[#7E22CE] dark:bg-purple-500/15 dark:text-purple-300",
  },
  chimie: {
    key: "chimie",
    label: "Chimie",
    textClass: "text-[#15803D] dark:text-emerald-400",
    accentHex: "#16A34A",
    softBgClass: "bg-emerald-500/10 text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  autre: {
    key: "autre",
    label: "Physique",
    textClass: "text-slate-600 dark:text-slate-400",
    accentHex: "#64748B",
    softBgClass: "bg-slate-500/10 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  },
};

export function inferDomain(moduleId: string, chapterId: string, titre: string): CurriculumDomainKey {
  const hay = `${moduleId} ${chapterId} ${titre}`.toLowerCase();
  if (hay.includes("chimie") || hay.includes("orga") || hay.includes("cristall") || hay.includes("electrochim")) {
    return "chimie";
  }
  if (hay.includes("quantique") || hay.includes("schrödinger") || hay.includes("schrodinger")) {
    return "quantique";
  }
  if (hay.includes("fluide") || hay.includes("navier")) {
    return "fluides";
  }
  if (hay.includes("ondes") || hay.includes("acoustique")) {
    return "ondes";
  }
  if (hay.includes("optique") || hay.includes("michelson") || hay.includes("interfer")) {
    return "optique";
  }
  if (hay.includes("induction") || hay.includes("maxwell") || hay.includes("em-") || hay.includes("électromagn") || hay.includes("électrostat") || hay.includes("magnétostat")) {
    return "em";
  }
  if (hay.includes("elec") || hay.includes("aop") || hay.includes("filtrage") || hay.includes("arqs")) {
    return "elec";
  }
  if (hay.includes("thermo") || hay.includes("diffusion") || hay.includes("boltzmann") || hay.includes("stat-")) {
    return "thermo";
  }
  if (hay.includes("meca") || hay.includes("astro") || hay.includes("oscillat") || hay.includes("solide")) {
    return "meca";
  }
  return "autre";
}

export interface DashboardNotionBullet {
  /** Clé stable alignée sur ProgrammeOfficielDrawer (`${sectionIdx}:${itemIdx}`) */
  key: string;
  label: string;
  detail?: string;
}

export interface BranchOptionMeta {
  id: TrackId;
  title: string;
  supLabel: string;
  speLabel: string;
  summary: string;
  highlights: string[];
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
}

export const BRANCH_SELECTOR_OPTIONS: readonly BranchOptionMeta[] = [
  {
    id: "PC",
    title: "PCSI / PC",
    supLabel: "1ère année : PCSI",
    speLabel: "2ème année : PC / PC*",
    summary: "Physique-Chimie approfondie, mécanique des fluides complète et chimie organique.",
    highlights: ["Euler & Navier-Stokes", "Schrödinger 1D", "Chimie organique"],
    accentHex: "#0071E3",
    accentBgClass: "bg-[#0071E3]/10 dark:bg-sky-500/15",
    accentTextClass: "text-[#0066CC] dark:text-sky-300",
  },
  {
    id: "MP",
    title: "MPSI / MP",
    supLabel: "1ère année : MPSI",
    speLabel: "2ème année : MP / MP*",
    summary: "Programme officiel MPSI & MP : électromagnétisme, ondes, optique et physique statistique.",
    highlights: ["Équations de Maxwell", "Optique ondulatoire", "Diffusion thermique"],
    accentHex: "#5B21B6",
    accentBgClass: "bg-[#5B21B6]/10 dark:bg-purple-500/15",
    accentTextClass: "text-[#5B21B6] dark:text-purple-300",
  },
  {
    id: "PSI",
    title: "PSI / PSI*",
    supLabel: "1ère année : MPSI / PCSI",
    speLabel: "2ème année : PSI / PSI*",
    summary: "Programme officiel 2ème année orienté systèmes linéaires, conversion d'énergie et fluides.",
    highlights: ["Stabilité & ALI", "Modulation AM", "Conversion électromécanique"],
    accentHex: "#0F766E",
    accentBgClass: "bg-teal-600/10 dark:bg-teal-500/15",
    accentTextClass: "text-[#0F766E] dark:text-teal-300",
  },
  {
    id: "TSI",
    title: "TSI 1 / TSI 2",
    supLabel: "1ère année : TSI 1",
    speLabel: "2ème année : TSI 2",
    summary: "Programme officiel complet adapté aux deux années de la filière TSI.",
    highlights: ["Électronique TSI", "Induction", "Thermochimie & Solutions"],
    accentHex: "#C2410C",
    accentBgClass: "bg-orange-500/10 dark:bg-orange-500/15",
    accentTextClass: "text-[#C2410C] dark:text-orange-300",
  },
] as const;

export interface DashboardChapterRow {
  id: string;
  /** Ex : "1.1", "1.2", "2.1"... façon programme officiel minimaliste */
  code: string;
  niveau: "sup" | "spe";
  moduleId: string;
  moduleTitle: string;
  title: string;
  /** Précision officielle spécifique à la branche (ex. thème PSI vs MP) */
  branchTheme?: string;
  domain: CurriculumDomainMeta;
  bullets: DashboardNotionBullet[];
  programme: ChapterProgrammeOfficiel | null;
  volumeHoraire?: string;
  status: ChapterProgrammeOfficiel["status"];
  rawChapter: ChapitreItem;
}

export interface TrackColumnHeaders {
  supTitle: string;
  supSubtitle: string;
  speTitle: string;
  speSubtitle: string;
  pageTitle: string;
}

export function getTrackColumnHeaders(trackId: TrackId): TrackColumnHeaders {
  switch (trackId) {
    case "PC":
      return {
        supTitle: "Physique-Chimie PCSI",
        supSubtitle: "1ère année · Sup",
        speTitle: "Physique-Chimie PC",
        speSubtitle: "2ème année · Spé",
        pageTitle: "Programme de Physique-Chimie (PCSI & PC)",
      };
    case "MP":
      return {
        supTitle: "Physique-Chimie MPSI",
        supSubtitle: "1ère année · Sup",
        speTitle: "Physique-Chimie MP / MP*",
        speSubtitle: "2ème année · Spé",
        pageTitle: "Programme de Physique-Chimie (MPSI & MP)",
      };
    case "PSI":
      return {
        supTitle: "Socle 1ère année",
        supSubtitle: "Acquis Sup (MPSI / PCSI)",
        speTitle: "Physique-Chimie PSI / PSI*",
        speSubtitle: "2ème année · Spé",
        pageTitle: "Programme de Physique-Chimie (PSI)",
      };
    case "TSI":
      return {
        supTitle: "Physique-Chimie TSI 1",
        supSubtitle: "1ère année · Sup",
        speTitle: "Physique-Chimie TSI 2",
        speSubtitle: "2ème année · Spé",
        pageTitle: "Programme de Physique-Chimie (TSI 1 & TSI 2)",
      };
    case "PT":
    default:
      return {
        supTitle: "Physique-Chimie PTSI",
        supSubtitle: "1ère année · Sup",
        speTitle: "Physique-Chimie PT",
        speSubtitle: "2ème année · Spé",
        pageTitle: "Programme de Physique-Chimie (PTSI & PT)",
      };
  }
}

export function buildDashboardRows(
  modules: ModuleCoursBlock[],
  programmes: TrackProgrammeMap | null
): {
  supRows: DashboardChapterRow[];
  speRows: DashboardChapterRow[];
  allRows: DashboardChapterRow[];
  excludedHorsProgramme: DashboardChapterRow[];
} {
  const supRows: DashboardChapterRow[] = [];
  const speRows: DashboardChapterRow[] = [];
  const excludedHorsProgramme: DashboardChapterRow[] = [];

  let supModIdx = 0;
  let speModIdx = 0;

  for (const mod of modules) {
    if (!mod.chapitres || mod.chapitres.length === 0) continue;
    const isSup = mod.niveau === "sup";

    // Ne conserver que les chapitres réellement au programme de CETTE branche
    const inProgChapters: ChapitreItem[] = [];
    for (const chap of mod.chapitres) {
      const programme = programmes?.[chap.id] ?? null;
      if (programme?.status === "hors_programme") {
        const domainKey = inferDomain(mod.id, chap.id, chap.titre);
        excludedHorsProgramme.push({
          id: chap.id,
          code: "HP",
          niveau: isSup ? "sup" : "spe",
          moduleId: mod.id,
          moduleTitle: mod.titre,
          title: chap.titre,
          branchTheme: programme.themeOfficiel,
          domain: DOMAIN_META[domainKey],
          bullets: [],
          programme,
          volumeHoraire: programme.volumeHoraire,
          status: "hors_programme",
          rawChapter: chap,
        });
      } else {
        inProgChapters.push(chap);
      }
    }

    if (inProgChapters.length === 0) continue;
    if (isSup) supModIdx += 1;
    else speModIdx += 1;
    const modNumber = isSup ? supModIdx : speModIdx;

    inProgChapters.forEach((chap, cIdx) => {
      const programme = programmes?.[chap.id] ?? null;
      const domainKey = inferDomain(mod.id, chap.id, chap.titre);
      const bullets: DashboardNotionBullet[] = [];

      if (programme && programme.sections.length > 0) {
        programme.sections.forEach((sec, sIdx) => {
          sec.items.forEach((item, iIdx) => {
            bullets.push({
              key: `${sIdx}:${iIdx}`,
              label: item.notion,
              detail: item.attendu,
            });
          });
        });
      } else if (chap.description) {
        chap.description
          .split(/[;•·]|,\s+(?=[A-ZÉÀÂÊ])/)
          .map((s) => s.trim().replace(/\.$/, ""))
          .filter((s) => s.length > 3)
          .slice(0, 5)
          .forEach((label, iIdx) => {
            bullets.push({
              key: `desc:${iIdx}`,
              label,
            });
          });
      }

      const row: DashboardChapterRow = {
        id: chap.id,
        code: `${modNumber}.${cIdx + 1}`,
        niveau: isSup ? "sup" : "spe",
        moduleId: mod.id,
        moduleTitle: mod.titre,
        title: chap.titre,
        branchTheme: programme?.themeOfficiel,
        domain: DOMAIN_META[domainKey],
        bullets,
        programme,
        volumeHoraire: programme?.volumeHoraire,
        status: programme?.status ?? "in_programme",
        rawChapter: chap,
      };

      if (isSup) supRows.push(row);
      else speRows.push(row);
    });
  }

  return {
    supRows,
    speRows,
    allRows: [...supRows, ...speRows],
    excludedHorsProgramme,
  };
}

/**
 * Calcule un indicateur de niveau lisible à partir de la moyenne des chapitres évalués (0..5).
 */
export function computeLevelSummary(avg: number, ratedCount: number): {
  label: string;
  colorClass: string;
  hex: string;
} {
  if (ratedCount === 0) {
    return { label: "À évaluer", colorClass: "text-slate-500 dark:text-slate-400", hex: "#64748B" };
  }
  if (avg < 1.8) {
    return { label: "Faible", colorClass: "text-red-600 dark:text-red-400", hex: "#DC2626" };
  }
  if (avg < 2.6) {
    return { label: "Fragile", colorClass: "text-orange-600 dark:text-orange-400", hex: "#EA580C" };
  }
  if (avg < 3.5) {
    return { label: "Moyen", colorClass: "text-amber-600 dark:text-amber-400", hex: "#D97706" };
  }
  if (avg < 4.4) {
    return { label: "Bon", colorClass: "text-teal-700 dark:text-teal-400", hex: "#0F766E" };
  }
  return { label: "Fort", colorClass: "text-emerald-700 dark:text-emerald-400", hex: "#15803D" };
}
