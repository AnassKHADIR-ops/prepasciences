"use client";

import React, { useState, useMemo, useEffect, useRef, useDeferredValue, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getLoadedStaticModules } from "@/data/tracks/loader";
import { DEFAULT_TRACK, activeTracks, type TrackId } from "@/lib/tracks";
import { useRouter } from "next/navigation";
import { ChapitreItem, CourseSession, CourseExercise, CourseFiche, CorrigeItem, SessionSupportItem } from "@/types/courses";
import {
  Search,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  CheckCircle2,
  PlayCircle,
  PlusCircle,
  Trash2,
  Lock,
  Layers,
  Edit2,
  Atom,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  GripVertical,
  RotateCcw,
  Eye,
  ArrowRightLeft,
  LayoutGrid,
  List,
  Trophy,
  Film,
  Award,
  Sparkles,
  BookOpenCheck,
} from "lucide-react";
import {
  loadTrackProgrammes,
  getLoadedTrackProgrammes,
  type TrackProgrammeMap,
} from "@/data/programmes";
import { ProgrammeOfficielDrawer } from "./ProgrammeOfficielDrawer";
import { StudentChapterWorkspaceDrawer } from "./StudentChapterWorkspaceDrawer";
import { MasteryNeedleMini } from "./MasteryGauge";
import { useStudentWorkspace } from "@/hooks/useStudentWorkspace";
import { getMasteryMeta } from "@/types/studentWorkspace";
import {
  VideoThumbnailProgress,
  VideoListProgressBadge,
} from "@/components/video/VideoProgressBar";
import { openSupportWithChapter } from "@/lib/supportEvents";
import {
  CrestIcon,
  FolioDocIcon,
  SummarySheetIcon,
  LaurelAwardIcon,
  QuillSheetIcon,
  LecturePlayIcon,
  CompassAcademyIcon,
  PillarsAcademyIcon,
} from "@/components/ui/AcademicIcons";
import { getDriveImageUrls, extractDriveFileId, getYoutubeThumbnailCandidates } from "@/lib/driveUtils";
import { useCourses } from "@/context/CoursesContext";
import { useAuth } from "@/context/AuthContext";
import {
  ElearningVideoItem,
  FiliereCPGE,
  getCachedElearningVideos,
  loadAllElearningVideos,
} from "@/data/elearningPhysiqueData";
import type { ConcoursBlock } from "./pcConcoursData";
import type { PdfDocOption } from "./PdfViewerModal";
import type { LockCategory } from "@/components/video/FreemiumLockModal";
import { getConcoursDB, loadConcoursDB } from "@/lib/concoursStore";

import type { TeacherModalIntent } from "./CoursesTeacherModals";

const VideothequeWidget = dynamic(
  () => import("./VideothequeWidget").then((m) => m.VideothequeWidget),
  { ssr: false }
);

const CoursesTeacherModals = dynamic(
  () => import("./CoursesTeacherModals").then((m) => m.CoursesTeacherModals),
  { ssr: false }
);
import {
  buildChapterAnnalesIndex,
  SOUS_THEME_MAP,
  ChapterConcoursMatch,
} from "@/lib/concoursCorrespondances";

interface CoursesWidgetProps {
  hasAccess?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  onOpenPdf: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number, page?: number) => void;
  onOpenFreePdf?: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number, page?: number) => void;
  onOpenVideo: (url: string, title: string) => void;
  initialNiveau?: "sup" | "spe" | null;
  initialChapterId?: string | null;
  initialTdId?: string | null;
  /** Document ouvert automatiquement (recommandation de l'agent IA). */
  initialDocKind?: "enonce" | "corrige" | "fiche" | "session" | null;
  initialDocId?: string | null;
  /** Page précise à ouvrir dans le document (notion localisée par l'agent IA). */
  initialDocPage?: number | null;
  focusToken?: string;
  onSelectNiveau?: (niveau: "sup" | "spe" | null) => void;
}

const MODULE_ACCENT_PALETTE = [
  { stripe: "#162A4A", pillLight: "bg-[#EBF1F8] text-[#162A4A] border-[#162A4A]/15", pillDark: "dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-500/30" },
  { stripe: "#5B21B6", pillLight: "bg-[#F3EEFD] text-[#4C1D95] border-[#5B21B6]/15", pillDark: "dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-500/30" },
  { stripe: "#9A7828", pillLight: "bg-[#F8F3E6] text-[#7D601E] border-[#C6A15B]/35", pillDark: "dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-500/30" },
  { stripe: "#1E6B47", pillLight: "bg-[#EAF5EF] text-[#1E6B47] border-[#1E6B47]/20", pillDark: "dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-500/30" },
  { stripe: "#68436E", pillLight: "bg-[#F4ECF6] text-[#5B3561] border-[#68436E]/20", pillDark: "dark:bg-fuchsia-950/50 dark:text-fuchsia-200 dark:border-fuchsia-500/30" },
  { stripe: "#0F766E", pillLight: "bg-[#EAF6F5] text-[#0F766E] border-[#0F766E]/20", pillDark: "dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-500/30" },
];

function getModuleAccent(moduleId: string) {
  let hash = 0;
  for (let i = 0; i < moduleId.length; i++) {
    hash = (hash * 31 + moduleId.charCodeAt(i)) >>> 0;
  }
  return MODULE_ACCENT_PALETTE[hash % MODULE_ACCENT_PALETTE.length];
}

export interface ChapterVideoItem {
  id: string;
  titre: string;
  sous?: string;
  video: string;
  support?: string;
  supports?: SessionSupportItem[];
  thumbnail?: string;
  durationFormatted?: string;
  badge?: string;
  isCustom?: boolean;
  rawSession?: CourseSession;
}

interface ChapterOfficialPdf {
  url: string;
  titre: string;
  sous: string;
  sourceKind: "session" | "fiche";
  sessionId?: string;
  ficheId?: string;
  rawSession?: CourseSession;
  rawFiche?: CourseFiche;
}

// ── Extraction Intelligente du Polycopié de Cours Officiel du Chapitre ──
// Aucun repli automatique sur un PDF global de 224 pages : si le professeur
// supprime le polycopié d'un chapitre dans une filière, celui-ci disparaît
// réellement dans cette filière afin qu'il puisse y déposer son propre cours.
function getChapterOfficialPdf(
  chapter: ChapitreItem & { moduleId?: string; moduleName?: string }
): ChapterOfficialPdf | null {
  const hidden = new Set(chapter.hiddenVideoIds || []);

  // 1. Chercher d'abord dans chapter.cours un support polycopié officiel
  const polySession = chapter.cours?.find(
    (c) =>
      c.support &&
      c.support.trim() !== "" &&
      (!c.id || !hidden.has(c.id)) &&
      (c.titre.toLowerCase().includes("polycopié") ||
        c.titre.toLowerCase().includes("cours complet") ||
        c.sous?.toLowerCase().includes("officiel") ||
        c.sous?.toLowerCase().includes("support rédigé"))
  );
  if (polySession && polySession.support) {
    return {
      url: polySession.support,
      titre: polySession.titre,
      sous: polySession.sous || "Support officiel rédigé par Pr. Hassan EDDAMS",
      sourceKind: "session",
      sessionId: polySession.id,
      rawSession: polySession,
    };
  }

  // 2. Chercher n'importe quel premier support de cours non vide
  const anySupport = chapter.cours?.find(
    (c) => c.support && c.support.trim() !== "" && (!c.id || !hidden.has(c.id))
  );
  if (anySupport && anySupport.support) {
    return {
      url: anySupport.support,
      titre: anySupport.titre.toLowerCase().includes("polycopié")
        ? anySupport.titre
        : `Polycopié de Cours : ${chapter.titre}`,
      sous: anySupport.sous || "Support officiel de cours CPGE · Pr. Hassan EDDAMS",
      sourceKind: "session",
      sessionId: anySupport.id,
      rawSession: anySupport,
    };
  }

  // 3. Chercher dans les fiches de synthèse un polycopié de cours
  const polyFiche = chapter.fiches?.find(
    (f) =>
      f.url &&
      f.url.trim() !== "" &&
      (f.titre.toLowerCase().includes("polycopié") || f.titre.toLowerCase().includes("cours complet"))
  );
  if (polyFiche && polyFiche.url) {
    return {
      url: polyFiche.url,
      titre: polyFiche.titre,
      sous: polyFiche.sous || "Polycopié officiel CPGE · Pr. Hassan EDDAMS",
      sourceKind: "fiche",
      ficheId: polyFiche.id || polyFiche.titre,
      rawFiche: polyFiche,
    };
  }

  return null;
}

// ── Détection des Vidéos d'Extraits de Concours & Oraux CPGE ──
export function isConcoursVideo(v: ElearningVideoItem): boolean {
  return v.moduleId === "concours" || Boolean(v.concoursTag);
}

// ── Extraction de l'identifiant YouTube canonique pour dé-duplication garantie ──
export function extractYoutubeId(url?: string | null): string {
  if (!url) return "";
  const match = url.match(/(?:v=|\/embed\/|youtu\.be\/|\/v\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : url.trim();
}

// ── Sélection stricte et vérifiée des vidéos pour les 4 chapitres OEM (aucun remplissage hors-sujet) ──
interface StrictCuratedVideos {
  courseIds: string[];
  concoursIds: string[];
}

const STRICT_EM_CURATED_BY_ID: Record<string, StrictCuratedVideos> = {
  // Les ondes électromagnétique dans le vide
  "mod-1797936388918-ch1797936452390": {
    courseIds: ["85FfuBHuJ18", "ZzBZAv5jpZU", "_q3GbvYRRyI", "abv9Di7t9RY"],
    concoursIds: ["HB8P6Btl8iY"],
  },
  // Ondes électromagnétiques dans les conducteurs
  "mod-1797936388918-ch1797937000847": {
    courseIds: [],
    concoursIds: ["I4uIaxBcTVw", "NOg1lIgxAro", "P2kOesxe73g"],
  },
  // Ondes électromagnétiques dans le Plasma
  "mod-1797936388918-ch1797937191930": {
    courseIds: ["ZzBZAv5jpZU", "R43hFqFa5jc"],
    concoursIds: ["G6w5Akgl3qg", "v962yKSrR6A"],
  },
  // Rayonnement dipolaire électrique
  "mod-1797936388918-ch1797937367053": {
    courseIds: [],
    concoursIds: ["YE-nbGPg6GM"],
  },
};

function getStrictEmCuratedVideos(chapter: ChapitreItem): StrictCuratedVideos | null {
  if (STRICT_EM_CURATED_BY_ID[chapter.id]) {
    return STRICT_EM_CURATED_BY_ID[chapter.id];
  }
  const titleNorm = (chapter.titre || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (/ondes?\s+electromagnetiques?\s+dans\s+le\s+vide/.test(titleNorm)) {
    return STRICT_EM_CURATED_BY_ID["mod-1797936388918-ch1797936452390"];
  }
  if (/ondes?\s+electromagnetiques?\s+dans\s+les\s+conducteurs?/.test(titleNorm)) {
    return STRICT_EM_CURATED_BY_ID["mod-1797936388918-ch1797937000847"];
  }
  if (/ondes?\s+electromagnetiques?\s+dans\s+le\s+plasma/.test(titleNorm)) {
    return STRICT_EM_CURATED_BY_ID["mod-1797936388918-ch1797937191930"];
  }
  if (/rayonnement\s+dipolaire\s+electrique/.test(titleNorm)) {
    return STRICT_EM_CURATED_BY_ID["mod-1797936388918-ch1797937367053"];
  }
  return null;
}

// ── Extraction des Séances & Replays Théoriques de Cours du Chapitre ──
export function getChapterCourseVideos(
  chapter: ChapitreItem & { moduleId?: string },
  selectedFiliere: FiliereCPGE | "ALL",
  elearningVideos: ElearningVideoItem[] = getCachedElearningVideos()
): ChapterVideoItem[] {
  const result: ChapterVideoItem[] = [];

  // 1. Séances créées par l'enseignant (Direct ou Custom)
  if (chapter.cours) {
    chapter.cours.forEach((s, idx) => {
      if (s.video && s.video.trim() !== "" && !s.isConcours) {
        result.push({
          id: s.id || `custom-sess-${idx}`,
          titre: s.titre,
          sous: s.sous || "Séance de cours & Replay interactif",
          video: s.video,
          support: s.support,
          supports: s.supports,
          thumbnail: s.thumbnail,
          badge: s.badge || "Séance du Professeur",
          isCustom: true,
          rawSession: s,
        });
      }
    });
  }

  // 2. Vidéos théoriques E-Learning Physique (non-concours)
  const modId = (chapter.moduleId || "").toLowerCase();
  const chapNum = chapter.num;
  const chapNiveau = chapter.niveau;
  const strictCurated = getStrictEmCuratedVideos(chapter);

  const matchingElearningVideos = strictCurated
    ? strictCurated.courseIds
        .map((id) => elearningVideos.find((v) => v.id === id))
        .filter((v): v is ElearningVideoItem => Boolean(v))
    : elearningVideos.filter((v) => {
    if (selectedFiliere !== "ALL" && !v.filieres.includes(selectedFiliere)) return false;
    if (isConcoursVideo(v)) return false; // Exclus ici car réservés à la rubrique Extraits de Concours

    const vTitle = (v.title || "").toLowerCase();
    const vChap = (v.chapitre || "").toLowerCase();
    const vPlaylists = (v.playlists || []).join(" ").toLowerCase();
    const vDom = (v.domaine || "").toLowerCase();
    const combined = `${vTitle} ${vChap} ${vPlaylists} ${vDom}`;
    const vMod = v.moduleId;
    const vNiv = v.niveau;

    let matched = false;
    if (modId.includes("elec-sup")) {
      if (vMod === "elec" && (vNiv === "sup" || vNiv === "tous")) {
        if (chapNum === 1 && /arqs|kirchhoff|nœud|noeud|maille|base|courant/.test(combined)) matched = true;
        else if (chapNum === 2 && /thévenin|thevenin|norton|millman|diviseur|pont/.test(combined)) matched = true;
        else if (chapNum === 3 && /transitoire|rc|rl|rlc|ordre/.test(combined)) matched = true;
        else if (chapNum === 4 && /rsf|sinusoïdal|sinusoidal|résonance|resonance|impédance|impedance/.test(combined)) matched = true;
        else if (chapNum === 5 && /bode|filtre|filtrage|passante|coupure|passe/.test(combined)) matched = true;
        else if (chapNum === 6 && /aop|ali|amplificateur|opérationnel|operationnel|comparateur/.test(combined)) matched = true;
        else if ([1, 2, 4].includes(chapNum) && /puissance|dipôle|dipole/.test(combined)) matched = true;
      }
    } else if (modId.includes("elec-spe")) {
      if (vMod === "elec") {
        if (chapNum === 1 && /harmonique|spectre|spectrale|fourier|filtrage/.test(combined)) matched = true;
        else if (chapNum === 2 && /numérique|numerique|échantillonnage|echantillonnage|shannon|can|cna|modulation|asservissement|oscillateur|wien|astable|relaxation|multivibrateur/.test(combined)) matched = true;
      }
    } else if (modId.includes("thermo-sup")) {
      if (vMod === "thermo" || (vMod === "fluides" && combined.includes("statique"))) {
        if (chapNum === 1 && /équilibre|equilibre|cinétique|cinetique|gaz parfait|gaz réel|état|introduction/.test(combined)) matched = true;
        else if (chapNum === 2 && (/statique/.test(combined) || /pression|archimède|archimede|barométrique|océan|barometre/.test(combined))) matched = true;
        else if (chapNum === 3 && /premier principe|1er principe|travail|chaleur|enthalpie|énergie interne/.test(combined)) matched = true;
        else if (chapNum === 4 && /second principe|2ème principe|2nd principe|entropie/.test(combined)) matched = true;
        else if (chapNum === 5 && /machine|carnot|cycle|moteur|frigo|pompe|rendement/.test(combined)) matched = true;
        else if (chapNum === 6 && /phase|corps pur|clapeyron|saturation|vapeur|liquéfaction/.test(combined)) matched = true;
      }
    } else if (modId.includes("thermo-spe")) {
      if (vMod === "thermo" && /diffusion|conduction|fourier|thermique|résistance|resistance|ailette|chaleur/.test(combined)) {
        matched = true;
      }
    } else if (modId.includes("meca-sup")) {
      const cTit = (chapter.titre || "").toLowerCase();
      const cId = (chapter.id || "").toLowerCase();
      const isOscChapter = cId.includes("osc") || /oscillat|harmonique/.test(cTit) || chapNum === 4;

      if (isOscChapter) {
        if (/oscillat|harmonique|ressort|borda|équa diff|equa diff|amorti/.test(combined)) matched = true;
      } else if (vMod === "meca") {
        if (chapNum === 1 && /cinématique|cinematique|polaire|cylindrique|sphérique|frenet|vitesse|accélération|coordonnées/.test(combined)) matched = true;
        else if (chapNum === 2 && /dynamique|newton|pfd|frottement|projection|coulomb|résume tout|important/.test(combined)) matched = true;
        else if (chapNum === 3 && /potentielle|mécanique|mecanique|énergétique|energetique|travail|puissance/.test(combined) && !/oscillat|ressort|borda/.test(combined)) matched = true;
        else if ((chapNum === 4 || chapNum === 5) && /moment cinétique|moment cinetique|bras de levier|moment d/.test(combined)) matched = true;
        else if ((chapNum === 5 || chapNum === 6) && /centrale|kepler|binet|potentielle effective|potentielle efficace|gravitation/.test(combined)) matched = true;
        else if ((chapNum === 6 || chapNum === 7) && /non galiléen|non galileen|coriolis|inertie|marée|foucault|référentiel/.test(combined)) matched = true;
      }
    } else if (modId.includes("optique-sup")) {
      if (vMod === "optique" && (vNiv === "sup" || /descartes|réfraction|lentille|miroir|instrument|gauss/.test(combined))) {
        matched = true;
      }
    } else if (modId.includes("optique-spe")) {
      if (vMod === "optique") {
        matched = true;
      }
    } else if (modId.includes("em-sup")) {
      if (vMod === "em" && (vNiv === "sup" || /statique/.test(combined))) {
        if (chapNum === 1 && /électrostatique|electrostatique|gauss|coulomb|potentiel|dipôle/.test(combined)) matched = true;
        else if (chapNum === 2 && /magnétostatique|magnetostatique|ampère|ampere|biot|savart|courant|solénoïde/.test(combined)) matched = true;
      }
    } else if (modId.includes("em-spe")) {
      if (vMod === "em") {
        if (chapNum === 1 && /maxwell|opérateur|operateur|continuité|ohm|drude|charge/.test(combined)) matched = true;
        else if (chapNum === 2 && /induction|faraday|laplace|poynting|énergie|energie|machine|moteur|transformateur|synchrone|conversion/.test(combined)) matched = true;
      }
    } else if (modId.includes("ondes-spe")) {
      if (vMod === "ondes") {
        matched = true;
      }
    } else if (modId.includes("quantique-spe")) {
      if (vMod === "quantique") {
        matched = true;
      }
    } else if (modId.includes("fluides-spe")) {
      if (vMod === "fluides" && vNiv === "spe") {
        matched = true;
      }
    } else if (modId.includes("chimie")) {
      // Chimie Sup (cinétique formelle = chapitre 7) et Chimie Spé (cinétique = ch4) :
      // les vidéos de cinétique chimique de la banque E-Learning Physique.
      if (vMod === "chimie") {
        const cId = (chapter.id || "").toLowerCase();
        const isCinetique =
          cId.includes("cinetique") || (modId.includes("chimie-sup") && chapNum === 7);
        if (isCinetique && /cinétique|cinetique|demi|conductimétrie|spectrophotométrique|ordre/.test(combined)) matched = true;
      }
    }

    return matched;
  });

  const existingKeys = new Set<string>();
  for (const r of result) {
    const yid = extractYoutubeId(r.video);
    if (yid) existingKeys.add(yid);
    if (r.video) existingKeys.add(r.video.trim());
    if (r.id) existingKeys.add(r.id);
  }

  for (const ev of matchingElearningVideos) {
    const yid = extractYoutubeId(ev.youtubeUrl) || ev.id;
    if (!existingKeys.has(yid) && !existingKeys.has(ev.youtubeUrl) && !existingKeys.has(ev.id)) {
      existingKeys.add(yid);
      existingKeys.add(ev.youtubeUrl);
      existingKeys.add(ev.id);
      let filiereBadge = "Tronc Commun CPGE";
      if (ev.moduleId === "methodes") {
        filiereBadge = "Méthode CPGE";
      } else if (ev.isCommon) {
        filiereBadge = "Tronc Commun CPGE";
      } else if (ev.filieres.includes("PSI") && !ev.filieres.includes("MP")) {
        filiereBadge = "Spécifique PSI";
      } else if (ev.filieres.includes("MP") && !ev.filieres.includes("PSI")) {
        filiereBadge = "Spécifique MP";
      } else if (ev.filieres.includes("PC")) {
        filiereBadge = "Spécifique PC";
      }

      result.push({
        id: ev.id,
        titre: ev.title,
        sous: `${ev.domaine} · ${ev.chapitre}`,
        video: ev.youtubeUrl,
        thumbnail: ev.thumbnailUrl,
        durationFormatted: ev.durationFormatted,
        badge: filiereBadge,
        isCustom: false,
      });
    }
  }

  // Filtrer les vidéos masquées/retirées (notamment celles de Prépasciences)
  const hiddenIds = new Set(chapter.hiddenVideoIds || []);
  const finalResult = result.filter((r) => !hiddenIds.has(r.id) && !hiddenIds.has(r.video));

  // Réordonner selon chapter.videoOrder (Drag & Drop)
  if (chapter.videoOrder && chapter.videoOrder.length > 0) {
    const orderMap = new Map(chapter.videoOrder.map((id, index) => [id, index]));
    finalResult.sort((a, b) => {
      const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 9999;
      const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 9999;
      return idxA - idxB;
    });
  }

  return finalResult;
}

// ── Extraction Spécifique des Extraits de Concours & Problèmes Types pour le Chapitre ──
export function getChapterConcoursVideos(
  chapter: ChapitreItem & { moduleId?: string },
  selectedFiliere: FiliereCPGE | "ALL",
  elearningVideos: ElearningVideoItem[] = getCachedElearningVideos()
): ChapterVideoItem[] {
  const result: ChapterVideoItem[] = [];
  const modId = (chapter.moduleId || "").toLowerCase();
  const chapNum = chapter.num;
  const chapterId = (chapter.id || "").toLowerCase();

  // 1. Extraits de concours personnalisés ou transférés vers ce chapitre
  if (chapter.cours) {
    chapter.cours.forEach((s, idx) => {
      if (s.video && s.video.trim() !== "" && s.isConcours) {
        result.push({
          id: s.id || `custom-concours-${idx}`,
          titre: s.titre,
          sous: s.sous || "Extrait de Concours CPGE",
          video: s.video,
          support: s.support,
          supports: s.supports,
          thumbnail: s.thumbnail,
          badge: s.badge || "Concours CPGE",
          isCustom: true,
          rawSession: s,
        });
      }
    });
  }

  const strictCurated = getStrictEmCuratedVideos(chapter);

  const matchingConcoursVideos = strictCurated
    ? strictCurated.concoursIds
        .map((id) => elearningVideos.find((v) => v.id === id))
        .filter((v): v is ElearningVideoItem => Boolean(v))
    : elearningVideos.filter((v) => {
    if (!isConcoursVideo(v)) return false;
    if (selectedFiliere !== "ALL" && v.filieres && !v.filieres.includes(selectedFiliere)) {
      return false;
    }

    const t = ` ${v.title || ""} ${v.chapitre || ""} ${(v.playlists || []).join(" ")} ${v.domaine || ""} `.toLowerCase();

    // 1. Physique Quantique
    if (chapterId.includes("quantique") || modId.includes("quantique")) {
      return /\b(quantique|schrödinger|schrodinger|bohr|stern|gerlach|heisenberg|photoélectrique|photoélectrique|photoelectrique|effet tunnel|ammoniac|radioactivité|alpha)\b/i.test(t);
    }
    // 2. Mécanique des Fluides Spé
    if (chapterId.includes("fluides") || modId.includes("fluides")) {
      return /\b(poiseuille|navier|stokes|viscosité|viscosite|mascaret|éolienne|eolienne|circulation sanguine|vaisseaux|reynolds|pression négative|pression negative|traînée|trainee)\b/i.test(t) ||
        (t.includes("espci") && !t.includes("quantique"));
    }
    // 3. Diffusion Thermique Spé
    if (chapterId.includes("thermo-spe") || modId.includes("thermo-spe")) {
      return /\b(diffusion|conduction|fourier|ailette|ailettes|croissance de la glace|ondes thermiques)\b/i.test(t);
    }
    // 4. Thermodynamique Sup
    if (chapterId.includes("thermo-sup") || modId.includes("thermo-sup")) {
      if (chapNum === 5) return /\b(1er principe|premier principe|machines? thermiques?|moteurs?|pompe à chaleur|pseudo sources|tuyère|tuyere|effet de serre|carnot|cycle)\b/i.test(t);
      if (chapNum === 2) return /\b(statique des fluides|archimède|archimede|barométrique|barometrique)\b/i.test(t);
      if (chapNum === 6) return /\b(clapeyron|changement de phase|corps pur|vapeur)\b/i.test(t);
      if (chapNum === 3) return /\b(1er principe|premier principe|enthalpie|énergie interne)\b/i.test(t);
    }
    // 5. Ondes Spé & Acoustique
    if (chapterId.includes("ondes-spe") || modId.includes("ondes-spe")) {
      return /\b(acoustique|ultra sons|ultrasons|coaxial|modes propres|sonore|d'alembert|dalembert|dispersion-absorption|haut parleur|système élastique|poutre|millenium bridge|ondes sismiques)\b/i.test(t);
    }
    // 6. Optique Ondulatoire Spé
    if (chapterId.includes("optique-spe") || modId.includes("optique-spe")) {
      return /\b(michelson|diffraction|réseau|reseau|cohérence|coherence|doublet du sodium|télémétrie|telemetrie|biréfringence|birefringence|polarisation|malus|laser|gladstone)\b/i.test(t);
    }
    // 7. Électronique Spé
    if (chapterId.includes("elec-spe") || modId.includes("elec-spe")) {
      if (chapNum === 2) return /\b(modulation|démodulation|demodulation|porteuse|échantillonnage|echantillonnage|shannon|bloqueur|repliement)\b/i.test(t);
      if (chapNum === 1) return /\b(séries de fourier|series de fourier|analyse de fourier|spectre|harmonique)\b/i.test(t);
    }
    // 8. Électromagnétisme Spé
    if (chapterId.includes("em-spe") || modId.includes("em-spe")) {
      if (chapNum === 2) return /\b(induction|effet de peau|plaque à induction|plaque a induction|maxwell|rayonnement|poynting|laplace|actionneur|oem|onde électromagnétique|plasma)\b/i.test(t);
      if (chapNum === 1) return /\b(conductivité|conductivite|memristor|loi d'ohm|drude|continuité)\b/i.test(t);
    }
    // 9. Électromagnétisme Sup
    if (chapterId.includes("em-sup") || modId.includes("em-sup")) {
      if (chapNum === 2) return /\b(rmn|résonance magnétique|resonance magnetique|meissner|supraconducteur|magnétique terrestre|magnetique terrestre|pôles géographiques|poles geographiques|champ magnétique|particule chargée)\b/i.test(t);
      if (chapNum === 1) return /\b(électrostatique|electrostatique|théorème de gauss|coulomb|potentiel électrostatique)\b/i.test(t);
    }
    // 10. Mécanique Sup
    if (chapterId.includes("meca-sup") || modId.includes("meca-sup")) {
      const cTit = (chapter.titre || "").toLowerCase();
      const isOscChapter = chapterId.includes("osc") || /oscillat|harmonique/.test(cTit) || chapNum === 4;

      if (isOscChapter) {
        return /\b(pendule|richter|ressort|millenium|millennium|oscillat|harmonique|borda)\b/i.test(t);
      }
      if (chapNum === 5 || chapNum === 6) return /\b(gravitation|orbite|satellite|rosetta|mars|rutherford|kepler|gravimètre|gravimetre|fléau)\b/i.test(t);
      if (chapNum === 6 || chapNum === 7) return /\b(coriolis|non galiléen|non galileen|géophysique|geophysique|déviation vers l'est|deviation vers l'est)\b/i.test(t);
      if ([2, 3].includes(chapNum)) return /\b(traîneau|traineau|cartouche|fusée|fusee|chute|énergétique|energetique|newton|pfd|frottement)\b/i.test(t);
    }
    // 11. Électronique Sup
    if (chapterId.includes("elec-sup") || modId.includes("elec-sup")) {
      if (chapNum === 6) return /\b(ali|aop|amplificateur|comparateur|wien|intégrateur|integrateur|générateur de signaux)\b/i.test(t);
      if (chapNum === 5) return /\b(filtrage|passe bas|passe haut|fréquence de coupure|bode|lissajous)\b/i.test(t);
      if ([3, 4].includes(chapNum)) return /\b(rlc|transitoire|transitoires|oscillo|oscilloscope|tension moitié|tension moitie|impédance|impedance|circuits couplés)\b/i.test(t);
      if ([1, 2].includes(chapNum)) return /\b(redressement|diode|kirchhoff|thévenin|thevenin|norton|millman)\b/i.test(t);
    }
    // 12. Optique Géométrique Sup
    if (chapterId.includes("optique-sup") || modId.includes("optique-sup")) {
      return /\b(goniomètre|goniometre|prisme|faisceau laser|appareil photo|descartes|lentille|miroir)\b/i.test(t);
    }

    return false;
  });

  const existingKeys = new Set<string>();
  for (const r of result) {
    const yid = extractYoutubeId(r.video);
    if (yid) existingKeys.add(yid);
    if (r.video) existingKeys.add(r.video.trim());
    if (r.id) existingKeys.add(r.id);
  }

  for (const ev of matchingConcoursVideos) {
    const yid = extractYoutubeId(ev.youtubeUrl) || ev.id;
    if (!existingKeys.has(yid) && !existingKeys.has(ev.youtubeUrl) && !existingKeys.has(ev.id)) {
      existingKeys.add(yid);
      existingKeys.add(ev.youtubeUrl);
      existingKeys.add(ev.id);
      const tag = ev.concoursTag || "Concours CPGE";
      result.push({
        id: ev.id,
        titre: ev.title,
        sous: `${ev.domaine} · ${ev.chapitre}`,
        video: ev.youtubeUrl,
        thumbnail: ev.thumbnailUrl,
        durationFormatted: ev.durationFormatted,
        badge: tag,
        isCustom: false,
      });
    }
  }

  // Filtrer les vidéos de concours masquées/retirées
  const hiddenConcoursIds = new Set(chapter.hiddenConcoursVideoIds || []);
  const finalResult = result.filter((r) => !hiddenConcoursIds.has(r.id) && !hiddenConcoursIds.has(r.video));

  // Réordonner selon chapter.concoursVideoOrder (Drag & Drop)
  if (chapter.concoursVideoOrder && chapter.concoursVideoOrder.length > 0) {
    const orderMap = new Map(chapter.concoursVideoOrder.map((id, index) => [id, index]));
    finalResult.sort((a, b) => {
      const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 9999;
      const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 9999;
      return idxA - idxB;
    });
  }

  return finalResult;
}

// ── CARTE PRÉVISUALISÉE A4 UNIFIÉE (POLYCOPIÉ DE COURS À GAUCHE & FICHES RÉSUMÉ À DROITE) ──
function ChapterDocumentPreviewCard({
  variant,
  titre,
  sous,
  url,
  thumbnail,
  chapTitre,
  badgeText,
  footnote,
  onOpen,
  isLocked = false,
  isTeacherView,
  onEdit,
  onTransfer,
  onDelete,
}: {
  variant: "cours" | "resume";
  titre: string;
  sous?: string;
  url: string;
  thumbnail?: string;
  chapTitre: string;
  badgeText: string;
  footnote?: string;
  onOpen: () => void;
  isLocked?: boolean;
  isTeacherView?: boolean;
  onEdit?: () => void;
  onTransfer?: () => void;
  onDelete?: () => void;
}) {
  const isActif = Boolean(url && url.trim() !== "");
  const isCours = variant === "cours";

  // Si verrouillé (visiteur non abonné), ne jamais charger l'aperçu réel Drive de la page 1 du cours privé
  const srcs = useMemo(() => {
    if (isLocked) return [];
    if (thumbnail && thumbnail.trim()) return getDriveImageUrls(thumbnail);
    if (url && extractDriveFileId(url)) return getDriveImageUrls(url);
    return [];
  }, [isLocked, thumbnail, url]);

  const [imgIdx, setImgIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleImgError = () => {
    if (imgIdx + 1 < srcs.length) setImgIdx((p) => p + 1);
    else setImgFailed(true);
  };

  return (
    <article
      role={isActif ? "button" : undefined}
      tabIndex={isActif ? 0 : undefined}
      onClick={() => isActif && onOpen()}
      onKeyDown={(e) => {
        if (isActif && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`group relative h-full bg-white dark:bg-[#0E1525] rounded-2xl border overflow-hidden flex flex-col transition-all duration-200 ${
        isActif ? "cursor-pointer hover:-translate-y-0.5" : "opacity-75"
      } ${
        isCours
          ? "border-slate-200/90 dark:border-slate-800 hover:border-[#162A4A]/50 dark:hover:border-purple-400/50 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(22,42,74,0.11)]"
          : "border-[#C6A15B]/35 dark:border-slate-800 hover:border-[#9A7828]/70 dark:hover:border-amber-400/50 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(154,120,40,0.11)]"
      }`}
    >
      {/* Boutons d'édition, copie/déplacement & suppression enseignant */}
      {isTeacherView && (onEdit || onTransfer || onDelete) && (
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-slate-950/85 backdrop-blur-md p-1 rounded-lg border border-white/10">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 rounded-md text-[#E3C789] hover:text-white hover:bg-[#9A7828] transition-colors cursor-pointer"
              title="Modifier ce document"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onTransfer && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTransfer();
              }}
              className="p-1 rounded-md text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors cursor-pointer"
              title="Copier ou déplacer vers une autre filière / chapitre"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Supprimer "${titre}" ?`)) onDelete();
              }}
              className="p-1 rounded-md text-red-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
              title="Supprimer ce document"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Aperçu réel A4 du document PDF (Google Drive) */}
      <div
        className={`relative w-full h-[215px] overflow-hidden border-b flex items-center justify-center py-3 px-4 ${
          isCours
            ? "bg-[#EEF1F7] dark:bg-[#0B1222] border-slate-200/80 dark:border-slate-800"
            : "bg-[#F8F3E6]/75 dark:bg-[#12131F] border-[#C6A15B]/20 dark:border-slate-800"
        }`}
      >
        {/* Feuille A4 encadrée avec ombre papier réaliste */}
        <div className="relative h-full aspect-[210/297] rounded-md overflow-hidden bg-white dark:bg-slate-900 border border-slate-300/85 dark:border-slate-700 shadow-[0_6px_18px_rgba(15,23,42,0.12)] group-hover:scale-[1.03] transition-transform duration-300">
          {srcs.length > 0 && !imgFailed ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={srcs[imgIdx]}
              alt={`Aperçu : ${titre}`}
              referrerPolicy="no-referrer"
              loading="eager"
              onLoad={() => setImgLoaded(true)}
              onError={handleImgError}
              className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : null}

          {/* Couverture académique élégante en secours si l'aperçu Drive n'est pas disponible */}
          {(!imgLoaded || imgFailed || srcs.length === 0) && (
            <div
              className={`absolute inset-0 flex flex-col justify-between p-2.5 text-left ${
                isCours
                  ? "bg-gradient-to-b from-white via-[#F7F9FC] to-[#EBF1F8] dark:from-[#0F172A] dark:to-[#162A4A]"
                  : "bg-gradient-to-b from-white via-[#FCF9F2] to-[#F4EBD4] dark:from-[#171520] dark:to-[#221D14]"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-700/80 pb-1.5">
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center ${
                    isCours
                      ? "bg-[#162A4A] text-white"
                      : "bg-[#9A7828] text-white"
                  }`}
                >
                  {isCours ? (
                    <FolioDocIcon className="w-3 h-3" />
                  ) : (
                    <SummarySheetIcon className="w-3 h-3" />
                  )}
                </span>
                <span className="text-[6.5px] font-mono font-semibold uppercase tracking-widest text-slate-400">
                  CPGE · PDF
                </span>
              </div>

              <div className="space-y-1.5 my-auto py-1">
                <div
                  className={`h-0.5 w-6 rounded-full ${
                    isCours ? "bg-[#162A4A]" : "bg-[#C6A15B]"
                  }`}
                />
                <div className="font-display text-[9.5px] font-bold text-slate-800 dark:text-slate-100 line-clamp-3 leading-snug">
                  {titre}
                </div>
                <div className="space-y-1 pt-1 opacity-45" aria-hidden="true">
                  <div className="h-[2.5px] w-full rounded-full bg-slate-300 dark:bg-slate-600" />
                  <div className="h-[2.5px] w-4/5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <div className="h-[2.5px] w-3/5 rounded-full bg-slate-300 dark:bg-slate-600" />
                </div>
              </div>

              <div className="text-[7px] font-mono text-slate-500 dark:text-slate-400 truncate border-t border-slate-200/80 dark:border-slate-700 pt-1">
                Pr. H. Eddams
              </div>
            </div>
          )}
        </div>

        {/* Badge discret en haut à gauche */}
        <span
          className={`absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider border backdrop-blur-xs ${
            isCours
              ? "bg-white/92 dark:bg-slate-950/85 text-[#162A4A] dark:text-blue-200 border-[#162A4A]/15 dark:border-blue-500/30"
              : "bg-white/92 dark:bg-slate-950/85 text-[#7D601E] dark:text-[#E3C789] border-[#C6A15B]/35 dark:border-amber-500/30"
          }`}
        >
          {isCours ? (
            <FolioDocIcon className="w-3 h-3" />
          ) : (
            <SummarySheetIcon className="w-3 h-3" />
          )}
          <span>{badgeText}</span>
        </span>

        {/* Pastille discrète d'ouverture ou cadenas si verrouillé */}
        {isActif && (
          isLocked ? (
            <span className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-amber-500/95 text-slate-950 shadow-sm">
              <Lock className="w-3 h-3" />
              <span>Abonnés</span>
            </span>
          ) : (
            <span className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-[#162A4A]/92 dark:bg-purple-600/95 text-white shadow-sm opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all">
              <Eye className="w-3 h-3" />
              <span>Lire PDF</span>
            </span>
          )
        )}
      </div>

      {/* Métadonnées propres sous l'aperçu A4 */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <h4 className="font-display text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#162A4A] dark:group-hover:text-purple-200 transition-colors">
            {titre}
          </h4>
          {sous && (
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
              {sous}
            </p>
          )}
        </div>

        <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[10.5px] text-slate-500 dark:text-slate-400">
          <span className="truncate">{footnote || chapTitre}</span>
          {isLocked ? (
            <span className="inline-flex items-center gap-1 font-bold shrink-0 text-amber-700 dark:text-amber-400">
              <Lock className="w-3 h-3" />
              <span>Déverrouiller</span>
            </span>
          ) : (
            <span
              className={`font-semibold shrink-0 ${
                isCours ? "text-[#162A4A] dark:text-purple-300" : "text-[#9A7828] dark:text-[#E3C789]"
              }`}
            >
              Ouvrir →
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// ── CARTE VIDÉO UNIFIÉE (GRILLE OU LISTE COMPACTE + TIROIR MULTI-PDF FLUIDE) ──
function UnifiedChapterVideoCard({
  vid,
  index,
  chapTitre,
  viewMode = "grid",
  isLocked = false,
  onRequireAccess,
  onOpenPdf,
  onOpenVideo,
  isTeacherView,
  onEdit,
  onDelete,
  onTransfer,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
  isDragging,
  isDragOver,
}: {
  vid: ChapterVideoItem;
  index: number;
  totalCount?: number;
  chapTitre: string;
  viewMode?: "grid" | "list";
  isLocked?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  onOpenPdf: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number) => void;
  onOpenVideo: (url: string, title: string) => void;
  isTeacherView?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onTransfer?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
}) {
  const titre = vid.titre || `Vidéo ${index + 1}`;
  const sous = vid.sous || "Replay de cours & résolution méthodique";
  const videoUrl = vid.video || "";
  const attachedPdfs: SessionSupportItem[] = useMemo(() => {
    const list: SessionSupportItem[] = [];
    if (vid.supports && Array.isArray(vid.supports)) {
      vid.supports.forEach((s) => {
        if (s && s.url && s.url.trim()) {
          list.push(s);
        }
      });
    }
    if (vid.support && vid.support.trim()) {
      const already = list.some((s) => s.url.trim() === vid.support!.trim());
      if (!already) {
        list.unshift({
          id: "support-legacy",
          titre: "Support PDF",
          url: vid.support.trim(),
        });
      }
    }
    return list;
  }, [vid.supports, vid.support]);

  const pdfDocsOptions: PdfDocOption[] = useMemo(
    () =>
      attachedPdfs.map((p, idx) => ({
        label: p.titre || `Support ${idx + 1}`,
        url: p.url,
      })),
    [attachedPdfs]
  );

  const hasVideo = Boolean(videoUrl && videoUrl.trim() !== "");
  const hasSupport = attachedPdfs.length > 0;
  const hasMultiplePdfs = attachedPdfs.length > 1;
  const firstSupportUrl = hasSupport ? attachedPdfs[0].url : "";

  const [pdfsDrawerOpen, setPdfsDrawerOpen] = useState(false);

  const thumbnailCandidates = useMemo(() => {
    const list: string[] = [];
    if (vid.thumbnail && vid.thumbnail.trim()) {
      list.push(vid.thumbnail.trim());
    }
    if (videoUrl) {
      const ytCandidates = getYoutubeThumbnailCandidates(videoUrl);
      list.push(...ytCandidates);
    }
    return list;
  }, [vid.thumbnail, videoUrl]);

  const [thumbIdx, setThumbIdx] = useState(0);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);

  const handleThumbError = () => {
    if (thumbIdx + 1 < thumbnailCandidates.length) {
      setThumbIdx((prev) => prev + 1);
    } else {
      setThumbFailed(true);
    }
  };

  const hasValidThumb = thumbnailCandidates.length > 0 && !thumbFailed;

  const teacherBar = isTeacherView ? (
    <div className="flex items-center gap-1 bg-slate-950/90 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg">
      <div
        className="cursor-grab active:cursor-grabbing p-1 rounded-lg text-purple-300 hover:text-white flex items-center gap-0.5 select-none"
        title="Glisser-déposer pour réordonner"
      >
        <GripVertical className="w-3.5 h-3.5" />
        <span className="text-[10px] font-mono font-bold">#{index + 1}</span>
      </div>
      {onMoveUp && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Déplacer précédent"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Déplacer suivant"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="p-1 rounded-lg text-purple-300 hover:text-white hover:bg-purple-600/60 transition-colors cursor-pointer"
          title="Modifier cette séance"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
      )}
      {onTransfer && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTransfer();
          }}
          className="p-1 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors cursor-pointer"
          title="Transférer vers un autre chapitre"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Confirmez-vous le retrait de la vidéo "${titre}" de ce chapitre ?`)) {
              onDelete();
            }
          }}
          className="p-1 rounded-lg text-red-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
          title="Retirer cette vidéo"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  ) : null;

  // ── MODE LISTE COMPACTE (style #cours-mp-w .v-list) ──
  if (viewMode === "list") {
    return (
      <article
        draggable={isTeacherView}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDrop={onDrop}
        className={`group rounded-xl bg-white dark:bg-[#0E1525] border transition-all ${
          isDragging
            ? "opacity-40 scale-[0.99] border-[#5B21B6] ring-2 ring-[#5B21B6]/40"
            : isDragOver
            ? "border-[#5B21B6] ring-2 ring-purple-400/40"
            : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="w-7 h-7 rounded-lg bg-[#F6F7FA] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[11px] font-display font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                  {titre}
                </h4>
                {vid.durationFormatted && (
                  <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                    {vid.durationFormatted}
                  </span>
                )}
                <VideoListProgressBadge url={vid.video} />
              </div>
              {sous && (
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {sous}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 shrink-0 self-end sm:self-auto">
            {attachedPdfs.length === 1 && (
              <button
                type="button"
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`${attachedPdfs[0].titre || "Support PDF"} : ${titre} — ${chapTitre}`, "cours")
                    : onOpenPdf(
                        attachedPdfs[0].url,
                        `${attachedPdfs[0].titre || "Support PDF"} : ${titre} — ${chapTitre}`
                      )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 hover:bg-[#dce7f4] dark:hover:bg-blue-900/60 border border-[#162A4A]/15 dark:border-blue-500/30 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Support PDF</span>
                {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />}
              </button>
            )}

            {hasMultiplePdfs && (
              <button
                type="button"
                aria-expanded={!isLocked && pdfsDrawerOpen}
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`Supports PDF (${attachedPdfs.length}) : ${titre} — ${chapTitre}`, "cours")
                    : setPdfsDrawerOpen((prev) => !prev)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 hover:bg-[#dce7f4] border border-[#162A4A]/15 dark:border-blue-500/30 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Supports ({attachedPdfs.length})</span>
                {isLocked ? (
                  <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${pdfsDrawerOpen ? "rotate-180" : ""}`}
                  />
                )}
              </button>
            )}

            {hasVideo && (
              <button
                type="button"
                onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[11.5px] font-semibold rounded-full bg-[#B82924] hover:bg-[#941D19] text-white transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Regarder</span>
                {isLocked && <Lock className="w-2.5 h-2.5 opacity-90" />}
              </button>
            )}

            {teacherBar}
          </div>
        </div>

        {/* Tiroir fluide multi-PDF */}
        {hasMultiplePdfs && (
          <div className="ps-drawer" data-open={pdfsDrawerOpen ? "true" : "false"} inert={!pdfsDrawerOpen}>
            <div className="ps-drawer-inner">
              <div className="px-3.5 pb-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-1.5 bg-[#FAFBFD] dark:bg-[#0A101E]">
                {attachedPdfs.map((pdf, pIdx) => (
                  <button
                    key={pdf.id || pIdx}
                    type="button"
                    onClick={() =>
                      onOpenPdf(pdf.url, `${titre} — ${chapTitre}`, pdfDocsOptions, pIdx)
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 hover:border-[#162A4A] dark:hover:border-purple-400 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3 h-3 text-[#162A4A] dark:text-purple-300" />
                    <span className="truncate max-w-[180px]">{pdf.titre || `Support ${pIdx + 1}`}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  // ── MODE GRILLE MINIMALISTE 16:9 ──
  return (
    <article
      draggable={isTeacherView}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDrop={onDrop}
      className={`group relative bg-white dark:bg-[#0E1525] border rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] transition-all duration-200 flex flex-col justify-between ${
        isDragging
          ? "opacity-40 scale-95 border-[#5B21B6] ring-2 ring-[#5B21B6]"
          : isDragOver
          ? "border-[#5B21B6] ring-4 ring-purple-400/40 scale-[1.01]"
          : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-purple-500/40 hover:-translate-y-0.5"
      }`}
    >
      {/* Barre d'actions Enseignant/Admin */}
      {teacherBar && <div className="absolute top-2 right-2 z-20">{teacherBar}</div>}

      {/* Vignette 16:9 */}
      {hasVideo ? (
        <div
          className="relative w-full aspect-video bg-slate-900 overflow-hidden cursor-pointer select-none"
          onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
          title={`Regarder : ${titre}`}
        >
          {hasValidThumb ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={thumbnailCandidates[thumbIdx]}
              className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
                thumbLoaded ? "opacity-100" : "opacity-0"
              }`}
              src={thumbnailCandidates[thumbIdx]}
              alt={titre}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={() => setThumbLoaded(true)}
              onError={handleThumbError}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1224] via-[#162A4A] to-[#1E1438] flex flex-col items-center justify-center p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white/85 mb-2">
                <Film className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-white line-clamp-1 max-w-[85%]">
                {titre}
              </span>
            </div>
          )}

          {/* Scrim minimaliste & Play centré */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent flex flex-col justify-between p-2.5 pointer-events-none">
            <div className="flex items-center justify-between gap-1 w-full">
              {vid.badge ? (
                <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-950/75 text-white/95 backdrop-blur-xs border border-white/15">
                  {vid.badge}
                </span>
              ) : (
                <span />
              )}
              {isLocked && (
                <span className="inline-flex items-center gap-1 text-[9.5px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500/95 text-slate-950 shadow-xs">
                  <Lock className="w-2.5 h-2.5" />
                  Abonnés
                </span>
              )}
            </div>

            <div className="self-center w-11 h-11 rounded-full bg-[#B82924]/95 group-hover:bg-[#941D19] group-hover:scale-105 flex items-center justify-center text-white shadow-lg transition-all pointer-events-auto">
              <PlayCircle className="w-6 h-6" />
            </div>

            <div className="flex items-center justify-between text-[10px] text-white/90 font-medium">
              <span className="truncate max-w-[60%] opacity-90">{chapTitre}</span>
              <div className="flex items-center gap-1 shrink-0">
                <VideoListProgressBadge url={vid.video} variant="overlay" />
                {vid.durationFormatted && (
                  <span className="bg-black/75 px-1.5 py-0.5 rounded font-mono text-[9.5px] text-white/95">
                    {vid.durationFormatted}
                  </span>
                )}
              </div>
            </div>
          </div>
          <VideoThumbnailProgress url={vid.video} />
        </div>
      ) : hasSupport ? (
        <div
          className="relative w-full aspect-video bg-gradient-to-br from-[#162A4A] to-[#223E6B] flex flex-col items-center justify-center p-3 cursor-pointer text-white"
          onClick={() => onOpenPdf(firstSupportUrl, `Support : ${titre} — ${chapTitre}`, pdfDocsOptions, 0)}
        >
          <FileText className="w-7 h-7 mb-1.5 opacity-90" />
          <span className="text-[10.5px] font-semibold tracking-wider uppercase">
            {attachedPdfs[0]?.titre || "Support de Cours PDF"}
          </span>
        </div>
      ) : null}

      {/* Corps de carte épuré */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <h4 className="font-display text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
            {titre}
          </h4>
          {sous && (
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {sous}
            </p>
          )}
        </div>

        {/* Actions + Tiroir multi-PDF */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {attachedPdfs.length === 1 && (
              <button
                type="button"
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`${attachedPdfs[0].titre || "Support PDF"} : ${titre} — ${chapTitre}`, "cours")
                    : onOpenPdf(
                        attachedPdfs[0].url,
                        `${attachedPdfs[0].titre || "Support PDF"} : ${titre} — ${chapTitre}`
                      )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 hover:bg-[#dce7f4] dark:hover:bg-blue-900/60 border border-[#162A4A]/15 dark:border-blue-500/30 transition-colors cursor-pointer"
                title={attachedPdfs[0].titre || "Support PDF"}
              >
                <FileText className="w-3 h-3" />
                <span className="truncate max-w-[110px]">
                  {attachedPdfs[0].titre || "Support PDF"}
                </span>
                {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            )}

            {hasMultiplePdfs && (
              <button
                type="button"
                aria-expanded={!isLocked && pdfsDrawerOpen}
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`Supports PDF (${attachedPdfs.length}) : ${titre} — ${chapTitre}`, "cours")
                    : setPdfsDrawerOpen((prev) => !prev)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 hover:bg-[#dce7f4] border border-[#162A4A]/15 dark:border-blue-500/30 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Supports ({attachedPdfs.length})</span>
                {isLocked ? (
                  <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${pdfsDrawerOpen ? "rotate-180" : ""}`}
                  />
                )}
              </button>
            )}

            {hasVideo && (
              <button
                type="button"
                onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
                className="inline-flex items-center gap-1 px-3 py-1 text-[11.5px] font-semibold rounded-full bg-[#B82924] hover:bg-[#941D19] text-white transition-colors cursor-pointer ml-auto"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Regarder</span>
                {isLocked && <Lock className="w-2.5 h-2.5 opacity-90" />}
              </button>
            )}
          </div>

          {hasMultiplePdfs && (
            <div className="ps-drawer" data-open={pdfsDrawerOpen ? "true" : "false"} inert={!pdfsDrawerOpen}>
              <div className="ps-drawer-inner">
                <div className="pt-1.5 flex flex-col gap-1">
                  {attachedPdfs.map((pdf, pIdx) => (
                    <button
                      key={pdf.id || pIdx}
                      type="button"
                      onClick={() =>
                        onOpenPdf(pdf.url, `${titre} — ${chapTitre}`, pdfDocsOptions, pIdx)
                      }
                      className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium bg-[#F6F7FA] dark:bg-slate-900 hover:bg-[#EBF1F8] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <FileText className="w-3 h-3 text-[#162A4A] dark:text-purple-300 shrink-0" />
                        <span className="truncate">{pdf.titre || `Support PDF ${pIdx + 1}`}</span>
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// ── CARTE EXTRAIT DE CONCOURS & PROBLÈME TYPE (ACCENT OR PRESTIGE SOBRE) ──
function ConcoursExtractCard({
  vid,
  index,
  chapTitre,
  viewMode = "grid",
  isLocked = false,
  onRequireAccess,
  onOpenPdf,
  onOpenVideo,
  isTeacherView,
  onEdit,
  onDelete,
  onTransfer,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
  isDragging,
  isDragOver,
}: {
  vid: ChapterVideoItem;
  index: number;
  totalCount?: number;
  chapTitre: string;
  viewMode?: "grid" | "list";
  isLocked?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  onOpenPdf?: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number) => void;
  onOpenVideo: (url: string, title: string) => void;
  isTeacherView?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onTransfer?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
}) {
  const titre = vid.titre;
  const sous = vid.sous || "Extrait de Concours CPGE";
  const videoUrl = vid.video || "";
  const hasVideo = Boolean(videoUrl && videoUrl.trim() !== "");

  const attachedPdfs: SessionSupportItem[] = useMemo(() => {
    const list: SessionSupportItem[] = [];
    if (vid.supports && Array.isArray(vid.supports)) {
      vid.supports.forEach((s) => {
        if (s && s.url && s.url.trim()) {
          list.push(s);
        }
      });
    }
    if (vid.support && vid.support.trim()) {
      const already = list.some((s) => s.url.trim() === vid.support!.trim());
      if (!already) {
        list.unshift({
          id: "support-concours-legacy",
          titre: "Support PDF",
          url: vid.support.trim(),
        });
      }
    }
    return list;
  }, [vid.supports, vid.support]);

  const pdfDocsOptions: PdfDocOption[] = useMemo(
    () =>
      attachedPdfs.map((p, idx) => ({
        label: p.titre || `Sujet / Corrigé ${idx + 1}`,
        url: p.url,
      })),
    [attachedPdfs]
  );

  const hasMultiplePdfs = attachedPdfs.length > 1;
  const [pdfsDrawerOpen, setPdfsDrawerOpen] = useState(false);

  const thumbnailCandidates = useMemo(() => {
    const list: string[] = [];
    if (vid.thumbnail && vid.thumbnail.trim()) {
      list.push(vid.thumbnail.trim());
    }
    if (videoUrl) {
      const ytCandidates = getYoutubeThumbnailCandidates(videoUrl);
      list.push(...ytCandidates);
    }
    return list;
  }, [vid.thumbnail, videoUrl]);

  const [thumbIdx, setThumbIdx] = useState(0);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);

  const handleThumbError = () => {
    if (thumbIdx + 1 < thumbnailCandidates.length) {
      setThumbIdx((prev) => prev + 1);
    } else {
      setThumbFailed(true);
    }
  };

  const hasValidThumb = thumbnailCandidates.length > 0 && !thumbFailed;

  const teacherBar = isTeacherView ? (
    <div className="flex items-center gap-1 bg-slate-950/90 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg">
      <div
        className="cursor-grab active:cursor-grabbing p-1 rounded-lg text-[#E3C789] hover:text-white flex items-center gap-0.5 select-none"
        title="Glisser-déposer pour réordonner"
      >
        <GripVertical className="w-3.5 h-3.5" />
        <span className="text-[10px] font-mono font-bold">#{index + 1}</span>
      </div>
      {onMoveUp && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Déplacer précédent"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Déplacer suivant"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="p-1 rounded-lg text-[#E3C789] hover:text-white hover:bg-amber-600/50 transition-colors cursor-pointer"
          title="Modifier cet extrait"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
      )}
      {onTransfer && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTransfer();
          }}
          className="p-1 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors cursor-pointer"
          title="Transférer cet extrait"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Confirmez-vous le retrait de cet extrait de concours "${titre}" de ce chapitre ?`)) {
              onDelete();
            }
          }}
          className="p-1 rounded-lg text-red-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
          title="Retirer cet extrait"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  ) : null;

  if (viewMode === "list") {
    return (
      <article
        draggable={isTeacherView}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDrop={onDrop}
        className={`group rounded-xl bg-white dark:bg-[#0E1525] border transition-all ${
          isDragging
            ? "opacity-40 scale-[0.99] border-[#9A7828] ring-2 ring-[#C6A15B]/50"
            : isDragOver
            ? "border-[#9A7828] ring-2 ring-[#C6A15B]/50"
            : "border-[#C6A15B]/35 dark:border-amber-500/25 hover:border-[#9A7828]/60"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="w-7 h-7 rounded-lg bg-[#F8F3E6] dark:bg-amber-950/50 border border-[#C6A15B]/35 text-[#7D601E] dark:text-[#E3C789] flex items-center justify-center shrink-0">
              <Trophy className="w-3.5 h-3.5" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                  {titre}
                </h4>
                {vid.badge && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F8F3E6] dark:bg-amber-950/50 text-[#7D601E] dark:text-[#E3C789] border border-[#C6A15B]/30">
                    {vid.badge}
                  </span>
                )}
              </div>
              {sous && (
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {sous}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 shrink-0 self-end sm:self-auto">
            {attachedPdfs.length === 1 && onOpenPdf && (
              <button
                type="button"
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`${attachedPdfs[0].titre || "Support Concours"} : ${titre} — ${chapTitre}`, "concours")
                    : onOpenPdf(
                        attachedPdfs[0].url,
                        `${attachedPdfs[0].titre || "Support Concours"} : ${titre} — ${chapTitre}`
                      )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] hover:bg-[#efe6cf] border border-[#C6A15B]/35 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Sujet / Corrigé</span>
                {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />}
              </button>
            )}

            {hasMultiplePdfs && onOpenPdf && (
              <button
                type="button"
                aria-expanded={!isLocked && pdfsDrawerOpen}
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`Documents Concours (${attachedPdfs.length}) : ${titre} — ${chapTitre}`, "concours")
                    : setPdfsDrawerOpen((prev) => !prev)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] border border-[#C6A15B]/35 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Docs ({attachedPdfs.length})</span>
                {isLocked ? (
                  <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${pdfsDrawerOpen ? "rotate-180" : ""}`}
                  />
                )}
              </button>
            )}

            {hasVideo && (
              <button
                type="button"
                onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[11.5px] font-semibold rounded-full bg-[#9A7828] hover:bg-[#7D601E] text-white transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Corrigé vidéo</span>
                {isLocked && <Lock className="w-2.5 h-2.5 opacity-90" />}
              </button>
            )}

            {teacherBar}
          </div>
        </div>

        {hasMultiplePdfs && onOpenPdf && (
          <div className="ps-drawer" data-open={pdfsDrawerOpen ? "true" : "false"} inert={!pdfsDrawerOpen}>
            <div className="ps-drawer-inner">
              <div className="px-3.5 pb-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-[#FAFBFD] dark:bg-[#0A101E]">
                {attachedPdfs.map((pdf, pIdx) => (
                  <button
                    key={pdf.id || pIdx}
                    type="button"
                    onClick={() =>
                      onOpenPdf(pdf.url, `${titre} — ${chapTitre}`, pdfDocsOptions, pIdx)
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-[#C6A15B]/35 hover:border-[#9A7828] transition-colors cursor-pointer"
                  >
                    <FileText className="w-3 h-3 text-[#9A7828]" />
                    <span className="truncate max-w-[180px]">{pdf.titre || `Document ${pIdx + 1}`}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  return (
    <article
      draggable={isTeacherView}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDrop={onDrop}
      className={`group relative bg-white dark:bg-[#0E1525] border rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] transition-all duration-200 flex flex-col justify-between ${
        isDragging
          ? "opacity-40 scale-95 border-[#9A7828] ring-2 ring-[#C6A15B]"
          : isDragOver
          ? "border-[#9A7828] ring-4 ring-[#C6A15B]/40 scale-[1.01]"
          : "border-[#C6A15B]/35 dark:border-amber-500/25 hover:border-[#9A7828]/70 hover:-translate-y-0.5"
      }`}
    >
      {teacherBar && <div className="absolute top-2 right-2 z-20">{teacherBar}</div>}

      {hasVideo && (
        <div
          className="relative w-full aspect-video bg-slate-900 overflow-hidden cursor-pointer select-none"
          onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
          title={`Résolution Concours : ${titre}`}
        >
          {hasValidThumb ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={thumbnailCandidates[thumbIdx]}
              className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
                thumbLoaded ? "opacity-100" : "opacity-0"
              }`}
              src={thumbnailCandidates[thumbIdx]}
              alt={titre}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={() => setThumbLoaded(true)}
              onError={handleThumbError}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#120e1c] via-[#1b182e] to-[#0f172a] flex flex-col items-center justify-center p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-[#C6A15B]/15 border border-[#C6A15B]/35 flex items-center justify-center text-[#E3C789] mb-2">
                <Trophy className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-white line-clamp-1 max-w-[85%]">
                {titre}
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex flex-col justify-between p-2.5 pointer-events-none">
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-950/80 text-[#E3C789] border border-[#C6A15B]/40 backdrop-blur-xs">
                <Trophy className="w-2.5 h-2.5" />
                {vid.badge || "Concours"}
              </span>
              {isLocked && (
                <span className="inline-flex items-center gap-1 text-[9.5px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500/95 text-slate-950 shadow-xs">
                  <Lock className="w-2.5 h-2.5" />
                  Abonnés
                </span>
              )}
            </div>

            <div className="self-center w-11 h-11 rounded-full bg-[#9A7828]/95 group-hover:bg-[#7D601E] group-hover:scale-105 flex items-center justify-center text-white shadow-lg transition-all pointer-events-auto">
              <PlayCircle className="w-6 h-6" />
            </div>

            <div className="flex items-center justify-between text-[10px] text-white/90 font-medium">
              <span className="truncate max-w-[60%] text-[#E3C789]">{chapTitre}</span>
              <div className="flex items-center gap-1 shrink-0">
                <VideoListProgressBadge url={vid.video} variant="overlay" />
                {vid.durationFormatted && (
                  <span className="bg-black/75 px-1.5 py-0.5 rounded font-mono text-[9.5px] text-white">
                    {vid.durationFormatted}
                  </span>
                )}
              </div>
            </div>
          </div>
          <VideoThumbnailProgress url={vid.video} />
        </div>
      )}

      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <h4 className="font-display text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
            {titre}
          </h4>
          {sous && (
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {sous}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {attachedPdfs.length === 1 && onOpenPdf && (
              <button
                type="button"
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`${attachedPdfs[0].titre || "Support Concours"} : ${titre} — ${chapTitre}`, "concours")
                    : onOpenPdf(
                        attachedPdfs[0].url,
                        `${attachedPdfs[0].titre || "Support Concours"} : ${titre} — ${chapTitre}`
                      )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] hover:bg-[#efe6cf] border border-[#C6A15B]/35 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span className="truncate max-w-[115px]">{attachedPdfs[0].titre || "Sujet / Corrigé"}</span>
                {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            )}

            {hasMultiplePdfs && onOpenPdf && (
              <button
                type="button"
                aria-expanded={!isLocked && pdfsDrawerOpen}
                onClick={() =>
                  isLocked
                    ? onRequireAccess?.(`Documents Concours (${attachedPdfs.length}) : ${titre} — ${chapTitre}`, "concours")
                    : setPdfsDrawerOpen((prev) => !prev)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] border border-[#C6A15B]/35 transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Docs ({attachedPdfs.length})</span>
                {isLocked ? (
                  <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${pdfsDrawerOpen ? "rotate-180" : ""}`}
                  />
                )}
              </button>
            )}

            {hasVideo && (
              <button
                type="button"
                onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
                className="inline-flex items-center gap-1 px-3 py-1 text-[11.5px] font-semibold rounded-full bg-[#9A7828] hover:bg-[#7D601E] text-white transition-colors cursor-pointer ml-auto"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Corrigé</span>
                {isLocked && <Lock className="w-2.5 h-2.5 opacity-90" />}
              </button>
            )}
          </div>

          {hasMultiplePdfs && onOpenPdf && (
            <div className="ps-drawer" data-open={pdfsDrawerOpen ? "true" : "false"} inert={!pdfsDrawerOpen}>
              <div className="ps-drawer-inner">
                <div className="pt-1.5 flex flex-col gap-1">
                  {attachedPdfs.map((pdf, pIdx) => (
                    <button
                      key={pdf.id || pIdx}
                      type="button"
                      onClick={() =>
                        onOpenPdf(pdf.url, `${titre} — ${chapTitre}`, pdfDocsOptions, pIdx)
                      }
                      className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium bg-[#F6F7FA] dark:bg-slate-900 hover:bg-[#F8F3E6] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-[#C6A15B]/30 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <FileText className="w-3 h-3 text-[#9A7828] shrink-0" />
                        <span className="truncate">{pdf.titre || `Document ${pIdx + 1}`}</span>
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// ── 1. Carte Séance de cours & Replay Vidéo (Colonne Gauche) ──
function CourseSessionCard({
  seance,
  index,
  chapTitre,
  onOpenPdf,
  onOpenVideo,
  isTeacherView,
  onEdit,
  onDelete,
}: {
  seance: CourseSession;
  index: number;
  chapTitre: string;
  onOpenPdf: (url: string, title: string) => void;
  onOpenVideo: (url: string, title: string) => void;
  isTeacherView?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const titre = seance.titre || `Séance ${index + 1}`;
  const sous = seance.sous || "Théorie & Replay interactif";
  const videoUrl = seance.video || "";
  const supportUrl = seance.support || "";
  const hasVideo = Boolean(videoUrl && videoUrl.trim() !== "");
  const hasSupport = Boolean(supportUrl && supportUrl.trim() !== "");

  // Héritage intelligent de la miniature de la vidéo (Miniature perso -> YouTube maxres -> YouTube hq -> YouTube mq)
  const thumbnailCandidates = useMemo(() => {
    const list: string[] = [];
    if (seance.thumbnail && seance.thumbnail.trim()) {
      list.push(seance.thumbnail.trim());
    }
    if (videoUrl) {
      const ytCandidates = getYoutubeThumbnailCandidates(videoUrl);
      list.push(...ytCandidates);
    }
    return list;
  }, [seance.thumbnail, videoUrl]);

  const [thumbIdx, setThumbIdx] = useState(0);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);

  const handleThumbError = () => {
    if (thumbIdx + 1 < thumbnailCandidates.length) {
      setThumbIdx((prev) => prev + 1);
    } else {
      setThumbFailed(true);
    }
  };

  const hasValidThumb = thumbnailCandidates.length > 0 && !thumbFailed;

  return (
    <article className="group relative bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-500/40 transition-all flex flex-col justify-between">
      {/* Boutons d'édition & suppression enseignant */}
      {isTeacherView && (
        <div className="absolute top-2 right-2 z-20 flex items-center gap-1.5">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1.5 rounded-lg bg-purple-700/90 hover:bg-purple-800 text-white shadow-xs transition-all cursor-pointer"
              title="Modifier le lien vidéo ou le support PDF"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Supprimer la séance "${titre}" ?`)) onDelete();
              }}
              className="p-1.5 rounded-lg bg-red-600/90 hover:bg-red-700 text-white shadow-xs transition-all cursor-pointer"
              title="Supprimer cette séance"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Vignette Vidéo / Support avec Héritage Miniature */}
      {hasVideo ? (
        <div
          className="relative w-full aspect-video bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 overflow-hidden cursor-pointer select-none"
          onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
          title={`Regarder : ${titre}`}
        >
          {hasValidThumb ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={thumbnailCandidates[thumbIdx]}
              className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
                thumbLoaded ? "opacity-100" : "opacity-0"
              }`}
              src={thumbnailCandidates[thumbIdx]}
              alt={titre}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={() => setThumbLoaded(true)}
              onError={handleThumbError}
            />
          ) : (
            /* Fallback Visuel Haute Qualité CPGE (Zéro icône cassée) */
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a1024] via-[#121b36] to-[#1c1236] flex flex-col items-center justify-center p-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300 mb-2 shadow-inner">
                <Atom className="w-6 h-6 animate-pulse text-purple-400" />
              </div>
              <span className="text-xs font-bold text-white line-clamp-1 max-w-[85%] drop-shadow-xs">
                {titre}
              </span>
              <span className="text-[10px] text-purple-300/90 font-mono mt-0.5">
                Replay HD · Physique-Chimie CPGE
              </span>
            </div>
          )}

          {/* Calque Sombre & Badge & Bouton Play */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex flex-col justify-between p-2.5 sm:p-3 pointer-events-none">
            <span className="self-end inline-flex items-center gap-1 text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-xs">
              <Lock className="w-2.5 h-2.5" />
              ESPACE MEMBRE
            </span>
            <div className="self-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-red-600/90 group-hover:bg-red-600 group-hover:scale-110 flex items-center justify-center text-white shadow-xl shadow-red-950/50 transition-all">
              <PlayCircle className="w-7 h-7" />
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/90 font-medium">
              <span className="truncate max-w-[75%] drop-shadow-xs">{chapTitre}</span>
              <span className="bg-black/60 px-1.5 py-0.5 rounded font-mono text-[9px] text-purple-200">Replay 4K</span>
            </div>
          </div>
        </div>
      ) : hasSupport ? (
        <div
          className="relative w-full aspect-video bg-gradient-to-br from-indigo-900 to-purple-950 flex flex-col items-center justify-center p-3 cursor-pointer text-indigo-100"
          onClick={() => onOpenPdf(supportUrl, `Support : ${titre} — ${chapTitre}`)}
        >
          <FileText className="w-7 h-7 mb-1 opacity-90 text-indigo-300" />
          <span className="text-[10px] font-bold tracking-wider uppercase text-indigo-100">
            Support de Cours PDF
          </span>
        </div>
      ) : null}

      {/* Informations de la séance */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
            {titre}
          </h4>
          {sous && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
              {sous}
            </p>
          )}
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          {hasSupport && (
            <button
              type="button"
              onClick={() => onOpenPdf(supportUrl, `Support : ${titre} — ${chapTitre}`)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-500/30 transition-colors cursor-pointer"
            >
              <FileText className="w-3 h-3" />
              <span>Support PDF</span>
            </button>
          )}

          {hasVideo && (
            <button
              type="button"
              onClick={() => onOpenVideo(videoUrl, `${titre} — ${chapTitre}`)}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer ml-auto shadow-2xs"
            >
              <PlayCircle className="w-3 h-3" />
              <span>Regarder</span>
              <Lock className="w-2.5 h-2.5 ml-0.5 opacity-80" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

// ── 2. Carte Fiche de Synthèse (délègue à ChapterDocumentPreviewCard pour symétrie totale avec le Cours) ──
function CourseFicheCard({
  fiche,
  chapTitre,
  onOpenPdf,
  docBundle,
  docIndex,
  isLocked = false,
  onRequireAccess,
  isTeacherView,
  onEdit,
  onTransfer,
  onDelete,
}: {
  fiche: CourseFiche;
  chapTitre: string;
  onOpenPdf: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number) => void;
  docBundle?: PdfDocOption[];
  docIndex?: number;
  isLocked?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  isTeacherView?: boolean;
  onEdit?: () => void;
  onTransfer?: () => void;
  onDelete?: () => void;
}) {
  return (
    <ChapterDocumentPreviewCard
      variant="resume"
      titre={fiche.titre}
      sous={fiche.sous || "Fiche de résumé & formulaire"}
      url={fiche.url}
      thumbnail={fiche.thumbnail}
      chapTitre={chapTitre}
      badgeText="Fiche Résumé"
      footnote="Synthèse & méthodes"
      isLocked={isLocked}
      onOpen={() => {
        if (isLocked) {
          onRequireAccess?.(`${fiche.titre} — ${chapTitre}`, "cours");
          return;
        }
        if (docBundle && docBundle.length > 1 && docIndex !== undefined) {
          onOpenPdf(fiche.url, `${chapTitre}`, docBundle, docIndex);
        } else {
          onOpenPdf(fiche.url, `${fiche.titre} — ${chapTitre}`);
        }
      }}
      isTeacherView={isTeacherView}
      onEdit={onEdit}
      onTransfer={onTransfer}
      onDelete={onDelete}
    />
  );
}

// ── 3. Ligne TD & Devoirs Libres (Minimaliste + Tiroir Fluide Multi-Corrigés) ──
function CourseExerciseLine({
  item,
  index,
  chapTitre,
  isLocked = false,
  onRequireAccess,
  onOpenPdf,
  onOpenVideo,
  isTeacherView,
  onTransfer,
  onDelete,
  domId,
  isHighlighted = false,
}: {
  item: CourseExercise;
  index: number;
  chapTitre: string;
  isLocked?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  onOpenPdf: (url: string, title: string, docs?: PdfDocOption[], initialIndex?: number) => void;
  onOpenVideo: (url: string, title: string) => void;
  isTeacherView?: boolean;
  onTransfer?: () => void;
  onDelete?: () => void;
  domId?: string;
  isHighlighted?: boolean;
}) {
  const titre = item.titre || `Exercice ${index + 1}`;
  const sous = item.sous || "";
  const enonceUrl = item.enonce || "";
  const videoUrl = item.video || "";

  const corrigesList: CorrigeItem[] = useMemo(() => {
    if (item.corriges && item.corriges.length > 0) {
      return item.corriges.filter((c: CorrigeItem) => c.url && c.url.trim() !== "");
    }
    if (item.correction && item.correction.trim() !== "") {
      return [
        {
          id: "corr-legacy",
          titre: "Corrigé PDF",
          url: item.correction,
          type: "pdf" as const,
        },
      ];
    }
    return [];
  }, [item.corriges, item.correction]);

  // Liste combinée PDF pour le sélecteur multi-documents du lecteur <dialog>
  const pdfDocBundle: PdfDocOption[] = useMemo(() => {
    const docs: PdfDocOption[] = [];
    if (enonceUrl) {
      docs.push({ label: "Énoncé", url: enonceUrl });
    }
    corrigesList.forEach((c, idx) => {
      if (c.type !== "video") {
        docs.push({ label: c.titre || `Corrigé ${idx + 1}`, url: c.url });
      }
    });
    return docs;
  }, [enonceUrl, corrigesList]);

  const hasMultipleCorriges = corrigesList.length > 1;
  const [corrDrawerOpen, setCorrDrawerOpen] = useState(false);

  const openPdfWithBundle = (targetUrl: string, fallbackTitle: string) => {
    const idx = pdfDocBundle.findIndex((d) => d.url === targetUrl);
    if (pdfDocBundle.length > 1 && idx !== -1) {
      onOpenPdf(targetUrl, `${titre} — ${chapTitre}`, pdfDocBundle, idx);
    } else {
      onOpenPdf(targetUrl, fallbackTitle);
    }
  };

  return (
    <div
      id={domId}
      className={`scroll-mt-28 rounded-xl border transition-all overflow-hidden ${
        isHighlighted
          ? "ps-ai-spotlight bg-[#FAF7FF] dark:bg-purple-950/35 border-[#5B21B6]"
          : "bg-white dark:bg-[#0E1525] border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-purple-500/40"
      }`}
    >
      {isHighlighted && (
        <div className="px-3.5 py-1.5 bg-gradient-to-r from-[#162A4A] via-[#3B1F7A] to-[#5B21B6] text-white text-[11px] font-semibold flex items-center justify-between gap-2">
          <span>Indiqué par le Tuteur IA — Cliquez sur « Énoncé » ou « Corrigé » pour l&apos;ouvrir</span>
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#E3C789] text-[#162A4A] font-bold text-[10px]">
            À ouvrir
          </span>
        </div>
      )}
      <div className="p-3.5 sm:px-4 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Côté Gauche : Numéro + Titre + Sous-titre */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#F6F7FA] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[#162A4A] dark:text-purple-300 flex items-center justify-center shrink-0 font-display font-bold text-xs tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {titre}
            </h4>
            {sous && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {sous}
              </p>
            )}
          </div>
        </div>

        {/* Côté Droit : Énoncé, Corrigé unique ou Tiroir Multi-Corrigés, Vidéo */}
        <div className="flex items-center flex-wrap gap-1.5 shrink-0 self-end md:self-auto">
          {enonceUrl && (
            <button
              type="button"
              onClick={() =>
                isLocked
                  ? onRequireAccess?.(`Énoncé : ${titre} — ${chapTitre}`, "td")
                  : openPdfWithBundle(enonceUrl, `Énoncé : ${titre} — ${chapTitre}`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 hover:bg-[#dce7f4] dark:hover:bg-blue-900/60 border border-[#162A4A]/15 dark:border-blue-500/30 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Énoncé</span>
              {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />}
            </button>
          )}

          {corrigesList.length === 1 && (
            <button
              type="button"
              onClick={() =>
                isLocked
                  ? onRequireAccess?.(
                      `${corrigesList[0].titre || "Corrigé"} : ${titre} — ${chapTitre}`,
                      corrigesList[0].type === "video" ? "video" : "td"
                    )
                  : corrigesList[0].type === "video"
                  ? onOpenVideo(corrigesList[0].url, `${corrigesList[0].titre} : ${titre} — ${chapTitre}`)
                  : openPdfWithBundle(corrigesList[0].url, `${corrigesList[0].titre} : ${titre} — ${chapTitre}`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#EAF5EF] dark:bg-emerald-950/60 text-[#1E6B47] dark:text-emerald-300 hover:bg-[#daf0e4] dark:hover:bg-emerald-900/60 border border-[#1E6B47]/20 dark:border-emerald-500/30 transition-colors cursor-pointer"
            >
              {corrigesList[0].type === "video" ? (
                <PlayCircle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{corrigesList[0].titre || "Corrigé"}</span>
              {isLocked && <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />}
            </button>
          )}

          {hasMultipleCorriges && (
            <button
              type="button"
              aria-expanded={!isLocked && corrDrawerOpen}
              onClick={() =>
                isLocked
                  ? onRequireAccess?.(`Corrigés (${corrigesList.length}) : ${titre} — ${chapTitre}`, "td")
                  : setCorrDrawerOpen((prev) => !prev)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#EAF5EF] dark:bg-emerald-950/60 text-[#1E6B47] dark:text-emerald-300 hover:bg-[#daf0e4] dark:hover:bg-emerald-900/60 border border-[#1E6B47]/20 dark:border-emerald-500/30 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Corrigés ({corrigesList.length})</span>
              {isLocked ? (
                <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
              ) : (
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${corrDrawerOpen ? "rotate-180" : ""}`}
                />
              )}
            </button>
          )}

          {videoUrl && (
            <button
              type="button"
              onClick={() => onOpenVideo(videoUrl, `Vidéo : ${titre} — ${chapTitre}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#B82924] hover:bg-[#941D19] text-white transition-colors cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Vidéo</span>
              {isLocked && <Lock className="w-2.5 h-2.5 opacity-90" />}
            </button>
          )}

          {isTeacherView && onTransfer && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTransfer();
              }}
              className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors cursor-pointer ml-1"
              title="Copier ou déplacer ce TD vers une autre filière / chapitre"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          )}

          {isTeacherView && onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Supprimer le TD "${titre}" ?`)) onDelete();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer ml-1"
              title="Supprimer ce TD"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tiroir fluide multi-corrigés (0fr -> 1fr) */}
      {hasMultipleCorriges && !isLocked && (
        <div className="ps-drawer" data-open={corrDrawerOpen ? "true" : "false"} inert={!corrDrawerOpen}>
          <div className="ps-drawer-inner">
            <div className="px-4 pb-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 bg-[#FAFBFD] dark:bg-[#0A101E] flex flex-wrap items-center gap-2">
              {corrigesList.map((corr: CorrigeItem, cIdx: number) => (
                <button
                  key={corr.id || cIdx}
                  type="button"
                  onClick={() =>
                    corr.type === "video"
                      ? onOpenVideo(corr.url, `${corr.titre} : ${titre} — ${chapTitre}`)
                      : openPdfWithBundle(corr.url, `${corr.titre} : ${titre} — ${chapTitre}`)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 text-[#1E6B47] dark:text-emerald-300 border border-[#1E6B47]/20 dark:border-emerald-500/30 hover:border-[#1E6B47] transition-colors cursor-pointer"
                >
                  {corr.type === "video" ? (
                    <PlayCircle className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{corr.titre || `Corrigé ${cIdx + 1}`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CoursesWidget({
  hasAccess = false,
  onRequireAccess,
  onOpenPdf,
  onOpenFreePdf,
  onOpenVideo,
  initialNiveau,
  initialChapterId = null,
  initialTdId = null,
  initialDocKind = null,
  initialDocId = null,
  initialDocPage = null,
  focusToken = "",
  onSelectNiveau,
}: CoursesWidgetProps) {
  const {
    courses,
    chapterOrderByLevel,
    updateSession,
    deleteSession,
    removeVideo,
    reorderVideos,
    restoreVideos,
    transferVideo,
    deleteExercise,
    deleteFiche,
    removeChapter,
    reorderChapters,
    trackId,
    setTrackId,
  } = useCourses();

  // Filière dont le contenu est affiché : TOUJOURS celle du contexte (URL/profil),
  // jamais un repli sur un catalogue global (isolation stricte par filière).
  const activeTrackId: TrackId = trackId || DEFAULT_TRACK;

  // Programme officiel isolé par filière (chargement dynamique de la seule filière active)
  const [programmesByTrack, setProgrammesByTrack] = useState<
    Partial<Record<TrackId, TrackProgrammeMap>>
  >({});
  const trackProgrammes =
    programmesByTrack[activeTrackId] ?? getLoadedTrackProgrammes(activeTrackId);

  const [programmeModal, setProgrammeModal] = useState<{
    chapterId: string;
    chapterTitle: string;
    moduleTitle?: string;
  } | null>(null);

  // Espace personnel étudiant par chapitre (aiguille de maîtrise + exercices/notes structurés)
  // Volontairement séparé du Programme Officiel et sauvegardé par étudiant sur Supabase.
  const [workspaceModal, setWorkspaceModal] = useState<{
    chapterId: string;
    chapterTitle: string;
    moduleTitle?: string;
  } | null>(null);
  const [masteryFilter, setMasteryFilter] = useState<
    "all" | "weak" | "medium" | "strong" | "has_notes"
  >("all");

  useEffect(() => {
    let cancelled = false;
    loadTrackProgrammes(activeTrackId)
      .then((map) => {
        if (!cancelled) {
          setProgrammesByTrack((prev) =>
            prev[activeTrackId] === map ? prev : { ...prev, [activeTrackId]: map }
          );
        }
      })
      .catch(() => {
        // Fallback silencieux si échec réseau
      });
    return () => {
      cancelled = true;
    };
  }, [activeTrackId]);

  // Changer de filière = bascule atomique du contexte + URL (aucun mélange entre filières).
  const router = useRouter();
  const goToTrack = (next: TrackId) => {
    setProgrammeModal(null);
    setWorkspaceModal(null);
    setMasteryFilter("all");
    setTrackId(next);
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    params.set("filiere", next);
    params.delete("chapitre");
    params.delete("td");
    router.push(`${typeof window !== "undefined" ? window.location.pathname : "/eddams"}?${params.toString()}`);
  };

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const { currentUser, isTeacher, isAdmin } = useAuth();
  const activeCurrentUser = isMounted ? currentUser : null;
  const activeIsTeacher = isMounted && isTeacher;
  const activeIsAdmin = isMounted && isAdmin;
  const isTeacherView = activeIsTeacher || activeIsAdmin;

  const {
    workspaces: studentWorkspaces,
    syncState: workspaceSyncState,
    storageBackend: workspaceStorageBackend,
    isAuthenticatedForWorkspace,
    getChapterWorkspace,
    updateChapterWorkspace,
    toggleNotionChecked,
    resetNotionChecks,
  } = useStudentWorkspace(activeTrackId, activeCurrentUser?.email ?? null);

  const [localNiveau, setLocalNiveau] = useState<"sup" | "spe" | null>(() => {
    if (initialNiveau) return initialNiveau;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const n = params.get("niveau");
      if (n === "sup" || n === "spe") return n as "sup" | "spe";
    }
    return null;
  });

  const selectedNiveau = initialNiveau !== undefined ? initialNiveau : localNiveau;

  // Filière active toujours synchronisée avec la filière isolée du contexte (MP, PSI, PC, TSI, PT)
  const selectedFiliere: FiliereCPGE | "ALL" =
    activeTrackId === "PT" ? "ALL" : (activeTrackId as FiliereCPGE);
  const [courseViewMode, setCourseViewMode] = useState<"chapitres" | "videotheque">("chapitres");
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleSelection, setModuleSelection] = useState<{
    niveau: "sup" | "spe" | null;
    moduleId: string;
  }>({ niveau: selectedNiveau, moduleId: "all" });

  const activeModule =
    moduleSelection.niveau === selectedNiveau ? moduleSelection.moduleId : "all";
  const setActiveModule = (moduleId: string) => {
    setModuleSelection({ niveau: selectedNiveau, moduleId });
  };

  // Par défaut : tous les chapitres sont repliés à l'entrée sur la plateforme (demande utilisateur)
  const [openState, setOpenState] = useState<{
    niveau: "sup" | "spe" | null;
    ids: Set<string>;
  }>(() => ({ niveau: selectedNiveau, ids: new Set() }));

  const openChapterIds =
    openState.niveau === selectedNiveau ? openState.ids : new Set<string>();

  const setOpenChapterIds = (
    updater: Set<string> | ((prev: Set<string>) => Set<string>)
  ) => {
    setOpenState((prev) => {
      const current = prev.niveau === selectedNiveau ? prev.ids : new Set<string>();
      const nextIds = typeof updater === "function" ? updater(current) : updater;
      return { niveau: selectedNiveau, ids: nextIds };
    });
  };

  // État et gestionnaires pour le Drag & Drop et réordonnancement des vidéos
  const [draggedVideo, setDraggedVideo] = useState<{
    moduleId: string;
    chapterId: string;
    videoId: string;
    isConcours: boolean;
    videoItem: ChapterVideoItem;
  } | null>(null);

  const [dragOverVideo, setDragOverVideo] = useState<{
    chapterId: string;
    videoId?: string;
    isConcours: boolean;
    isChapterDropZone?: boolean;
  } | null>(null);

  // Toast de confirmation et notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // État unifié des modales enseignant (chargées dynamiquement dans CoursesTeacherModals.tsx)
  const [teacherModal, setTeacherModal] = useState<TeacherModalIntent | null>(null);
  const [teacherModalKey, setTeacherModalKey] = useState(0);

  const openTeacherModal = (next: TeacherModalIntent) => {
    setTeacherModal(next);
    setTeacherModalKey((k) => k + 1);
  };

  const openTransferModal = (
    video: ChapterVideoItem,
    sourceChapter: ChapitreItem & { moduleId?: string; moduleTitre?: string },
    isConcours: boolean
  ) => {
    openTeacherModal({
      kind: "transfer",
      video: {
        id: video.id,
        titre: video.titre,
        sous: video.sous,
        video: video.video,
        support: video.support,
        thumbnail: video.thumbnail,
        isCustom: video.isCustom,
        badge: video.badge,
      },
      sourceChapter,
      isConcours,
    });
  };

  const handleDragStart = (
    moduleId: string,
    chapterId: string,
    videoId: string,
    isConcours: boolean,
    videoItem: ChapterVideoItem,
    e: React.DragEvent
  ) => {
    e.dataTransfer.setData("text/plain", videoId);
    e.dataTransfer.effectAllowed = "move";
    setDraggedVideo({ moduleId, chapterId, videoId, isConcours, videoItem });
  };

  const handleDragOver = (
    chapterId: string,
    videoId: string | undefined,
    isConcours: boolean,
    e: React.DragEvent,
    isChapterDropZone: boolean = false
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (
      dragOverVideo?.chapterId !== chapterId ||
      dragOverVideo?.videoId !== videoId ||
      dragOverVideo?.isConcours !== isConcours ||
      dragOverVideo?.isChapterDropZone !== isChapterDropZone
    ) {
      setDragOverVideo({ chapterId, videoId, isConcours, isChapterDropZone });
    }
  };

  const handleDragEnd = () => {
    setDraggedVideo(null);
    setDragOverVideo(null);
  };

  const handleDrop = (chapter: ChapitreItem, targetVideoId: string, isConcours: boolean) => {
    if (!draggedVideo) {
      setDraggedVideo(null);
      setDragOverVideo(null);
      return;
    }

    if (draggedVideo.chapterId === chapter.id && draggedVideo.isConcours === isConcours) {
      if (draggedVideo.videoId === targetVideoId) {
        setDraggedVideo(null);
        setDragOverVideo(null);
        return;
      }
      const currentVideos = isConcours
        ? getChapterConcoursVideos(chapter, selectedFiliere)
        : getChapterCourseVideos(chapter, selectedFiliere);
      const ids = currentVideos.map((v) => v.id);
      const fromIndex = ids.indexOf(draggedVideo.videoId);
      const toIndex = ids.indexOf(targetVideoId);
      if (fromIndex !== -1 && toIndex !== -1) {
        const newOrder = [...ids];
        const [moved] = newOrder.splice(fromIndex, 1);
        newOrder.splice(toIndex, 0, moved);
        reorderVideos(chapter.moduleId || activeModule, chapter.id, newOrder, isConcours);
      }
    } else {
      // Transfert cross-chapitre ou cross-section par Drag & Drop
      const currentVideos = isConcours
        ? getChapterConcoursVideos(chapter, selectedFiliere)
        : getChapterCourseVideos(chapter, selectedFiliere);
      const toIndex = targetVideoId ? currentVideos.findIndex((v) => v.id === targetVideoId) : -1;
      const insertPosition = toIndex !== -1 ? toIndex : "end";

      transferVideo(
        draggedVideo.moduleId,
        draggedVideo.chapterId,
        chapter.moduleId || activeModule,
        chapter.id,
        {
          id: draggedVideo.videoId,
          titre: draggedVideo.videoItem.titre,
          sous: draggedVideo.videoItem.sous,
          video: draggedVideo.videoItem.video,
          support: draggedVideo.videoItem.support,
          thumbnail: draggedVideo.videoItem.thumbnail,
          isCustom: draggedVideo.videoItem.isCustom,
          badge: draggedVideo.videoItem.badge,
        },
        insertPosition,
        isConcours,
        draggedVideo.isConcours
      );
      setOpenChapterIds((prev) => new Set([...Array.from(prev), chapter.id]));
      setToastMessage(`✓ Vidéo « ${draggedVideo.videoItem.titre} » transférée vers « ${chapter.titre} » avec succès !`);
    }
    setDraggedVideo(null);
    setDragOverVideo(null);
  };

  const handleDropOnChapter = (chapter: ChapitreItem, targetIsConcours: boolean = false) => {
    if (!draggedVideo) return;
    if (draggedVideo.chapterId === chapter.id && draggedVideo.isConcours === targetIsConcours) {
      setDraggedVideo(null);
      setDragOverVideo(null);
      return;
    }
    transferVideo(
      draggedVideo.moduleId,
      draggedVideo.chapterId,
      chapter.moduleId || activeModule,
      chapter.id,
      {
        id: draggedVideo.videoId,
        titre: draggedVideo.videoItem.titre,
        sous: draggedVideo.videoItem.sous,
        video: draggedVideo.videoItem.video,
        support: draggedVideo.videoItem.support,
        thumbnail: draggedVideo.videoItem.thumbnail,
        isCustom: draggedVideo.videoItem.isCustom,
        badge: draggedVideo.videoItem.badge,
      },
      "end",
      targetIsConcours,
      draggedVideo.isConcours
    );
    setOpenChapterIds((prev) => new Set([...Array.from(prev), chapter.id]));
    setToastMessage(`✓ Vidéo « ${draggedVideo.videoItem.titre} » transférée vers « ${chapter.titre} » avec succès !`);
    setDraggedVideo(null);
    setDragOverVideo(null);
  };

  const handleMoveVideo = (chapter: ChapitreItem, videoId: string, direction: "prev" | "next", isConcours: boolean) => {
    const currentVideos = isConcours
      ? getChapterConcoursVideos(chapter, selectedFiliere)
      : getChapterCourseVideos(chapter, selectedFiliere);
    const ids = currentVideos.map((v) => v.id);
    const index = ids.indexOf(videoId);
    if (index === -1) return;
    const targetIndex = direction === "prev" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= ids.length) return;
    const newOrder = [...ids];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);
    reorderVideos(chapter.moduleId || activeModule, chapter.id, newOrder, isConcours);
  };

  const handleLevelChange = (lvl: "sup" | "spe" | null) => {
    setLocalNiveau(lvl);
    setModuleSelection({ niveau: lvl, moduleId: "all" });
    setOpenState({ niveau: lvl, ids: new Set() });
    if (onSelectNiveau) {
      onSelectNiveau(lvl);
    } else if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (lvl) {
        url.searchParams.set("niveau", lvl);
      } else {
        url.searchParams.delete("niveau");
      }
      window.history.pushState(null, "", url.toString());
    }
  };

  const [expandedVideoChapters, setExpandedVideoChapters] = useState<Set<string>>(new Set());
  const [expandedConcoursChapters, setExpandedConcoursChapters] = useState<Set<string>>(new Set());
  const [expandedAnnalesChapters, setExpandedAnnalesChapters] = useState<Set<string>>(new Set());
  const [expandedTdChapters, setExpandedTdChapters] = useState<Set<string>>(new Set());
  const [annalesScopeByChapter, setAnnalesScopeByChapter] = useState<
    Record<string, "active" | "all">
  >({});

  const toggleExpandVideos = (chapId: string) => {
    setExpandedVideoChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapId)) next.delete(chapId);
      else next.add(chapId);
      return next;
    });
  };

  const toggleExpandConcours = (chapId: string) => {
    setExpandedConcoursChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapId)) next.delete(chapId);
      else next.add(chapId);
      return next;
    });
  };

  const toggleExpandAnnales = (chapId: string) => {
    setExpandedAnnalesChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapId)) next.delete(chapId);
      else next.add(chapId);
      return next;
    });
  };

  const toggleExpandTd = (chapId: string) => {
    setExpandedTdChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapId)) next.delete(chapId);
      else next.add(chapId);
      return next;
    });
  };

  const [concoursDB, setConcoursDB] = useState<ConcoursBlock[]>(() => getConcoursDB(activeTrackId));
  const [elearningVideos, setElearningVideos] = useState<ElearningVideoItem[]>(() => getCachedElearningVideos());

  useEffect(() => {
    let cancelled = false;
    loadConcoursDB(activeTrackId)
      .then((blocks) => {
        if (!cancelled) setConcoursDB(blocks);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeTrackId]);

  useEffect(() => {
    let cancelled = false;
    loadAllElearningVideos()
      .then((items) => {
        if (!cancelled) setElearningVideos(items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCoursesData = useMemo(() => {
    const base = courses && courses.length > 0 ? courses : getLoadedStaticModules(activeTrackId);
    if (!selectedNiveau) return base;
    return base.filter((m) => m.niveau === selectedNiveau);
  }, [courses, selectedNiveau, activeTrackId]);

  // Aplatir tous les chapitres avec le nom du module associé et appliquer l'ordre personnalisé du professeur
  const allChapters = useMemo(() => {
    const list: (ChapitreItem & { moduleIcon: string; moduleTitre: string; moduleId: string })[] = [];
    activeCoursesData.forEach((module) => {
      (module.chapitres || []).forEach((ch) => {
        list.push({
          ...ch,
          moduleIcon: module.icon,
          moduleTitre: module.titre,
          moduleId: module.id,
        });
      });
    });

    const customOrder = selectedNiveau ? chapterOrderByLevel?.[selectedNiveau] : undefined;
    if (customOrder && customOrder.length > 0) {
      const posMap = new Map(customOrder.map((id, idx) => [id, idx]));
      list.sort((a, b) => {
        const pa = posMap.has(a.id) ? posMap.get(a.id)! : 9999;
        const pb = posMap.has(b.id) ? posMap.get(b.id)! : 9999;
        return pa - pb;
      });
    }

    return list;
  }, [activeCoursesData, chapterOrderByLevel, selectedNiveau]);

  // Index inversé O(N) calculé une seule fois pour associer instantanément tous les chapitres aux annales PDF
  const rawAnnalesIndex = useMemo(() => buildChapterAnnalesIndex(concoursDB), [concoursDB]);

  const chapterAnnalesMap = useMemo(() => {
    const map: Record<
      string,
      { all: ChapterConcoursMatch[]; forFiliere: ChapterConcoursMatch[] }
    > = {};
    allChapters.forEach((ch) => {
      const allMatches = rawAnnalesIndex[ch.id] || [];
      const filMatches =
        selectedFiliere === "ALL"
          ? allMatches
          : allMatches.filter((m) => m.filieres.includes(selectedFiliere));
      map[ch.id] = { all: allMatches, forFiliere: filMatches };
    });
    return map;
  }, [allChapters, rawAnnalesIndex, selectedFiliere]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  // Synthèse globale de la maîtrise et du carnet personnel sur les chapitres affichés
  const masterySummary = useMemo(() => {
    let rated = 0;
    let weak = 0;
    let medium = 0;
    let strong = 0;
    let pendingItems = 0;
    let chaptersWithNotes = 0;

    for (const ch of allChapters) {
      const ws = studentWorkspaces[ch.id];
      if (!ws) continue;
      if (ws.masteryLevel > 0) rated += 1;
      if (ws.masteryLevel === 1 || ws.masteryLevel === 2) weak += 1;
      else if (ws.masteryLevel === 3) medium += 1;
      else if (ws.masteryLevel >= 4) strong += 1;

      const openCount = ws.items.filter((it) => it.status !== "done").length;
      pendingItems += openCount;
      if (ws.items.length > 0 || ws.freeNotes.trim().length > 0) {
        chaptersWithNotes += 1;
      }
    }

    return {
      total: allChapters.length,
      rated,
      weak,
      medium,
      strong,
      pendingItems,
      chaptersWithNotes,
    };
  }, [allChapters, studentWorkspaces]);

  // Filtrage par module, recherche textuelle et niveau de maîtrise personnel
  const filteredChapters = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return allChapters.filter((ch) => {
      const matchesMod = activeModule === "all" || ch.moduleId === activeModule;
      const matchesSearch =
        !q ||
        ch.titre.toLowerCase().includes(q) ||
        (ch.description ? ch.description.toLowerCase().includes(q) : false) ||
        (ch.moduleTitre ? ch.moduleTitre.toLowerCase().includes(q) : false) ||
        String(ch.num).includes(q);
      if (!matchesMod || !matchesSearch) return false;
      if (masteryFilter === "all") return true;

      const ws = studentWorkspaces[ch.id];
      const level = ws?.masteryLevel ?? 0;
      if (masteryFilter === "weak") return level === 1 || level === 2;
      if (masteryFilter === "medium") return level === 3;
      if (masteryFilter === "strong") return level >= 4;
      if (masteryFilter === "has_notes") {
        return Boolean(ws && (ws.items.length > 0 || ws.freeNotes.trim().length > 0));
      }
      return true;
    });
  }, [allChapters, activeModule, deferredSearchQuery, masteryFilter, studentWorkspaces]);

  // Glisser-déposer (Drag & Drop) des chapitres pour réorganisation libre par le professeur
  const [draggedChapterId, setDraggedChapterId] = useState<string | null>(null);
  const [dragOverChapterId, setDragOverChapterId] = useState<string | null>(null);

  const handleChapterDragStart = (chapterId: string, e: React.DragEvent) => {
    if (!isTeacherView) return;
    e.stopPropagation();
    e.dataTransfer.setData("application/x-prepasciences-chapter", chapterId);
    e.dataTransfer.setData("text/plain", chapterId);
    e.dataTransfer.effectAllowed = "move";
    setDraggedChapterId(chapterId);
  };

  const handleChapterDragOver = (targetChapterId: string, e: React.DragEvent) => {
    if (!draggedChapterId || draggedChapterId === targetChapterId) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    if (dragOverChapterId !== targetChapterId) {
      setDragOverChapterId(targetChapterId);
    }
  };

  const handleChapterDragEnd = () => {
    setDraggedChapterId(null);
    setDragOverChapterId(null);
  };

  const commitChapterReorder = (sourceId: string, targetId: string) => {
    if (!selectedNiveau || sourceId === targetId) return;
    const ids = allChapters.map((c) => c.id);
    const fromIdx = ids.indexOf(sourceId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const nextIds = [...ids];
    const [moved] = nextIds.splice(fromIdx, 1);
    nextIds.splice(toIdx, 0, moved);
    const ok = reorderChapters(selectedNiveau, nextIds);
    if (ok) {
      setToastMessage("Ordre des chapitres mis à jour et synchronisé.");
    }
  };

  const handleChapterDrop = (targetChapterId: string, e: React.DragEvent) => {
    if (!draggedChapterId) return;
    e.preventDefault();
    e.stopPropagation();
    commitChapterReorder(draggedChapterId, targetChapterId);
    setDraggedChapterId(null);
    setDragOverChapterId(null);
  };

  const handleMoveChapter = (chapterId: string, direction: "up" | "down") => {
    if (!selectedNiveau) return;
    const visibleIds = filteredChapters.map((c) => c.id);
    const visIdx = visibleIds.indexOf(chapterId);
    const targetVisIdx = direction === "up" ? visIdx - 1 : visIdx + 1;
    if (visIdx === -1 || targetVisIdx < 0 || targetVisIdx >= visibleIds.length) return;
    commitChapterReorder(chapterId, visibleIds[targetVisIdx]);
  };

  const toggleChapter = (id: string) => {
    setOpenChapterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // États UI minimalistes inspirés de #cours-mp-w : onglets internes & bascule Grille/Liste
  type ChapterTabId = "all" | "fiches" | "videos" | "concours" | "td";
  const [chapterTabs, setChapterTabs] = useState<Record<string, ChapterTabId>>({});
  const [chapterVideoView, setChapterVideoView] = useState<Record<string, "grid" | "list">>({});
  const [chapterConcoursView, setChapterConcoursView] = useState<Record<string, "grid" | "list">>({});

  // Mise en évidence & ouverture automatique lorsqu'un lien du Tuteur IA cible un chapitre ou un TD précis
  const [aiSpotlight, setAiSpotlight] = useState<{
    chapterId: string | null;
    tdId: string | null;
  }>({ chapterId: null, tdId: null });

  useEffect(() => {
    if (!initialChapterId) return;

    const timer = window.setTimeout(() => {
      setCourseViewMode("chapitres");
      setSearchQuery("");
      setModuleSelection({ niveau: selectedNiveau, moduleId: "all" });
      setOpenState({ niveau: selectedNiveau, ids: new Set([initialChapterId]) });

      if (initialTdId) {
        setChapterTabs((prev) => ({ ...prev, [initialChapterId]: "td" }));
        setExpandedTdChapters((prev) => {
          const next = new Set(prev);
          next.add(initialChapterId);
          return next;
        });
      }

      setAiSpotlight({
        chapterId: initialChapterId,
        tdId: initialTdId || null,
      });
    }, 0);

    const scrollTimer = window.setTimeout(() => {
      const targetEl = initialTdId
        ? document.getElementById(`ai-td-${initialTdId}`) ||
          document.getElementById(`ai-ch-${initialChapterId}`)
        : document.getElementById(`ai-ch-${initialChapterId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 240);

    const clearTimer = window.setTimeout(() => {
      setAiSpotlight({ chapterId: null, tdId: null });
    }, 11000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [initialChapterId, initialTdId, focusToken, selectedNiveau]);

  /* Recommandation de l'agent IA : rouvre le chapitre puis lance la
     visionneuse sur le document demandé (TD, corrigé, fiche, séance).
     Le document s'affiche dans la page, en lecture seule. */
  const lastDocTokenRef = useRef<string | null>(null);
  useEffect(() => {
    if (!initialChapterId || !initialDocKind) return;
    const token = `${focusToken || ""}:${initialChapterId}:${initialDocKind}:${initialDocId || ""}:${initialDocPage || ""}`;
    if (lastDocTokenRef.current === token) return;

    const timer = window.setTimeout(() => {
      const isLocked = !hasAccess && !isTeacherView;
      if (isLocked) {
        onRequireAccess?.("Document recommandé", "cours");
        return;
      }

      const modules = courses && courses.length > 0 ? courses : getLoadedStaticModules(activeTrackId);
      let chapter: ChapitreItem | undefined;
      let moduleTitre = "";
      for (const m of modules) {
        const found = (m.chapitres || []).find((c) => c.id === initialChapterId);
        if (found) {
          chapter = found;
          moduleTitre = m.titre;
          break;
        }
      }
      if (!chapter) return;
      lastDocTokenRef.current = token;

      const chapTitre = `${chapter.titre}${moduleTitre ? ` — ${moduleTitre}` : ""}`;

      const pageSuffix = initialDocPage ? ` · p. ${initialDocPage}` : "";
      const targetPage = initialDocPage ?? undefined;

      if (initialDocKind === "fiche") {
        const fiche =
          (chapter.fiches || []).find((f) => f.id === initialDocId) || chapter.fiches?.[0];
        if (fiche?.url)
          onOpenPdf(fiche.url, `${fiche.titre} — ${chapTitre}${pageSuffix}`, undefined, undefined, targetPage);
        return;
      }

      if (initialDocKind === "session") {
        const session =
          (chapter.cours || []).find((s) => s.supports?.length || s.support) ||
          (chapter.cours || [])[0];
        const pdfUrl = session?.support || session?.supports?.[0]?.url;
        if (pdfUrl) onOpenPdf(pdfUrl, `Cours — ${chapTitre}${pageSuffix}`, undefined, undefined, targetPage);
        return;
      }

      // TD (énoncé) ou corrigé : on cible le TD demandé, sinon le premier disponible
      const tds = chapter.tds || [];
      const td = (initialDocId && tds.find((t) => t.id === initialDocId)) || tds[0];
      if (!td) return;

      if (initialDocKind === "enonce") {
        if (td.enonce)
          onOpenPdf(td.enonce, `${td.titre} — ${chapTitre}${pageSuffix}`, undefined, undefined, targetPage);
        return;
      }

      const corrigeUrl =
        td.corriges?.find((c) => c.url && c.type !== "video")?.url ||
        (td.correction && td.correction !== "video" ? td.correction : undefined);
      if (corrigeUrl)
        onOpenPdf(corrigeUrl, `Corrigé — ${td.titre} — ${chapTitre}${pageSuffix}`, undefined, undefined, targetPage);
    }, 900);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChapterId, initialDocKind, initialDocId, initialDocPage, focusToken]);

  // Compteurs 6 KPI réactifs aux filtres actifs (module, filière, recherche)
  const heroStats = useMemo(() => {
    let polyAndCours = 0;
    let fiches = 0;
    let videos = 0;
    let concours = 0;
    let tds = 0;

    filteredChapters.forEach((ch) => {
      const pdfCount = (ch.cours || []).filter((s) => Boolean(s.support && s.support.trim())).length;
      polyAndCours += pdfCount;
      fiches += ch.fiches?.length || 0;
      videos += getChapterCourseVideos(ch, selectedFiliere, elearningVideos).length;
      concours += getChapterConcoursVideos(ch, selectedFiliere, elearningVideos).length;
      tds += ch.tds?.length || 0;
    });

    return {
      chapters: filteredChapters.length,
      polyAndCours,
      fiches,
      videos,
      concours,
      tds,
    };
  }, [filteredChapters, selectedFiliere, elearningVideos]);

  // ══════════════════════════════════════════════════════════════════════════
  // DÉCLENCHEURS DES MODALES ENSEIGNANT (chargement paresseux)
  // ══════════════════════════════════════════════════════════════════════════
  const openAddSession = (ch: { moduleId?: string; id: string; titre: string }, isConcours?: boolean) => {
    openTeacherModal({
      kind: "session",
      moduleId: ch.moduleId || activeCoursesData[0]?.id || "em",
      chapterId: ch.id,
      chapterTitle: ch.titre,
      isConcours,
    });
  };

  const openEditSession = (
    ch: { moduleId?: string; id: string; titre: string },
    vid: ChapterVideoItem,
    isConcours?: boolean
  ) => {
    const initialSupports: SessionSupportItem[] = [];
    if (vid.supports && Array.isArray(vid.supports)) {
      vid.supports.forEach((s, idx) => {
        if (s && s.url && s.url.trim()) {
          initialSupports.push({
            id: s.id || `sup-${vid.id}-${idx}`,
            titre: s.titre || "Support PDF",
            url: s.url.trim(),
          });
        }
      });
    }
    if (vid.support && vid.support.trim()) {
      const already = initialSupports.some((s) => s.url === vid.support!.trim());
      if (!already) {
        initialSupports.unshift({
          id: `sup-${vid.id}-legacy`,
          titre: "Support PDF",
          url: vid.support.trim(),
        });
      }
    }

    openTeacherModal({
      kind: "edit_session",
      moduleId: ch.moduleId || activeCoursesData[0]?.id || "em",
      chapterId: ch.id,
      chapterTitle: ch.titre,
      videoId: vid.id,
      titre: vid.titre || "",
      sous: vid.sous || "",
      video: vid.video || "",
      support: vid.support || "",
      supports: initialSupports,
      isConcours: isConcours ?? Boolean(vid.rawSession?.isConcours),
    });
  };

  const openAddExercise = (ch: { moduleId: string; id: string; titre: string }) => {
    openTeacherModal({
      kind: "exercise",
      moduleId: ch.moduleId,
      chapterId: ch.id,
      chapterTitle: ch.titre,
    });
  };

  const openAddFiche = (ch: { moduleId: string; id: string; titre: string }) => {
    openTeacherModal({
      kind: "fiche",
      moduleId: ch.moduleId,
      chapterId: ch.id,
      chapterTitle: ch.titre,
    });
  };

  const openEditFiche = (ch: { moduleId: string; id: string; titre: string }, f: CourseFiche) => {
    openTeacherModal({
      kind: "edit_fiche",
      moduleId: ch.moduleId,
      chapterId: ch.id,
      chapterTitle: ch.titre,
      ficheId: f.id || f.titre,
      titre: f.titre || "",
      sous: f.sous || "",
      url: f.url || "",
    });
  };

  const handleEditOfficialPdf = (
    ch: { moduleId: string; id: string; titre: string },
    pdf: ChapterOfficialPdf
  ) => {
    if (pdf.sourceKind === "fiche" && pdf.rawFiche) {
      openEditFiche(ch, pdf.rawFiche);
      return;
    }
    if (pdf.sourceKind === "session" && pdf.rawSession && pdf.sessionId) {
      openEditSession(
        ch,
        {
          id: pdf.sessionId,
          titre: pdf.rawSession.titre,
          sous: pdf.rawSession.sous,
          video: pdf.rawSession.video || "",
          support: pdf.rawSession.support,
          supports: pdf.rawSession.supports,
          thumbnail: pdf.rawSession.thumbnail,
          badge: pdf.rawSession.badge,
          rawSession: pdf.rawSession,
        },
        Boolean(pdf.rawSession.isConcours)
      );
      return;
    }
    openAddSession(ch);
  };

  const handleDeleteOfficialPdf = (
    ch: { moduleId: string; id: string; titre: string },
    pdf: ChapterOfficialPdf
  ) => {
    if (pdf.sourceKind === "fiche" && pdf.ficheId) {
      deleteFiche(ch.moduleId, ch.id, pdf.ficheId);
      setToastMessage(
        `✓ Document supprimé dans la filière ${activeTrackId} uniquement (les autres filières restent intactes).`
      );
      return;
    }
    if (pdf.sourceKind === "session" && pdf.sessionId) {
      const hasVideo = Boolean(pdf.rawSession?.video && pdf.rawSession.video.trim() !== "");
      if (hasVideo) {
        // Conserver la séance vidéo et retirer uniquement le support PDF associé
        updateSession(ch.moduleId, ch.id, pdf.sessionId, {
          supportUrl: "",
          supports: [],
        });
      } else {
        deleteSession(ch.moduleId, ch.id, pdf.sessionId);
      }
      setToastMessage(
        `✓ Polycopié supprimé dans la filière ${activeTrackId} uniquement. Vous pouvez maintenant ajouter votre propre cours PDF.`
      );
    }
  };

  return (
    <div className="w-full font-sans">
      {/* Bandeau Mode Édition Enseignant & Administrateur (épuré, sans détails techniques) */}
      {(activeIsTeacher || activeIsAdmin) && (
        <div className="max-w-[1460px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
          <div className="px-4 py-3 rounded-2xl bg-[#162A4A] dark:bg-purple-950/60 border border-slate-700/60 dark:border-purple-500/40 backdrop-blur-md animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-purple-100 uppercase tracking-wider">
                    Gestion des cours · {activeTrackId}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300/85">
                  Ajoutez, modifiez, copiez ou déplacez vos chapitres, PDF, vidéos et extraits de concours.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  openTeacherModal({
                    kind: "create_module",
                    niveau: selectedNiveau || "spe",
                  });
                }}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-700 hover:bg-purple-600 text-white flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Nouveau Module</span>
              </button>

              {activeModule !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    const currentMod = activeCoursesData.find((m) => m.id === activeModule);
                    if (currentMod) {
                      openTeacherModal({
                        kind: "edit_module",
                        id: currentMod.id,
                        titre: currentMod.titre,
                        icon: currentMod.icon || "📚",
                        description: currentMod.description || "",
                      });
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/40 flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  title="Modifier le titre et l'émoticône de ce module"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Modifier ce Module</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const defaultModuleId =
                    activeModule && activeModule !== "all"
                      ? activeModule
                      : activeCoursesData[0]?.id || "em";
                  openTeacherModal({ kind: "chapter", defaultModuleId });
                }}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Chapitre</span>
              </button>

              <Link
                href="/dashboard-prof"
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Dashboard Prof</span>
              </Link>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* CAS 1 : PAS DE NIVEAU SÉLECTIONNÉ => CHOIX SUP / SPÉ MINIMALISTE  */}
      {/* ================================================================= */}
      {selectedNiveau === null ? (
        <div className="space-y-8 animate-fadeIn">
          {/* En-tête académique pleine largeur (zéro vide latéral) */}
          <div className="ps-course-hero px-4 sm:px-6 lg:px-8 py-9 sm:py-12 text-center">
            <div className="relative z-10 max-w-3xl mx-auto">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#7D601E] dark:text-[#E3C789] bg-white/90 dark:bg-slate-900/80 border border-[#C6A15B]/35 mb-3">
                <CrestIcon className="w-3.5 h-3.5 text-[#9A7828] dark:text-[#E3C789]" />
                CPGE Physique-Chimie · Pr. Hassan Eddams
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Cours, Synthèses &amp;{" "}
                <span className="text-[#5B21B6] dark:text-purple-400">Travaux Dirigés</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-xl mx-auto">
                Sélectionnez votre année CPGE pour explorer les polycopiés officiels, fiches de résumé, replays vidéo et TD corrigés.
              </p>
            </div>
          </div>

          {/* Les Deux Cartes : 1ère Année SUP & 2ème Année SPÉ */}
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {/* ── CARTE 1 : SUP (MPSI / PCSI / TSI) ── */}
              <div
                onClick={() => handleLevelChange("sup")}
                className="group relative cursor-pointer rounded-3xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#162A4A]/45 dark:hover:border-purple-500/50 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_44px_rgba(15,23,42,0.1)] hover:-translate-y-1 overflow-hidden text-left"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#162A4A] to-transparent opacity-80" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 border border-[#162A4A]/15 dark:border-blue-500/30">
                      1ère Année · SUP
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                      5 Modules · 22 Chapitres
                    </span>
                  </div>

                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#162A4A] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <PillarsAcademyIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight group-hover:text-[#162A4A] dark:group-hover:text-blue-300 transition-colors">
                        MPSI / PCSI / TSI
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-[#5B21B6] dark:text-purple-300">
                        Fondements &amp; Consolidation Méthodologique
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                    Programme officiel de Sup : Électronique dans l&apos;ARQS, Thermodynamique, Mécanique du Point, Optique Géométrique, Électrostatique &amp; Magnétostatique.
                  </p>

                  <ul className="space-y-2 mb-6 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Polycopiés de cours officiels rédigés par Pr. H. Eddams</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Séries de TD complètes avec corrigés rédigés détaillés</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Fiches de résumé &amp; formulaires synthétiques CPGE</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    type="button"
                    className="w-full py-3 px-4 rounded-full font-semibold text-xs sm:text-sm bg-[#162A4A] hover:bg-[#5B21B6] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Accéder aux cours Sup</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* ── CARTE 2 : SPÉ (MP / PSI / TSI) ── */}
              <div
                onClick={() => handleLevelChange("spe")}
                className="group relative cursor-pointer rounded-3xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#5B21B6]/50 dark:hover:border-purple-500/50 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_44px_rgba(91,33,182,0.12)] hover:-translate-y-1 overflow-hidden text-left"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#5B21B6] to-transparent opacity-90" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#F3EEFD] dark:bg-purple-950/60 text-[#4C1D95] dark:text-purple-200 border border-[#5B21B6]/15 dark:border-purple-500/30">
                      2ème Année · SPÉ
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                      6 Modules · Séances &amp; Vidéos
                    </span>
                  </div>

                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#5B21B6] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <CompassAcademyIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
                        MP / PSI / TSI
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-[#9A7828] dark:text-[#D4B26A]">
                        Approfondissement &amp; Préparation Concours
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                    Programme officiel de Spé : Électronique &amp; Numérisation, Électromagnétisme &amp; Ondes, Thermodynamique &amp; Diffusion, Optique Ondulatoire, Physique Quantique.
                  </p>

                  <ul className="space-y-2 mb-6 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Séances de cours interactives avec Replays Vidéo HD</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Polycopiés de cours officiels rédigés par Pr. H. Eddams</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400 shrink-0" />
                      <span>Préparation ciblée : CNC, CCINP, Mines, Centrale, X-ENS</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    type="button"
                    className="w-full py-3 px-4 rounded-full font-semibold text-xs sm:text-sm bg-[#5B21B6] hover:bg-[#4C1D95] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Accéder aux cours Spé</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* CAS 2 : EXPLORATEUR DE COURS PLEINE LARGEUR (STYLE #cours-mp-w)   */
        /* ================================================================= */
        <div className="animate-fadeIn">
          {/* 1. HERO ACADÉMIQUE PLEINE LARGEUR (BORD À BORD) */}
          <section className="relative">
            <div className="ps-course-hero px-4 sm:px-6 lg:px-8 pt-7 pb-12 sm:pt-9 sm:pb-14 text-center">
              <div className="relative z-10 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#7D601E] dark:text-[#E3C789] bg-white/90 dark:bg-slate-900/85 border border-[#C6A15B]/35 mb-3 shadow-2xs">
                  <CrestIcon className="w-3.5 h-3.5 text-[#9A7828] dark:text-[#E3C789]" />
                  <span>
                    {selectedNiveau === "sup"
                      ? "CPGE 1ère Année · MPSI / PCSI / TSI"
                      : "CPGE 2ème Année · MP / PSI / PC / TSI"}
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] dark:text-white tracking-tight leading-tight">
                  Cours, Résumés &amp;{" "}
                  <span className="text-[#5B21B6] dark:text-purple-400">TD Corrigés</span>
                </h1>

                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
                  Polycopiés officiels rédigés par <strong className="font-semibold text-slate-800 dark:text-slate-200">Pr. Hassan Eddams</strong>, fiches de résumé, séances vidéo et extraits de concours classés par chapitre.
                </p>

                {/* Sélecteur de Filière + Vue Par Chapitre / Vidéothèque */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Changer de filière CPGE"
                    className="inline-flex items-center flex-wrap gap-1 p-1 rounded-full bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700 shadow-2xs"
                  >
                    {/* Chaque filière est un espace de contenu INDÉPENDANT :
                        changer de filière change tout le catalogue affiché. */}
                    {activeTracks().map((track) => {
                      const isSel = activeTrackId === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          aria-pressed={isSel}
                          onClick={() => goToTrack(track.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            isSel
                              ? "bg-[#162A4A] dark:bg-purple-600 text-white shadow-2xs"
                              : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                          }`}
                        >
                          {track.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="group"
                    aria-label="Mode d'affichage"
                    className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700 shadow-2xs"
                  >
                    <button
                      type="button"
                      aria-pressed={courseViewMode === "chapitres"}
                      onClick={() => setCourseViewMode("chapitres")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        courseViewMode === "chapitres"
                          ? "bg-[#5B21B6] text-white shadow-2xs"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      }`}
                    >
                      <FolioDocIcon className="w-3.5 h-3.5" />
                      <span>Par chapitre</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={courseViewMode === "videotheque"}
                      onClick={() => setCourseViewMode("videotheque")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        courseViewMode === "videotheque"
                          ? "bg-[#5B21B6] text-white shadow-2xs"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      }`}
                    >
                      <LecturePlayIcon className="w-3.5 h-3.5" />
                      <span>Vidéothèque</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. BARRE DE STATISTIQUES FLOTTANTE (6 KPI LIVE) DANS SHELL 1460PX */}
            {courseViewMode === "chapitres" && (
              <div className="max-w-[1460px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7">
                <div className="ps-stats-bar">
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#162A4A] dark:text-white tabular-nums leading-none">
                      {heroStats.chapters}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Chapitres
                    </div>
                  </div>
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#5B21B6] dark:text-purple-300 tabular-nums leading-none">
                      {heroStats.polyAndCours}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Polycopiés
                    </div>
                  </div>
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#9A7828] dark:text-[#E3C789] tabular-nums leading-none">
                      {heroStats.fiches}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Résumés
                    </div>
                  </div>
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#B82924] dark:text-rose-400 tabular-nums leading-none">
                      {heroStats.videos}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Replays
                    </div>
                  </div>
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#7D601E] dark:text-amber-300 tabular-nums leading-none">
                      {heroStats.concours}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      Concours
                    </div>
                  </div>
                  <div className="ps-stat-cell">
                    <div className="font-display text-lg sm:text-xl font-extrabold text-[#1E6B47] dark:text-emerald-400 tabular-nums leading-none">
                      {heroStats.tds}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                      TD &amp; DL
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {courseViewMode === "videotheque" ? (
            <VideothequeWidget
              hasAccess={hasAccess}
              onOpenVideo={onOpenVideo}
              onOpenPdf={onOpenFreePdf || onOpenPdf}
              initialFiliere={selectedFiliere}
            />
          ) : (
            <div className="max-w-[1460px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
              {/* Bandeau Aperçu Abonnés pour les visiteurs non abonnés */}
              {!hasAccess && (
                <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-purple-50/70 to-indigo-50/70 dark:from-amber-950/30 dark:via-purple-950/35 dark:to-indigo-950/35 border border-amber-200/90 dark:border-amber-500/30 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-400/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      <strong className="font-bold text-slate-900 dark:text-white">Mode Aperçu des Cours &amp; TDs :</strong>{" "}
                      explorez l&apos;organisation des modules et chapitres. Les polycopiés de cours, vidéos HD, TDs, devoirs libres et annales classées par chapitre sont réservés aux étudiants abonnés.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRequireAccess?.("Cours, Vidéos, TDs & Annales classées CPGE", "cours")
                    }
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Débloquer l&apos;accès</span>
                  </button>
                </div>
              )}

              {/* 3. BARRE DE FILTRES MODULES (PILLS HORIZONTALES) & RECHERCHE */}
              <div className="space-y-3 pt-1">
                {/* Pilules de Modules — 1 clic, sans menu déroulant lourd */}
                <div
                  role="group"
                  aria-label="Filtrer par module"
                  className="ps-h-scroll items-center gap-2 pb-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={activeModule === "all"}
                    onClick={() => setActiveModule("all")}
                    className={`flex-none inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      activeModule === "all"
                        ? "bg-[#162A4A] dark:bg-purple-600 text-white border-[#162A4A] dark:border-purple-600 shadow-xs"
                        : "bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <span>Tous les modules</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        activeModule === "all"
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {allChapters.length}
                    </span>
                  </button>

                  {activeCoursesData.map((m) => {
                    const isSelected = activeModule === m.id;
                    const chCount = m.chapitres?.length || 0;
                    const accent = getModuleAccent(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setActiveModule(m.id)}
                        className={`flex-none inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#162A4A] dark:bg-purple-600 text-white border-[#162A4A] dark:border-purple-600 shadow-xs"
                            : "bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: isSelected ? "#E3C789" : accent.stripe }}
                          aria-hidden="true"
                        />
                        <span className="whitespace-nowrap">{m.titre}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {chCount}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Ligne Recherche + Actions Déplier / Replier */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="relative flex-1 max-w-xl">
                    <label htmlFor="ps-courses-search" className="sr-only">
                      Rechercher un chapitre
                    </label>
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="ps-courses-search"
                      type="text"
                      placeholder="Rechercher un chapitre, concept ou formule (Maxwell, Fourier, Navier-Stokes)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-9 py-2.5 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1525] text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#5B21B6] dark:focus:border-purple-400 focus:ring-2 focus:ring-[#5B21B6]/15 transition-all outline-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Effacer la recherche"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                      <strong className="text-slate-900 dark:text-white font-bold">
                        {filteredChapters.length}
                      </strong>{" "}
                      {filteredChapters.length > 1 ? "chapitres" : "chapitre"}
                    </span>
                  </div>
                </div>
                {/* Barre compacte de suivi personnel & filtres d'auto-évaluation (séparée du programme) */}
                {allChapters.length > 0 && (
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#F5F3FF]/90 via-white to-[#F8FAFC] dark:from-[#131830] dark:via-[#0E1525] dark:to-[#0E1525] border border-indigo-200/75 dark:border-purple-500/25">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#3B1F7A] dark:text-purple-200">
                        <MasteryNeedleMini
                          level={
                            masterySummary.rated === 0
                              ? 0
                              : masterySummary.strong >= masterySummary.weak
                              ? 4
                              : 2
                          }
                          className="w-6 h-[15px]"
                        />
                        <span>Mon suivi &amp; Maîtrise</span>
                      </span>

                      <span className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        <strong className="text-slate-900 dark:text-white font-bold">
                          {masterySummary.rated}/{masterySummary.total}
                        </strong>{" "}
                        évalués
                        {masterySummary.pendingItems > 0 && (
                          <>
                            {" · "}
                            <strong className="text-[#5B21B6] dark:text-purple-300 font-bold">
                              {masterySummary.pendingItems}
                            </strong>{" "}
                            à traiter
                          </>
                        )}
                      </span>

                      <Link
                        href={`/dashboard?filiere=${encodeURIComponent(activeTrackId)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-white dark:bg-slate-900 text-[#0066CC] dark:text-sky-300 border border-[#0071E3]/25 dark:border-sky-500/30 hover:bg-[#EBF3FD] dark:hover:bg-sky-950/60 transition-colors"
                      >
                        <span>Tableau de bord</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    <div
                      role="group"
                      aria-label="Filtrer par niveau de maîtrise personnel"
                      className="flex items-center gap-1.5 flex-wrap"
                    >
                      {(
                        [
                          { id: "all", label: "Tous" },
                          { id: "weak", label: `À renforcer (${masterySummary.weak})` },
                          { id: "medium", label: `Moyen (${masterySummary.medium})` },
                          { id: "strong", label: `Maîtrisés (${masterySummary.strong})` },
                          { id: "has_notes", label: `Carnet (${masterySummary.chaptersWithNotes})` },
                        ] as const
                      ).map((pill) => (
                        <button
                          key={pill.id}
                          type="button"
                          aria-pressed={masteryFilter === pill.id}
                          onClick={() => setMasteryFilter(pill.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                            masteryFilter === pill.id
                              ? "bg-[#5B21B6] dark:bg-purple-600 text-white border-transparent shadow-2xs"
                              : "bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-500/50"
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. LISTE DES CHAPITRES ACCORDÉON MINIMALISTE + DRAG & DROP ENSEIGNANT */}
              {isTeacherView && filteredChapters.length > 1 && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <GripVertical className="w-3.5 h-3.5 text-[#5B21B6] dark:text-purple-400 shrink-0" />
                    <span>
                      <strong>Mode Professeur :</strong> glissez-déposez un chapitre via sa poignée à gauche (ou utilisez les flèches) pour personnaliser l&apos;ordre d&apos;affichage pour vos étudiants.
                    </span>
                  </span>
                </div>
              )}

              <div className="space-y-3.5">
                {filteredChapters.map((chapter, chIdx) => {
                  const isOpen = openChapterIds.has(chapter.id);
                  const tds = chapter.tds || [];
                  const fiches = chapter.fiches || [];
                  const courseVideos = getChapterCourseVideos(chapter, selectedFiliere, elearningVideos);
                  const concoursVideos = getChapterConcoursVideos(chapter, selectedFiliere, elearningVideos);
                  const chapterAnnales = chapterAnnalesMap[chapter.id] || {
                    all: [],
                    forFiliere: [],
                  };
                  const annalesScope =
                    annalesScopeByChapter[chapter.id] ||
                    (chapterAnnales.forFiliere.length > 0 ? "active" : "all");
                  const visibleAnnales =
                    annalesScope === "all" || selectedFiliere === "ALL"
                      ? chapterAnnales.all
                      : chapterAnnales.forFiliere;
                  const accent = getModuleAccent(chapter.moduleId);
                  const activeTab: ChapterTabId = chapterTabs[chapter.id] || "all";
                  const videoViewMode = chapterVideoView[chapter.id] || "grid";
                  const concoursViewMode = chapterConcoursView[chapter.id] || "grid";
                  const isChapterDragging = draggedChapterId === chapter.id;
                  const isChapterDragOver = dragOverChapterId === chapter.id && draggedChapterId !== chapter.id;
                  const displayOrderNum = String(chIdx + 1).padStart(2, "0");
                  const isChapterSpotlight =
                    aiSpotlight.chapterId === chapter.id && !aiSpotlight.tdId;
                  const chapterProgramme = trackProgrammes?.[chapter.id] ?? null;
                  const isHorsProgramme = chapterProgramme?.status === "hors_programme";
                  const chapterWorkspace = getChapterWorkspace(chapter.id);
                  const chapterMasteryMeta = getMasteryMeta(chapterWorkspace.masteryLevel);
                  const chapterPendingCount = chapterWorkspace.items.filter(
                    (it) => it.status !== "done"
                  ).length;

                  return (
                    <article
                      key={chapter.id}
                      id={`ai-ch-${chapter.id}`}
                      draggable={isTeacherView && !draggedVideo}
                      onDragStart={(e) => {
                        if (!draggedVideo) {
                          handleChapterDragStart(chapter.id, e);
                        }
                      }}
                      onDragOver={(e) => {
                        if (draggedChapterId) {
                          handleChapterDragOver(chapter.id, e);
                        } else if (draggedVideo && draggedVideo.chapterId !== chapter.id) {
                          handleDragOver(chapter.id, undefined, false, e, true);
                        }
                      }}
                      onDragEnd={() => {
                        if (draggedChapterId) {
                          handleChapterDragEnd();
                        }
                      }}
                      onDrop={(e) => {
                        if (draggedChapterId) {
                          handleChapterDrop(chapter.id, e);
                        } else if (draggedVideo && draggedVideo.chapterId !== chapter.id) {
                          e.preventDefault();
                          handleDropOnChapter(chapter, draggedVideo.isConcours);
                        }
                      }}
                      className={`scroll-mt-24 relative bg-white dark:bg-[#0E1525] rounded-2xl border transition-all duration-200 overflow-hidden ${
                        isChapterSpotlight
                          ? "ps-ai-spotlight border-[#5B21B6]"
                          : isChapterDragging
                          ? "opacity-45 scale-[0.99] border-[#5B21B6] ring-2 ring-[#5B21B6]/40"
                          : isChapterDragOver
                          ? "border-[#5B21B6] ring-4 ring-[#5B21B6]/25 shadow-xl"
                          : dragOverVideo?.chapterId === chapter.id && dragOverVideo.isChapterDropZone
                          ? "border-emerald-500 ring-4 ring-emerald-400/35 shadow-xl"
                          : isOpen
                          ? "border-slate-300 dark:border-purple-500/45 shadow-[0_8px_28px_rgba(15,23,42,0.07)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                          : "border-slate-200/90 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      {isChapterSpotlight && (
                        <div className="px-4 py-1.5 bg-gradient-to-r from-[#162A4A] via-[#3B1F7A] to-[#5B21B6] text-white text-[11px] font-semibold flex items-center justify-between gap-2">
                          <span>Chapitre ouvert et signalé par le Tuteur IA</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#E3C789] text-[#162A4A] font-bold text-[10px]">
                            Recommandé
                          </span>
                        </div>
                      )}
                      {/* Filet latéral discret d'identité module */}
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 w-[3.5px]"
                        style={{ backgroundColor: accent.stripe }}
                        aria-hidden="true"
                      />

                      {/* En-tête accordéon accessible : Poignée Drag Prof + <h3><button aria-expanded> + Actions Prof */}
                      <div className="flex items-center gap-1.5 pr-4 sm:pr-5">
                        {isTeacherView && (
                          <div
                            className="pl-3.5 pr-1 py-4 flex items-center justify-center text-slate-400 hover:text-[#5B21B6] dark:hover:text-purple-300 cursor-grab active:cursor-grabbing shrink-0 select-none"
                            title="Glisser-déposer pour réordonner ce chapitre"
                            aria-hidden="true"
                          >
                            <GripVertical className="w-4 h-4" />
                          </div>
                        )}

                        <h3 className="flex-1 min-w-0 m-0">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleChapter(chapter.id)}
                            className={`w-full text-left flex items-center gap-3.5 sm:gap-4 ${
                              isTeacherView ? "pl-1.5" : "pl-5"
                            } pr-2 py-4 sm:py-5 cursor-pointer hover:bg-[#F6F7FA]/70 dark:hover:bg-slate-800/30 transition-colors`}
                          >
                            {/* Numéro séquentiel de chapitre */}
                            <span
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 transition-all tabular-nums ${
                                isOpen
                                  ? "bg-[#162A4A] dark:bg-purple-600 text-white shadow-xs"
                                  : "bg-[#F6F7FA] dark:bg-slate-900 text-[#162A4A] dark:text-slate-200 border border-slate-200/90 dark:border-slate-700"
                              }`}
                            >
                              {displayOrderNum}
                            </span>

                            {/* Titre, description 1 ligne & chips académiques prestigieuses */}
                            <span className="flex-1 min-w-0 block">
                              <span className="font-display block text-[15px] sm:text-[17px] font-bold text-slate-900 dark:text-white leading-snug">
                                {chapter.titre}
                              </span>
                              {chapter.description && (
                                <span className="block text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 font-normal">
                                  {chapter.description}
                                </span>
                              )}

                              <span className="flex items-center gap-1.5 mt-2 flex-wrap">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#EBF1F8]/90 dark:bg-blue-950/50 text-[#162A4A] dark:text-blue-200">
                                  <FolioDocIcon className="w-3 h-3" />
                                  Cours PDF
                                </span>
                                {fiches.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#F8F3E6] dark:bg-amber-950/50 text-[#7D601E] dark:text-[#E3C789]">
                                    <SummarySheetIcon className="w-3 h-3" />
                                    {fiches.length} {fiches.length > 1 ? "résumés" : "résumé"}
                                  </span>
                                )}
                                {courseVideos.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#F3EEFD] dark:bg-purple-950/50 text-[#5B21B6] dark:text-purple-200">
                                    <LecturePlayIcon className="w-3 h-3" />
                                    {courseVideos.length} {courseVideos.length > 1 ? "vidéos" : "vidéo"}
                                  </span>
                                )}
                                {concoursVideos.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#F8F3E6] dark:bg-amber-950/50 text-[#9A7828] dark:text-amber-300">
                                    <LaurelAwardIcon className="w-3 h-3" />
                                    {concoursVideos.length} concours vidéo
                                  </span>
                                )}
                                {chapterAnnales.all.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200">
                                    <Trophy className="w-3 h-3" />
                                    {visibleAnnales.length} annale{visibleAnnales.length > 1 ? "s" : ""} PDF
                                  </span>
                                )}
                                {tds.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#EAF5EF] dark:bg-emerald-950/50 text-[#1E6B47] dark:text-emerald-300">
                                    <QuillSheetIcon className="w-3 h-3" />
                                    {tds.length} TD &amp; Exos
                                  </span>
                                )}
                              </span>
                            </span>

                            {/* Étiquette module */}
                            <span className="hidden xl:flex items-center shrink-0">
                              <span
                                className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border ${accent.pillLight} ${accent.pillDark}`}
                              >
                                {chapter.moduleName || chapter.moduleTitre || chapter.badge}
                              </span>
                            </span>
                          </button>
                        </h3>

                        {/* Actions droite : Aiguille Maîtrise & Carnet (séparé) + Programme Officiel + Chevron */}
                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspaceModal({
                                chapterId: chapter.id,
                                chapterTitle: chapter.titre,
                                moduleTitle: chapter.moduleName || chapter.moduleTitre,
                              })
                            }
                            aria-label={`Ouvrir mon carnet et mon aiguille de maîtrise pour ${chapter.titre} (${chapterMasteryMeta.label})`}
                            title={`Mon carnet & maîtrise (${chapterMasteryMeta.label}${chapterPendingCount > 0 ? ` · ${chapterPendingCount} à traiter` : ""}) — espace personnel séparé du programme`}
                            className="ps-ws-btn shrink-0 px-2 sm:px-2.5 py-1.5 text-[11px] cursor-pointer"
                          >
                            <MasteryNeedleMini level={chapterWorkspace.masteryLevel} />
                            <span
                              className="hidden md:inline font-bold"
                              style={
                                chapterWorkspace.masteryLevel > 0
                                  ? { color: chapterMasteryMeta.color }
                                  : undefined
                              }
                            >
                              {chapterWorkspace.masteryLevel > 0
                                ? chapterMasteryMeta.shortLabel
                                : "Maîtrise"}
                            </span>
                            {chapterPendingCount > 0 && (
                              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B21B6] dark:bg-purple-500 text-white text-[10px] font-bold tabular-nums">
                                {chapterPendingCount}
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setProgrammeModal({
                                chapterId: chapter.id,
                                chapterTitle: chapter.titre,
                                moduleTitle: chapter.moduleName || chapter.moduleTitre,
                              })
                            }
                            aria-label={`Voir le programme officiel ${activeTrackId} du chapitre ${chapter.titre}`}
                            title={`Consulter les éléments du programme officiel (${activeTrackId}) pour ce chapitre`}
                            className={`shrink-0 px-2.5 sm:px-3 py-1.5 text-[11.5px] cursor-pointer ${
                              isHorsProgramme
                                ? "inline-flex items-center gap-1.5 rounded-full font-semibold bg-[#FDF6EA] dark:bg-amber-950/40 text-[#8A5A12] dark:text-amber-200 border border-[#D9A13A]/35 dark:border-amber-500/30 hover:border-[#D9A13A]/60 transition-all"
                                : "ps-prog-btn"
                            }`}
                          >
                            <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">
                              {isHorsProgramme ? `Hors prog. ${activeTrackId}` : "Programme officiel"}
                            </span>
                            <span className="sm:hidden">
                              {isHorsProgramme ? "Hors prog." : "Programme"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleChapter(chapter.id)}
                            aria-expanded={isOpen}
                            aria-label={isOpen ? `Replier le chapitre ${chapter.titre}` : `Déplier le chapitre ${chapter.titre}`}
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                              isOpen
                                ? "rotate-180 bg-[#162A4A] dark:bg-purple-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-700"
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Contrôles enseignant : Monter / Descendre + Suppression (hors <button> accordéon) */}
                        {isTeacherView && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={chIdx === 0}
                              onClick={() => handleMoveChapter(chapter.id, "up")}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#162A4A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              title="Monter ce chapitre"
                              aria-label={`Monter le chapitre ${chapter.titre}`}
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={chIdx === filteredChapters.length - 1}
                              onClick={() => handleMoveChapter(chapter.id, "down")}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#162A4A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              title="Descendre ce chapitre"
                              aria-label={`Descendre le chapitre ${chapter.titre}`}
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Supprimer définitivement le chapitre "${chapter.titre}" ?`)) {
                                  removeChapter(chapter.moduleId, chapter.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                              title="Supprimer ce chapitre entier"
                              aria-label={`Supprimer le chapitre ${chapter.titre}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Zone de dépôt Drag & Drop inter-chapitres (vidéos) */}
                      {draggedVideo && draggedVideo.chapterId !== chapter.id && (
                        <div
                          onDragOver={(e) => handleDragOver(chapter.id, undefined, false, e, true)}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropOnChapter(chapter, draggedVideo.isConcours);
                          }}
                          className={`mx-5 mb-4 p-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-copy select-none ${
                            dragOverVideo?.chapterId === chapter.id && dragOverVideo.isChapterDropZone
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300"
                              : "bg-purple-500/10 border-purple-400/50 text-purple-700 dark:text-purple-300"
                          }`}
                        >
                          <ArrowRightLeft className="w-4 h-4 text-emerald-500" />
                          <span>
                            Déposer ici pour transférer « {draggedVideo.videoItem.titre} » dans ({chapter.titre})
                          </span>
                        </div>
                      )}

                      {/* Contenu déplié : Onglets internes + Cours (gauche) & Résumé (droite) prévisualisés + Vidéos + Concours + TD */}
                      {isOpen && (() => {
                        const chapterPdf = getChapterOfficialPdf(chapter);
                        const isVideosExpanded = expandedVideoChapters.has(chapter.id);
                        const displayedCourseVideos = isVideosExpanded ? courseVideos : courseVideos.slice(0, 8);
                        const isConcoursExpanded = expandedConcoursChapters.has(chapter.id);
                        const displayedConcoursVideos = isConcoursExpanded ? concoursVideos : concoursVideos.slice(0, 8);
                        const isAnnalesExpanded = expandedAnnalesChapters.has(chapter.id);
                        const displayedAnnales = isAnnalesExpanded
                          ? visibleAnnales
                          : visibleAnnales.slice(0, 6);
                        const isTdExpanded = expandedTdChapters.has(chapter.id);
                        const displayedTds = isTdExpanded ? tds : tds.slice(0, 6);
                        const hasAnyConcours =
                          concoursVideos.length > 0 || chapterAnnales.all.length > 0;

                        // Bundle multi-documents (Polycopié + Fiches résumé) pour basculer dans le lecteur <dialog>
                        const coursAndFichesDocs: PdfDocOption[] = [
                          ...(chapterPdf?.url ? [{ label: "Polycopié de Cours", url: chapterPdf.url }] : []),
                          ...fiches
                            .filter((f) => Boolean(f.url && f.url.trim()))
                            .map((f, idx) => ({
                              label: f.titre || `Résumé ${idx + 1}`,
                              url: f.url,
                            })),
                        ];

                        const showFiches = activeTab === "all" || activeTab === "fiches";
                        const showVideos = activeTab === "all" || activeTab === "videos";
                        const showConcours = (activeTab === "all" || activeTab === "concours") && hasAnyConcours;
                        const showTd = activeTab === "all" || activeTab === "td";

                        return (
                          <div className="ps-ch-body border-t border-slate-200/80 dark:border-slate-800/90 bg-[#F6F7FA]/85 dark:bg-[#0A101E]">
                            {/* Onglets rapides internes de chapitre */}
                            <div
                              role="tablist"
                              aria-label={`Sections du chapitre ${chapter.titre}`}
                              className="ps-ch-tabs px-4 sm:px-6 bg-white/85 dark:bg-[#0E1525]/90"
                            >
                              <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === "all"}
                                onClick={() =>
                                  setChapterTabs((prev) => ({ ...prev, [chapter.id]: "all" }))
                                }
                                className="ps-ch-tab"
                              >
                                <span>Tout voir</span>
                              </button>
                              <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === "fiches"}
                                onClick={() =>
                                  setChapterTabs((prev) => ({ ...prev, [chapter.id]: "fiches" }))
                                }
                                className="ps-ch-tab"
                              >
                                <FolioDocIcon className="w-3.5 h-3.5" />
                                <span>{fiches.length > 0 ? "Cours & Résumés" : "Cours PDF"}</span>
                                {(chapterPdf || fiches.length > 0) && (
                                  <span className="text-[10.5px] opacity-70 tabular-nums">
                                    ({(chapterPdf ? 1 : 0) + fiches.length})
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === "videos"}
                                onClick={() =>
                                  setChapterTabs((prev) => ({ ...prev, [chapter.id]: "videos" }))
                                }
                                className="ps-ch-tab"
                              >
                                <LecturePlayIcon className="w-3.5 h-3.5" />
                                <span>Vidéos</span>
                                <span className="text-[10.5px] opacity-70 tabular-nums">
                                  ({courseVideos.length})
                                </span>
                              </button>
                              {hasAnyConcours && (
                                <button
                                  type="button"
                                  role="tab"
                                  aria-selected={activeTab === "concours"}
                                  onClick={() =>
                                    setChapterTabs((prev) => ({ ...prev, [chapter.id]: "concours" }))
                                  }
                                  className="ps-ch-tab"
                                >
                                  <LaurelAwardIcon className="w-3.5 h-3.5" />
                                  <span>Concours &amp; Annales</span>
                                  <span className="text-[10.5px] opacity-70 tabular-nums">
                                    ({concoursVideos.length + visibleAnnales.length})
                                  </span>
                                </button>
                              )}
                              <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === "td"}
                                onClick={() =>
                                  setChapterTabs((prev) => ({ ...prev, [chapter.id]: "td" }))
                                }
                                className="ps-ch-tab"
                              >
                                <QuillSheetIcon className="w-3.5 h-3.5" />
                                <span>TD &amp; DL</span>
                                <span className="text-[10.5px] opacity-70 tabular-nums">
                                  ({tds.length})
                                </span>
                              </button>

                              {/* Actions contextuelles de chapitre : Mon carnet (séparé) + Programme officiel + Question IA */}
                              <div className="ml-auto my-1.5 flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setWorkspaceModal({
                                      chapterId: chapter.id,
                                      chapterTitle: chapter.titre,
                                      moduleTitle: chapter.moduleName || chapter.moduleTitre,
                                    })
                                  }
                                  className="ps-ws-btn px-2.5 sm:px-3 py-1.5 text-[11.5px] cursor-pointer"
                                  title={`Ouvrir mon carnet de travail & aiguille de maîtrise — ${chapter.titre}`}
                                >
                                  <MasteryNeedleMini
                                    level={chapterWorkspace.masteryLevel}
                                    className="w-6 h-[15px]"
                                  />
                                  <span className="hidden md:inline">Mon carnet</span>
                                  {chapterPendingCount > 0 && (
                                    <span className="inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full bg-[#5B21B6] dark:bg-purple-500 text-white text-[10px] font-bold tabular-nums">
                                      {chapterPendingCount}
                                    </span>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setProgrammeModal({
                                      chapterId: chapter.id,
                                      chapterTitle: chapter.titre,
                                      moduleTitle: chapter.moduleName || chapter.moduleTitre,
                                    })
                                  }
                                  className="ps-prog-btn px-3 py-1.5 text-[11.5px] cursor-pointer"
                                  title={`Consulter le programme officiel ${activeTrackId} — ${chapter.titre}`}
                                >
                                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span className="hidden md:inline">Programme {activeTrackId}</span>
                                  <span className="md:hidden">Programme</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    openSupportWithChapter({
                                      chapterContext: {
                                        title: chapter.titre,
                                        pole: "pc",
                                        chapterId: chapter.id,
                                        moduleTitle: chapter.moduleName,
                                        niveau: chapter.niveau === "sup" ? "sup" : "spe",
                                      },
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-bold bg-gradient-to-r from-[#162A4A] to-[#5B21B6] hover:from-[#1E3760] hover:to-[#4C1D95] text-white shadow-2xs transition-all cursor-pointer shrink-0"
                                  title={`Poser une question sur « ${chapter.titre} »`}
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-[#E3C789]" />
                                  <span className="hidden sm:inline">Question sur ce chapitre</span>
                                  <span className="sm:hidden">Question</span>
                                </button>
                              </div>
                            </div>

                            <div className="p-4 sm:p-6 space-y-6">
                              {/* ── SECTION 1 : COURS PRÉVISUALISÉ À GAUCHE & RÉSUMÉ PRÉVISUALISÉ À DROITE ── */}
                              {showFiches && (
                                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
                                  {/* COLONNE GAUCHE : POLYCOPIÉ DE COURS (APERÇU A4 RÉEL) */}
                                  {(chapterPdf || isTeacherView || fiches.length === 0) && (
                                  <div className="w-full lg:w-[295px] xl:w-[310px] shrink-0 flex flex-col gap-3.5">
                                    <div className="min-h-[34px] flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <FolioDocIcon className="w-4 h-4 text-[#162A4A] dark:text-blue-300 shrink-0" />
                                        <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 truncate">
                                          Cours · Polycopié
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        {isTeacherView && !chapterPdf && (
                                          <button
                                            type="button"
                                            onClick={() => openAddSession(chapter)}
                                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#162A4A] hover:bg-[#1E3760] text-white transition-colors cursor-pointer shrink-0"
                                            title="Ajouter un polycopié de cours PDF pour cette filière"
                                          >
                                            <PlusCircle className="w-3 h-3" />
                                            <span>+ Cours</span>
                                          </button>
                                        )}
                                        {isTeacherView && fiches.length === 0 && (
                                          <button
                                            type="button"
                                            onClick={() => openAddFiche(chapter)}
                                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#9A7828] hover:bg-[#7D601E] text-white transition-colors cursor-pointer shrink-0"
                                            title="Ajouter une fiche de résumé à ce chapitre"
                                          >
                                            <PlusCircle className="w-3 h-3" />
                                            <span>+ Résumé</span>
                                          </button>
                                        )}
                                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#EBF1F8] dark:bg-blue-950/60 text-[#162A4A] dark:text-blue-200 border border-[#162A4A]/15 dark:border-blue-500/30 shrink-0">
                                          {activeTrackId}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="w-full sm:w-[295px] xl:w-[310px]">
                                      {chapterPdf ? (
                                        <ChapterDocumentPreviewCard
                                          variant="cours"
                                          titre={chapterPdf.titre}
                                          sous={chapterPdf.sous}
                                          url={chapterPdf.url}
                                          chapTitre={chapter.titre}
                                          badgeText="Polycopié Officiel"
                                          footnote={`Pr. H. Eddams · Filière ${activeTrackId}`}
                                          isLocked={!hasAccess}
                                          isTeacherView={isTeacherView}
                                          onEdit={
                                            isTeacherView
                                              ? () => handleEditOfficialPdf(chapter, chapterPdf)
                                              : undefined
                                          }
                                          onTransfer={
                                            isTeacherView
                                              ? () =>
                                                  openTeacherModal({
                                                    kind: "transfer",
                                                    video: {
                                                      id:
                                                        chapterPdf.sessionId ||
                                                        chapterPdf.ficheId ||
                                                        chapterPdf.url,
                                                      titre: chapterPdf.titre,
                                                      sous: chapterPdf.sous,
                                                      video: "",
                                                      support: chapterPdf.url,
                                                      supports: chapterPdf.rawSession?.supports,
                                                      isCustom: Boolean(
                                                        chapterPdf.sessionId || chapterPdf.ficheId
                                                      ),
                                                      resourceKind:
                                                        chapterPdf.sourceKind === "fiche"
                                                          ? "fiche"
                                                          : "pdf",
                                                    },
                                                    sourceChapter: chapter,
                                                    isConcours: false,
                                                  })
                                              : undefined
                                          }
                                          onDelete={
                                            isTeacherView
                                              ? () => handleDeleteOfficialPdf(chapter, chapterPdf)
                                              : undefined
                                          }
                                          onOpen={() => {
                                            if (!hasAccess) {
                                              onRequireAccess?.(`${chapterPdf.titre} — ${chapter.titre}`, "cours");
                                              return;
                                            }
                                            if (coursAndFichesDocs.length > 1) {
                                              onOpenPdf(chapterPdf.url, chapter.titre, coursAndFichesDocs, 0);
                                            } else {
                                              onOpenPdf(chapterPdf.url, `${chapterPdf.titre} — ${chapter.titre}`);
                                            }
                                          }}
                                        />
                                      ) : isTeacherView ? (
                                        <button
                                          type="button"
                                          onClick={() => openAddSession(chapter)}
                                          className="w-full min-h-[260px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/40 hover:border-[#162A4A] dark:hover:border-purple-400 hover:bg-white dark:hover:bg-slate-900/80 p-6 flex flex-col items-center justify-center text-center gap-3 transition-all cursor-pointer group"
                                        >
                                          <div className="w-11 h-11 rounded-2xl bg-[#EBF1F8] dark:bg-purple-950/60 text-[#162A4A] dark:text-purple-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                                            <PlusCircle className="w-5 h-5" />
                                          </div>
                                          <div>
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                              Ajouter un Polycopié de Cours PDF
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                                              Uniquement pour la filière <strong>{activeTrackId}</strong> (aucun impact sur les autres filières)
                                            </p>
                                          </div>
                                        </button>
                                      ) : (
                                        <div className="w-full min-h-[180px] rounded-2xl border border-dashed border-slate-300/90 dark:border-slate-700 bg-white/60 dark:bg-slate-900/30 p-6 flex flex-col items-center justify-center text-center gap-2">
                                          <FolioDocIcon className="w-6 h-6 text-slate-400" />
                                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            Polycopié de cours bientôt disponible
                                          </p>
                                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Filière {activeTrackId} · Pr. Hassan Eddams
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  )}

                                  {/* COLONNE DROITE : FICHES DE RÉSUMÉ & SYNTHÈSE — affichée UNIQUEMENT si au moins un résumé existe */}
                                  {fiches.length > 0 && (
                                    <div className="flex-1 min-w-0 w-full flex flex-col gap-3.5 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-8">
                                      <div className="min-h-[34px] flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <SummarySheetIcon className="w-4 h-4 text-[#9A7828] dark:text-[#D4B26A] shrink-0" />
                                          <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 truncate">
                                            Fiches de Résumé &amp; Synthèse
                                          </span>
                                          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700 tabular-nums shrink-0">
                                            {fiches.length}
                                          </span>
                                        </div>

                                        {isTeacherView && (
                                          <button
                                            type="button"
                                            onClick={() => openAddFiche(chapter)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-[#9A7828] hover:bg-[#7D601E] text-white transition-colors cursor-pointer shrink-0"
                                          >
                                            <PlusCircle className="w-3.5 h-3.5" />
                                            <span>Ajouter une fiche</span>
                                          </button>
                                        )}
                                      </div>

                                      <div className="flex flex-wrap gap-5 items-stretch">
                                        {fiches.map((f, fIdx) => {
                                          const docIdx = coursAndFichesDocs.findIndex((d) => d.url === f.url);
                                          return (
                                            <div key={f.id || fIdx} className="w-full sm:w-[295px] xl:w-[310px]">
                                              <CourseFicheCard
                                                fiche={f}
                                                chapTitre={chapter.titre}
                                                onOpenPdf={onOpenPdf}
                                                docBundle={coursAndFichesDocs}
                                                docIndex={docIdx >= 0 ? docIdx : undefined}
                                                isLocked={!hasAccess}
                                                onRequireAccess={onRequireAccess}
                                                isTeacherView={isTeacherView}
                                                onEdit={
                                                  isTeacherView
                                                    ? () => openEditFiche(chapter, f)
                                                    : undefined
                                                }
                                                onTransfer={
                                                  isTeacherView
                                                    ? () =>
                                                        openTeacherModal({
                                                          kind: "transfer",
                                                          video: {
                                                            id: f.id || f.titre,
                                                            titre: f.titre,
                                                            sous: f.sous,
                                                            video: "",
                                                            support: f.url,
                                                            isCustom: Boolean(f.id),
                                                            resourceKind: "fiche",
                                                          },
                                                          sourceChapter: chapter,
                                                          isConcours: false,
                                                        })
                                                    : undefined
                                                }
                                                onDelete={
                                                  isTeacherView
                                                    ? () => deleteFiche(chapter.moduleId, chapter.id, f.id || f.titre)
                                                    : undefined
                                                }
                                              />
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* ── SECTION 2 : SÉANCES & REPLAYS VIDÉO DU COURS (GRILLE / LISTE) ── */}
                              {showVideos && (
                                <div className="space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <LecturePlayIcon className="w-4 h-4 text-[#5B21B6] dark:text-purple-400" />
                                      <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                                        Séances de cours &amp; Replays
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700 tabular-nums">
                                        {courseVideos.length}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                      {/* Bascule Grille / Liste compacte */}
                                      {courseVideos.length > 0 && (
                                        <div
                                          role="group"
                                          aria-label="Disposition des vidéos"
                                          className="inline-flex items-center p-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700"
                                        >
                                          <button
                                            type="button"
                                            aria-pressed={videoViewMode === "grid"}
                                            onClick={() =>
                                              setChapterVideoView((prev) => ({ ...prev, [chapter.id]: "grid" }))
                                            }
                                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                                              videoViewMode === "grid"
                                                ? "bg-[#162A4A] dark:bg-purple-600 text-white"
                                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                            }`}
                                          >
                                            <LayoutGrid className="w-3 h-3" />
                                            <span className="hidden sm:inline">Grille</span>
                                          </button>
                                          <button
                                            type="button"
                                            aria-pressed={videoViewMode === "list"}
                                            onClick={() =>
                                              setChapterVideoView((prev) => ({ ...prev, [chapter.id]: "list" }))
                                            }
                                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                                              videoViewMode === "list"
                                                ? "bg-[#162A4A] dark:bg-purple-600 text-white"
                                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                            }`}
                                          >
                                            <List className="w-3 h-3" />
                                            <span className="hidden sm:inline">Liste</span>
                                          </button>
                                        </div>
                                      )}

                                      {isTeacherView && (
                                        <>
                                          {chapter.hiddenVideoIds && chapter.hiddenVideoIds.length > 0 && (
                                            <button
                                              type="button"
                                              onClick={() => restoreVideos(chapter.moduleId || activeModule, chapter.id, false)}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-800 hover:bg-slate-700 text-purple-200 border border-purple-500/30 transition-colors cursor-pointer"
                                            >
                                              <RotateCcw className="w-3 h-3" />
                                              <span>Restaurer ({chapter.hiddenVideoIds.length})</span>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => openAddSession(chapter)}
                                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-[#5B21B6] hover:bg-[#4C1D95] text-white transition-colors cursor-pointer"
                                          >
                                            <PlusCircle className="w-3.5 h-3.5" />
                                            <span>Séance</span>
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {courseVideos.length > 0 ? (
                                    <div className={videoViewMode === "list" ? "space-y-2" : "ps-vid-grid"}>
                                      {displayedCourseVideos.map((vid, vIdx) => (
                                        <UnifiedChapterVideoCard
                                          key={vid.id || vIdx}
                                          vid={vid}
                                          index={vIdx}
                                          totalCount={displayedCourseVideos.length}
                                          chapTitre={chapter.titre}
                                          viewMode={videoViewMode}
                                          isLocked={!hasAccess}
                                          onRequireAccess={onRequireAccess}
                                          onOpenPdf={onOpenPdf}
                                          onOpenVideo={onOpenVideo}
                                          isTeacherView={isTeacherView}
                                          onEdit={
                                            isTeacherView
                                              ? () => openEditSession(chapter, vid, false)
                                              : undefined
                                          }
                                          onDelete={
                                            isTeacherView
                                              ? () => removeVideo(chapter.moduleId || activeModule, chapter.id, vid.id, false)
                                              : undefined
                                          }
                                          onTransfer={
                                            isTeacherView
                                              ? () => openTransferModal(vid, chapter, false)
                                              : undefined
                                          }
                                          onMoveUp={
                                            isTeacherView && vIdx > 0
                                              ? () => handleMoveVideo(chapter, vid.id, "prev", false)
                                              : undefined
                                          }
                                          onMoveDown={
                                            isTeacherView && vIdx < displayedCourseVideos.length - 1
                                              ? () => handleMoveVideo(chapter, vid.id, "next", false)
                                              : undefined
                                          }
                                          onDragStart={(e) => handleDragStart(chapter.moduleId || activeModule, chapter.id, vid.id, false, vid, e)}
                                          onDragOver={(e) => handleDragOver(chapter.id, vid.id, false, e)}
                                          onDragEnd={handleDragEnd}
                                          onDrop={() => handleDrop(chapter, vid.id, false)}
                                          isDragging={
                                            draggedVideo?.chapterId === chapter.id &&
                                            draggedVideo?.videoId === vid.id &&
                                            !draggedVideo?.isConcours
                                          }
                                          isDragOver={
                                            dragOverVideo?.chapterId === chapter.id &&
                                            dragOverVideo?.videoId === vid.id &&
                                            !dragOverVideo?.isConcours
                                          }
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="p-4 text-center rounded-xl bg-white/70 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                                      {selectedFiliere === "PSI" && chapter.id.includes("quantique")
                                        ? "La Physique Quantique est spécifique aux filières MP et PC (hors programme PSI)."
                                        : "Aucune séance vidéo enregistrée pour cette filière."}
                                    </div>
                                  )}

                                  {courseVideos.length > 8 && (
                                    <div className="text-center pt-1">
                                      <button
                                        type="button"
                                        onClick={() => toggleExpandVideos(chapter.id)}
                                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#0E1525] hover:border-[#162A4A] dark:hover:border-purple-400 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer"
                                      >
                                        <span>
                                          {isVideosExpanded
                                            ? "Afficher moins"
                                            : `Afficher les ${courseVideos.length} séances`}
                                        </span>
                                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isVideosExpanded ? "rotate-180" : ""}`} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* ── SECTION 3 : EXTRAITS DE CONCOURS & ANNALES PDF DU CHAPITRE ── */}
                              {showConcours && (
                                <div className="space-y-5">
                                  {/* 3A. Annales de Concours PDF correspondantes (2000–2026) — masquées derrière cadenas pour non abonnés */}
                                  {chapterAnnales.all.length > 0 && (
                                    <div className="space-y-3">
                                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <Trophy className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                          <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                                            Annales de Concours PDF sur ce chapitre
                                          </span>
                                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30 tabular-nums">
                                            {visibleAnnales.length}
                                          </span>
                                          {!hasAccess && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/90 dark:border-amber-500/35">
                                              <Lock className="w-2.5 h-2.5" />
                                              <span>Abonnés</span>
                                            </span>
                                          )}
                                        </div>

                                        {hasAccess && selectedFiliere !== "ALL" && (
                                          <div
                                            role="group"
                                            aria-label="Portée filière des annales"
                                            className="inline-flex items-center p-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-[11px]"
                                          >
                                            <button
                                              type="button"
                                              aria-pressed={annalesScope === "active"}
                                              onClick={() =>
                                                setAnnalesScopeByChapter((prev) => ({
                                                  ...prev,
                                                  [chapter.id]: "active",
                                                }))
                                              }
                                              className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                                                annalesScope === "active"
                                                  ? "bg-purple-600 text-white"
                                                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                              }`}
                                            >
                                              Filière {selectedFiliere} ({chapterAnnales.forFiliere.length})
                                            </button>
                                            <button
                                              type="button"
                                              aria-pressed={annalesScope === "all"}
                                              onClick={() =>
                                                setAnnalesScopeByChapter((prev) => ({
                                                  ...prev,
                                                  [chapter.id]: "all",
                                                }))
                                              }
                                              className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                                                annalesScope === "all"
                                                  ? "bg-purple-600 text-white"
                                                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                              }`}
                                            >
                                              Toutes ({chapterAnnales.all.length})
                                            </button>
                                          </div>
                                        )}
                                      </div>

                                      {!hasAccess ? (
                                        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0E1525] border border-amber-200/90 dark:border-amber-500/30 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                          <div className="flex items-start gap-3.5 min-w-0">
                                            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-400/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                                              <Lock className="w-5 h-5" />
                                            </div>
                                            <div className="space-y-1">
                                              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                                {chapterAnnales.all.length} annale{chapterAnnales.all.length > 1 ? "s" : ""} de concours classée{chapterAnnales.all.length > 1 ? "s" : ""} pour ce chapitre
                                              </h4>
                                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                                                La sélection et le classement des épreuves de concours (CNC, Mines-Ponts, Centrale, CCINP, X-ENS) reliées à <strong>{chapter.titre}</strong> avec leurs corrections sont réservés aux étudiants abonnés.
                                              </p>
                                            </div>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onRequireAccess?.(
                                                `Annales de concours classées — ${chapter.titre} (${chapterAnnales.all.length} sujets)`,
                                                "annales"
                                              )
                                            }
                                            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                          >
                                            <Lock className="w-3.5 h-3.5" />
                                            <span>Déverrouiller les annales</span>
                                          </button>
                                        </div>
                                      ) : displayedAnnales.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                          {displayedAnnales.map((match, mIdx) => {
                                            const ep = match.epreuve;
                                            const title =
                                              ep.titreSujet && ep.titreSujet.trim() !== ""
                                                ? ep.titreSujet.trim()
                                                : ep.label;
                                            const corrigesList =
                                              ep.corriges && ep.corriges.length > 0
                                                ? ep.corriges
                                                : ep.correction && ep.correction.trim() !== ""
                                                ? [{ id: "legacy", titre: "Corrigé", url: ep.correction }]
                                                : [];
                                            const pdfDocs: PdfDocOption[] = [
                                              ...(match.hasEnonce
                                                ? [{ label: "Énoncé", url: ep.enonce }]
                                                : []),
                                              ...corrigesList.map((c, idx) => ({
                                                label: c.titre || `Corrigé ${idx + 1}`,
                                                url: c.url,
                                              })),
                                            ];
                                            const modalTitle = `${match.blockShortTitre} ${ep.annee} (${ep.filiere}) — ${title}`;

                                            return (
                                              <div
                                                key={`${match.blockId}-${ep.id || mIdx}`}
                                                className="p-3 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/40 transition-colors flex flex-col justify-between gap-2.5"
                                              >
                                                <div className="space-y-1.5">
                                                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                                                    <span className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30">
                                                      {match.blockIcon} {match.blockShortTitre}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums">
                                                      {ep.annee}
                                                    </span>
                                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                                      {ep.filiere}
                                                    </span>
                                                    {ep.isPrepaSciencesCorrige && (
                                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border border-emerald-300/70 dark:border-emerald-500/40">
                                                        <Award className="w-2.5 h-2.5" />
                                                        <span>PrépaSciences</span>
                                                      </span>
                                                    )}
                                                  </div>

                                                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                                                    {title}
                                                  </h4>

                                                  {match.matchedSousThemes.length > 0 && (
                                                    <div className="flex flex-wrap gap-1">
                                                      {match.matchedSousThemes.slice(0, 2).map((stId) => {
                                                        const st = SOUS_THEME_MAP[stId];
                                                        if (!st) return null;
                                                        return (
                                                          <span
                                                            key={stId}
                                                            className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/25"
                                                          >
                                                            # {st.shortLabel}
                                                          </span>
                                                        );
                                                      })}
                                                    </div>
                                                  )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                                                  {match.hasEnonce && (
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        onOpenPdf(
                                                          ep.enonce,
                                                          modalTitle,
                                                          pdfDocs.length > 1 ? pdfDocs : undefined,
                                                          0
                                                        )
                                                      }
                                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
                                                    >
                                                      <FileText className="w-3 h-3" />
                                                      <span>Énoncé</span>
                                                    </button>
                                                  )}
                                                  {corrigesList.slice(0, 2).map((corr, cIdx) => (
                                                    <button
                                                      key={corr.id || cIdx}
                                                      type="button"
                                                      onClick={() =>
                                                        onOpenPdf(
                                                          corr.url,
                                                          modalTitle,
                                                          pdfDocs.length > 1 ? pdfDocs : undefined,
                                                          (match.hasEnonce ? 1 : 0) + cIdx
                                                        )
                                                      }
                                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
                                                      title={corr.titre}
                                                    >
                                                      <CheckCircle2 className="w-3 h-3" />
                                                      <span className="truncate max-w-[125px]">
                                                        {corr.titre || "Corrigé"}
                                                      </span>
                                                    </button>
                                                  ))}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      ) : (
                                        <div className="p-3.5 text-center rounded-xl bg-white/70 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                                          Aucune annale PDF spécifique en {selectedFiliere} pour ce chapitre. Cliquez sur « Toutes ({chapterAnnales.all.length}) » pour consulter les sujets des autres filières CPGE.
                                        </div>
                                      )}

                                      {hasAccess && visibleAnnales.length > 6 && (
                                        <div className="text-center pt-1">
                                          <button
                                            type="button"
                                            onClick={() => toggleExpandAnnales(chapter.id)}
                                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#0E1525] hover:border-purple-500 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer"
                                          >
                                            <span>
                                              {isAnnalesExpanded
                                                ? "Afficher moins"
                                                : `Afficher les ${visibleAnnales.length} annales PDF`}
                                            </span>
                                            <ChevronDown
                                              className={`w-3.5 h-3.5 transition-transform ${
                                                isAnnalesExpanded ? "rotate-180" : ""
                                              }`}
                                            />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* 3B. Extraits Vidéo de Concours & Problèmes Types */}
                                  {concoursVideos.length > 0 && (
                                    <div className="space-y-3">
                                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <LaurelAwardIcon className="w-4 h-4 text-[#9A7828] dark:text-[#D4B26A]" />
                                          <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                                            Extraits de concours &amp; Problèmes types (Vidéos)
                                          </span>
                                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] border border-[#C6A15B]/35 tabular-nums">
                                            {concoursVideos.length}
                                          </span>
                                        </div>

                                        <div className="flex items-center gap-2 flex-wrap">
                                          <div
                                            role="group"
                                            aria-label="Disposition des extraits concours"
                                            className="inline-flex items-center p-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700"
                                          >
                                            <button
                                              type="button"
                                              aria-pressed={concoursViewMode === "grid"}
                                              onClick={() =>
                                                setChapterConcoursView((prev) => ({ ...prev, [chapter.id]: "grid" }))
                                              }
                                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                                                concoursViewMode === "grid"
                                                  ? "bg-[#9A7828] text-white"
                                                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                              }`}
                                            >
                                              <LayoutGrid className="w-3 h-3" />
                                              <span className="hidden sm:inline">Grille</span>
                                            </button>
                                            <button
                                              type="button"
                                              aria-pressed={concoursViewMode === "list"}
                                              onClick={() =>
                                                setChapterConcoursView((prev) => ({ ...prev, [chapter.id]: "list" }))
                                              }
                                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                                                concoursViewMode === "list"
                                                  ? "bg-[#9A7828] text-white"
                                                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                              }`}
                                            >
                                              <List className="w-3 h-3" />
                                              <span className="hidden sm:inline">Liste</span>
                                            </button>
                                          </div>

                                          {isTeacherView && chapter.hiddenConcoursVideoIds && chapter.hiddenConcoursVideoIds.length > 0 && (
                                            <button
                                              type="button"
                                              onClick={() => restoreVideos(chapter.moduleId || activeModule, chapter.id, true)}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-800 hover:bg-slate-700 text-[#E3C789] border border-[#C6A15B]/35 transition-colors cursor-pointer"
                                            >
                                              <RotateCcw className="w-3 h-3" />
                                              <span>Restaurer ({chapter.hiddenConcoursVideoIds.length})</span>
                                            </button>
                                          )}
                                        </div>
                                      </div>

                                      <div className={concoursViewMode === "list" ? "space-y-2" : "ps-vid-grid"}>
                                        {displayedConcoursVideos.map((cVid, cIdx) => (
                                          <ConcoursExtractCard
                                            key={cVid.id || cIdx}
                                            vid={cVid}
                                            index={cIdx}
                                            totalCount={displayedConcoursVideos.length}
                                            chapTitre={chapter.titre}
                                            viewMode={concoursViewMode}
                                            isLocked={!hasAccess}
                                            onRequireAccess={onRequireAccess}
                                            onOpenPdf={onOpenPdf}
                                            onOpenVideo={onOpenVideo}
                                            isTeacherView={isTeacherView}
                                            onEdit={
                                              isTeacherView
                                                ? () => openEditSession(chapter, cVid, true)
                                                : undefined
                                            }
                                            onDelete={
                                              isTeacherView
                                                ? () => removeVideo(chapter.moduleId || activeModule, chapter.id, cVid.id, true)
                                                : undefined
                                            }
                                            onTransfer={
                                              isTeacherView
                                                ? () => openTransferModal(cVid, chapter, true)
                                                : undefined
                                            }
                                            onMoveUp={
                                              isTeacherView && cIdx > 0
                                                ? () => handleMoveVideo(chapter, cVid.id, "prev", true)
                                                : undefined
                                            }
                                            onMoveDown={
                                              isTeacherView && cIdx < displayedConcoursVideos.length - 1
                                                ? () => handleMoveVideo(chapter, cVid.id, "next", true)
                                                : undefined
                                            }
                                            onDragStart={(e) => handleDragStart(chapter.moduleId || activeModule, chapter.id, cVid.id, true, cVid, e)}
                                            onDragOver={(e) => handleDragOver(chapter.id, cVid.id, true, e)}
                                            onDragEnd={handleDragEnd}
                                            onDrop={() => handleDrop(chapter, cVid.id, true)}
                                            isDragging={
                                              draggedVideo?.chapterId === chapter.id &&
                                              draggedVideo?.videoId === cVid.id &&
                                              draggedVideo?.isConcours
                                            }
                                            isDragOver={
                                              dragOverVideo?.chapterId === chapter.id &&
                                              dragOverVideo?.videoId === cVid.id &&
                                              dragOverVideo?.isConcours
                                            }
                                          />
                                        ))}
                                      </div>

                                      {concoursVideos.length > 8 && (
                                        <div className="text-center pt-1">
                                          <button
                                            type="button"
                                            onClick={() => toggleExpandConcours(chapter.id)}
                                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#0E1525] hover:border-[#9A7828] text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer"
                                          >
                                            <span>
                                              {isConcoursExpanded
                                                ? "Afficher moins"
                                                : `Afficher les ${concoursVideos.length} extraits`}
                                            </span>
                                            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isConcoursExpanded ? "rotate-180" : ""}`} />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* ── SECTION 4 : TD, EXERCICES CIBLÉS & DEVOIRS LIBRES (DL) ── */}
                              {showTd && (
                                <div className="space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center gap-2">
                                      <QuillSheetIcon className="w-4 h-4 text-[#1E6B47] dark:text-emerald-400" />
                                      <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                                        TD, Exercices Ciblés &amp; Devoirs Libres
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700 tabular-nums">
                                        {tds.length}
                                      </span>
                                    </div>

                                    {isTeacherView && (
                                      <button
                                        type="button"
                                        onClick={() => openAddExercise(chapter)}
                                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-[#1E6B47] hover:bg-[#165236] text-white transition-colors cursor-pointer"
                                      >
                                        <PlusCircle className="w-3.5 h-3.5" />
                                        <span>Ajouter un TD</span>
                                      </button>
                                    )}
                                  </div>

                                  {tds.length > 0 ? (
                                    <div className="space-y-2">
                                      {displayedTds.map((td, tIdx) => {
                                        const tdDomKey = td.id || td.titre;
                                        const isTdSpotlight =
                                          aiSpotlight.chapterId === chapter.id &&
                                          Boolean(aiSpotlight.tdId) &&
                                          (td.id === aiSpotlight.tdId || td.titre === aiSpotlight.tdId);

                                        return (
                                          <CourseExerciseLine
                                            key={td.id || tIdx}
                                            domId={`ai-td-${tdDomKey}`}
                                            isHighlighted={isTdSpotlight}
                                            item={td}
                                            index={tIdx}
                                            chapTitre={chapter.titre}
                                            isLocked={!hasAccess}
                                            onRequireAccess={onRequireAccess}
                                            onOpenPdf={onOpenPdf}
                                            onOpenVideo={onOpenVideo}
                                            isTeacherView={isTeacherView}
                                            onTransfer={
                                              isTeacherView
                                                ? () =>
                                                    openTeacherModal({
                                                      kind: "transfer",
                                                      video: {
                                                        id: td.id || td.titre,
                                                        titre: td.titre,
                                                        sous: td.sous,
                                                        video: td.video || "",
                                                        support: td.enonce,
                                                        isCustom: Boolean(td.id),
                                                        resourceKind: "exercise",
                                                        exercise: td,
                                                      },
                                                      sourceChapter: chapter,
                                                      isConcours: false,
                                                    })
                                                : undefined
                                            }
                                            onDelete={
                                              isTeacherView && td.id
                                                ? () => deleteExercise(chapter.moduleId, chapter.id, td.id!)
                                                : undefined
                                            }
                                          />
                                        );
                                      })}

                                      {tds.length > 6 && (
                                        <div className="text-center pt-1.5">
                                          <button
                                            type="button"
                                            onClick={() => toggleExpandTd(chapter.id)}
                                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#0E1525] hover:border-[#1E6B47] text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer"
                                          >
                                            <span>
                                              {isTdExpanded
                                                ? "Afficher moins"
                                                : `Afficher tous les ${tds.length} TD & exercices`}
                                            </span>
                                            <ChevronDown
                                              className={`w-3.5 h-3.5 transition-transform ${
                                                isTdExpanded ? "rotate-180" : ""
                                              }`}
                                            />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="p-4 text-center rounded-xl bg-white/70 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500">
                                      Aucun TD enregistré pour ce chapitre pour le moment.
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </article>
                  );
                })}

                {filteredChapters.length === 0 && (
                  <div className="p-12 text-center bg-white dark:bg-[#0E1525] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 space-y-2">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Aucun chapitre ne correspond à votre recherche.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveModule("all");
                        setMasteryFilter("all");
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#162A4A] text-white hover:bg-[#5B21B6] transition-colors cursor-pointer"
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modales d'édition enseignant (chargées dynamiquement à la demande) */}
      {teacherModal && (
        <CoursesTeacherModals
          key={teacherModalKey}
          intent={teacherModal}
          activeCoursesData={activeCoursesData}
          activeModule={activeModule}
          selectedNiveau={selectedNiveau}
          onClose={() => setTeacherModal(null)}
          onToast={(msg) => setToastMessage(msg)}
          onChapterOpen={(chapId) => setOpenChapterIds((prev) => new Set([...Array.from(prev), chapId]))}
          onSelectModule={(modId) => setActiveModule(modId)}
        />
      )}


      {/* Tiroir Espace Personnel Étudiant par chapitre (séparé du Programme Officiel) */}
      <StudentChapterWorkspaceDrawer
        isOpen={Boolean(workspaceModal)}
        onClose={() => setWorkspaceModal(null)}
        trackId={activeTrackId}
        chapterId={workspaceModal?.chapterId || ""}
        chapterTitle={workspaceModal?.chapterTitle || ""}
        moduleTitle={workspaceModal?.moduleTitle}
        workspace={getChapterWorkspace(workspaceModal?.chapterId || "")}
        isAuthenticated={isAuthenticatedForWorkspace}
        studentName={activeCurrentUser?.fullName}
        syncState={workspaceSyncState}
        storageBackend={workspaceStorageBackend}
        onUpdateWorkspace={updateChapterWorkspace}
      />

      {/* Tiroir Programme Officiel CPGE par chapitre et par filière */}
      <ProgrammeOfficielDrawer
        isOpen={Boolean(programmeModal)}
        onClose={() => setProgrammeModal(null)}
        trackId={activeTrackId}
        chapterId={programmeModal?.chapterId || ""}
        chapterTitle={programmeModal?.chapterTitle || ""}
        moduleTitle={programmeModal?.moduleTitle}
        programme={
          programmeModal ? (trackProgrammes?.[programmeModal.chapterId] ?? null) : null
        }
        syncedCheckedNotions={
          isAuthenticatedForWorkspace && programmeModal
            ? getChapterWorkspace(programmeModal.chapterId).checkedNotions ?? []
            : undefined
        }
        onToggleNotion={
          isAuthenticatedForWorkspace && programmeModal
            ? (key) => toggleNotionChecked(programmeModal.chapterId, key)
            : undefined
        }
        onResetNotions={
          isAuthenticatedForWorkspace && programmeModal
            ? () => resetNotionChecks(programmeModal.chapterId)
            : undefined
        }
        onOpenOfficialPdf={(url, title, page) => {
          if (onOpenFreePdf) {
            onOpenFreePdf(url, title, undefined, undefined, page);
          } else {
            onOpenPdf(url, title, undefined, undefined, page);
          }
        }}
      />

      {/* Toast Notification Flottante */}
      {toastMessage && (
        <div className="fixed bottom-24 right-5 sm:right-6 z-50 bg-slate-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3 max-w-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-medium leading-relaxed">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 text-slate-400 hover:text-white ml-auto cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
