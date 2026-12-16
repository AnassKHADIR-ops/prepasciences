"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useDeferredValue,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import {
  ConcoursBlock,
  EpreuveItem,
  CorrigePartieItem,
  THEMES_MODULES,
  ThemeModuleItem,
  FILIERES_CONCOURS,
  FiliereConcours,
  parseEpreuveFilieres,
  resolveUserDefaultFiliere,
} from "./pcConcoursData";
import {
  Search,
  X,
  ChevronDown,
  FileText,
  CheckCircle2,
  Play,
  Trophy,
  Edit2,
  Trash2,
  PlusCircle,
  Eye,
  SlidersHorizontal,
  RotateCcw,
  Compass,
  Award,
  Clock,
  Lock,
} from "lucide-react";
import { LaurelAwardIcon } from "@/components/ui/AcademicIcons";
import { useAuth } from "@/context/AuthContext";
import { useCourses } from "@/context/CoursesContext";
import { DEFAULT_TRACK, type TrackId } from "@/lib/tracks";
import type { LockCategory } from "@/components/video/FreemiumLockModal";
import {
  getConcoursDB,
  loadConcoursDB,
  resetConcoursDBAsync,
  addConcoursBlock,
  editConcoursBlock,
  deleteConcoursBlock,
  addEpreuveToConcours,
  editEpreuveInConcours,
  deleteEpreuveFromConcours,
} from "@/lib/concoursStore";
import {
  SOUS_THEMES_CATALOG,
  SOUS_THEME_MAP,
} from "@/lib/concoursCorrespondances";
import type { PdfDocOption } from "./PdfViewerModal";

const SubjectTrainingModal = dynamic(
  () => import("./SubjectTrainingModal").then((m) => m.SubjectTrainingModal),
  { ssr: false }
);

interface ConcoursWidgetProps {
  hasAccess?: boolean;
  onRequireAccess?: (resourceTitle: string, category?: LockCategory) => void;
  onOpenPdf: (
    url: string,
    title: string,
    docs?: PdfDocOption[],
    initialIndex?: number,
    page?: number
  ) => void;
  onOpenVideo: (url: string, title: string) => void;
  initialFiliere?: FiliereConcours | null;
  initialSousTheme?: string | null;
  focusToken?: string;
  onSelectFiliere?: (filiere: FiliereConcours) => void;
}

type MatiereFilter = "all" | "physique" | "chimie";

let corrigePartSeq = 0;
function nextCorrigePartId(): string {
  corrigePartSeq += 1;
  return `corr-${corrigePartSeq}`;
}

export function ConcoursWidget({
  hasAccess = false,
  onRequireAccess,
  onOpenPdf,
  onOpenVideo,
  initialFiliere = null,
  initialSousTheme = null,
  focusToken = "",
  onSelectFiliere,
}: ConcoursWidgetProps) {
  const { currentUser, isTeacher, isAdmin, teacherViewMode, toggleTeacherViewMode } = useAuth();
  const { trackId } = useCourses();

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const activeIsTeacher = isMounted && isTeacher;
  const activeIsAdmin = isMounted && isAdmin;
  const isTeacherView = (activeIsTeacher || activeIsAdmin) && teacherViewMode === "teacher";

  // Annales de LA filière active uniquement (aucun mélange entre filières)
  const activeTrack: TrackId = trackId || DEFAULT_TRACK;

  const [concoursState, setConcoursState] = useState<{
    track: FiliereConcours;
    blocks: ConcoursBlock[];
    loaded: boolean;
  }>(() => {
    const initTrack = (trackId || DEFAULT_TRACK) as FiliereConcours;
    const initBlocks = getConcoursDB(initTrack);
    return { track: initTrack, blocks: initBlocks, loaded: initBlocks.length > 0 };
  });
  const concoursData = concoursState.blocks;
  const setConcoursData = useCallback((blocks: ConcoursBlock[], targetTrack?: FiliereConcours) => {
    setConcoursState((prev) => ({
      track: targetTrack ?? prev.track,
      blocks,
      loaded: true,
    }));
  }, []);
  const [localFiliere, setLocalFiliere] = useState<FiliereConcours | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [expandedAllYearsBlocks, setExpandedAllYearsBlocks] = useState<Record<string, boolean>>({});
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeMatiere, setActiveMatiere] = useState<MatiereFilter>("all");
  const [activeTheme, setActiveTheme] = useState<string>("all");
  const [activeSousTheme, setActiveSousTheme] = useState<string>("all");
  const [trainingTarget, setTrainingTarget] = useState<{
    block: ConcoursBlock;
    epreuve: EpreuveItem;
  } | null>(null);
  const [openBlocksByFiliere, setOpenBlocksByFiliere] = useState<
    Partial<Record<FiliereConcours, Record<string, boolean>>>
  >({});

  const defaultUserFiliere = resolveUserDefaultFiliere(
    isMounted ? currentUser?.filiere : undefined
  );
  const selectedFiliere: FiliereConcours =
    initialFiliere ?? localFiliere ?? defaultUserFiliere;

  const collapseCurrentFiliere = useCallback(() => {
    setOpenBlocksByFiliere((prev) => ({
      ...prev,
      [selectedFiliere]: {},
    }));
  }, [selectedFiliere]);

  const expandBlocksForFiliere = useCallback(
    (blockIds: string[]) => {
      const nextMap: Record<string, boolean> = {};
      blockIds.forEach((id) => {
        nextMap[id] = true;
      });
      setOpenBlocksByFiliere((prev) => ({
        ...prev,
        [selectedFiliere]: nextMap,
      }));
    },
    [selectedFiliere]
  );

  const isLoadingConcours = !concoursState.loaded || concoursState.track !== selectedFiliere;

  const refreshConcours = useCallback(() => {
    setConcoursData(getConcoursDB(selectedFiliere), selectedFiliere);
  }, [selectedFiliere, setConcoursData]);

  // Chargement à la demande du mini-fichier concours de LA filière active
  useEffect(() => {
    let cancelled = false;
    loadConcoursDB(selectedFiliere)
      .then((blocks) => {
        if (!cancelled) {
          setConcoursData(blocks, selectedFiliere);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConcoursState((prev) => ({ ...prev, track: selectedFiliere, loaded: true }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFiliere, setConcoursData]);

  const handleSelectFiliere = useCallback(
    (fil: FiliereConcours) => {
      setLocalFiliere(fil);
      setActiveFilter("all");
      setActiveMatiere("all");
      setActiveTheme("all");
      setActiveSousTheme("all");
      setOpenBlocksByFiliere((prev) => ({
        ...prev,
        [fil]: {},
      }));
      onSelectFiliere?.(fil);
    },
    [onSelectFiliere]
  );

  const activeFiliereInfo = useMemo(
    () => FILIERES_CONCOURS.find((f) => f.id === selectedFiliere) || FILIERES_CONCOURS[0],
    [selectedFiliere]
  );

  // Map des thèmes pour consultation rapide
  const themeMap = useMemo(() => {
    const m: Record<string, ThemeModuleItem> = {};
    THEMES_MODULES.forEach((t) => {
      m[t.id] = t;
    });
    return m;
  }, []);

  // Décompte global d'épreuves par filière (affiché dans les onglets Filières)
  const filiereTotals = useMemo(() => {
    const counts: Record<FiliereConcours, number> = {
      MP: 0,
      PSI: 0,
      PC: 0,
      TSI: 0,
      PT: 0,
    };
    concoursData.forEach((block) => {
      block.sujets.forEach((s) => {
        const fils = parseEpreuveFilieres(s.filiere, s.filieres);
        fils.forEach((f) => {
          counts[f] += 1;
        });
      });
    });
    return counts;
  }, [concoursData]);

  // ── FILTRAGE STRICT PAR FILIÈRE (BASE PURGÉE DE LA FILIÈRE ACTIVE) ──
  const filiereBlocks = useMemo(() => {
    return concoursData
      .map((block) => {
        const matchingSujets = block.sujets.filter((s) => {
          const fils = parseEpreuveFilieres(s.filiere, s.filieres);
          return fils.includes(selectedFiliere);
        });
        if (matchingSujets.length === 0) return null;
        return {
          ...block,
          sujets: matchingSujets,
        };
      })
      .filter(Boolean) as ConcoursBlock[];
  }, [concoursData, selectedFiliere]);

  // Ouverture & filtrage automatique lorsqu'un lien du Tuteur IA cible un sous-thème d'annales
  const [aiHighlightedSousTheme, setAiHighlightedSousTheme] = useState<string | null>(null);

  useEffect(() => {
    if (!initialSousTheme || !SOUS_THEME_MAP[initialSousTheme]) return;
    const meta = SOUS_THEME_MAP[initialSousTheme];

    const timer = window.setTimeout(() => {
      setActiveFilter("all");
      setActiveMatiere("all");
      setSearchQuery("");
      setActiveTheme(meta.themeParent || "all");
      setActiveSousTheme(initialSousTheme);
      setAiHighlightedSousTheme(initialSousTheme);

      const matchingIds = filiereBlocks
        .filter((b) => b.sujets.some((s) => (s.sousThemes || []).includes(initialSousTheme)))
        .slice(0, 3)
        .map((b) => b.id);
      if (matchingIds.length > 0) {
        expandBlocksForFiliere(matchingIds);
      }
    }, 0);

    const scrollTimer = window.setTimeout(() => {
      const targetEl = document.getElementById("ai-concours-results");
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 240);

    const clearTimer = window.setTimeout(() => {
      setAiHighlightedSousTheme(null);
    }, 10000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [initialSousTheme, focusToken, filiereBlocks, expandBlocksForFiliere]);

  // ══════════════════════════════════════════════════════════════════════════
  // ÉTATS ET GESTIONNAIRES MODALS D'ADMINISTRATION
  // ══════════════════════════════════════════════════════════════════════════
  const [activeModal, setActiveModal] = useState<
    "create_concours" | "edit_concours" | "create_epreuve" | "edit_epreuve" | null
  >(null);

  const [editingConcoursId, setEditingConcoursId] = useState<string | null>(null);
  const [concoursFormTitre, setConcoursFormTitre] = useState("");
  const [concoursFormMeta, setConcoursFormMeta] = useState("");
  const [concoursFormIcon, setConcoursFormIcon] = useState("🏆");

  const [targetConcoursId, setTargetConcoursId] = useState<string | null>(null);
  const [editingEpreuveId, setEditingEpreuveId] = useState<string | null>(null);
  const [epreuveFormAnnee, setEpreuveFormAnnee] = useState("");
  const [epreuveFormFiliere, setEpreuveFormFiliere] = useState<string>("MP");
  const [epreuveFormMatiere, setEpreuveFormMatiere] = useState<string>("Physique");
  const [epreuveFormLabel, setEpreuveFormLabel] = useState("");
  const [epreuveFormEnonce, setEpreuveFormEnonce] = useState("");
  const [epreuveFormCorriges, setEpreuveFormCorriges] = useState<CorrigePartieItem[]>([]);
  const [epreuveFormVideo, setEpreuveFormVideo] = useState("");

  const openAddConcours = () => {
    setEditingConcoursId(null);
    setConcoursFormTitre("");
    setConcoursFormMeta("Épreuves officielles & Corrigés détaillés");
    setConcoursFormIcon("🏆");
    setActiveModal("create_concours");
  };

  const openEditConcours = (block: ConcoursBlock) => {
    setEditingConcoursId(block.id);
    setConcoursFormTitre(block.titre);
    setConcoursFormMeta(block.meta);
    setConcoursFormIcon(block.icon || "🏆");
    setActiveModal("edit_concours");
  };

  const handleSaveConcours = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concoursFormTitre.trim()) return;

    if (activeModal === "create_concours") {
      addConcoursBlock(activeTrack, {
        titre: concoursFormTitre.trim(),
        meta: concoursFormMeta.trim(),
        icon: concoursFormIcon.trim() || "🏆",
      });
    } else if (activeModal === "edit_concours" && editingConcoursId) {
      editConcoursBlock(activeTrack, editingConcoursId, {
        titre: concoursFormTitre.trim(),
        meta: concoursFormMeta.trim(),
        icon: concoursFormIcon.trim() || "🏆",
      });
    }

    refreshConcours();
    setActiveModal(null);
    setEditingConcoursId(null);
  };

  const handleDeleteConcours = (blockId: string, titre: string) => {
    if (confirm(`Confirmez-vous la suppression du concours « ${titre} » et de tous ses sujets ?`)) {
      deleteConcoursBlock(activeTrack, blockId);
      refreshConcours();
    }
  };

  const openAddEpreuve = (blockId: string) => {
    setTargetConcoursId(blockId);
    setEditingEpreuveId(null);
    setEpreuveFormAnnee(new Date().getFullYear().toString());
    setEpreuveFormFiliere(selectedFiliere);
    setEpreuveFormMatiere("Physique");
    setEpreuveFormLabel("");
    setEpreuveFormEnonce("");
    setEpreuveFormCorriges([
      {
        id: nextCorrigePartId(),
        titre: "Corrigé Détaillé Officiel",
        url: "",
      },
    ]);
    setEpreuveFormVideo("");
    setActiveModal("create_epreuve");
  };

  const openEditEpreuve = (blockId: string, epreuve: EpreuveItem) => {
    setTargetConcoursId(blockId);
    setEditingEpreuveId(epreuve.id || null);
    setEpreuveFormAnnee(epreuve.annee.toString());
    setEpreuveFormFiliere(epreuve.filiere);
    setEpreuveFormMatiere(epreuve.matiere || "Physique");
    setEpreuveFormLabel(epreuve.label);
    setEpreuveFormEnonce(epreuve.enonce);

    let parts: CorrigePartieItem[] = [];
    if (epreuve.corriges && epreuve.corriges.length > 0) {
      parts = [...epreuve.corriges];
    } else if (epreuve.correction && epreuve.correction.trim() !== "") {
      parts.push({
        id: nextCorrigePartId(),
        titre: "Corrigé Détaillé Officiel",
        url: epreuve.correction,
      });
    }

    setEpreuveFormCorriges(parts);
    setEpreuveFormVideo(epreuve.video || "");
    setActiveModal("edit_epreuve");
  };

  const handleSaveEpreuve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetConcoursId || !epreuveFormLabel.trim()) return;

    const cleanCorriges = epreuveFormCorriges
      .map((c) => ({ ...c, titre: c.titre.trim(), url: c.url.trim() }))
      .filter((c) => c.url !== "");

    if (activeModal === "create_epreuve") {
      addEpreuveToConcours(activeTrack, targetConcoursId, {
        annee: epreuveFormAnnee.trim() || new Date().getFullYear().toString(),
        filiere: epreuveFormFiliere.trim() || selectedFiliere,
        matiere: epreuveFormMatiere.trim(),
        label: epreuveFormLabel.trim(),
        enonce: epreuveFormEnonce.trim(),
        corriges: cleanCorriges,
        video: epreuveFormVideo.trim() || null,
      });
    } else if (activeModal === "edit_epreuve" && editingEpreuveId) {
      editEpreuveInConcours(activeTrack, targetConcoursId, editingEpreuveId, {
        annee: epreuveFormAnnee.trim(),
        filiere: epreuveFormFiliere.trim(),
        matiere: epreuveFormMatiere.trim(),
        label: epreuveFormLabel.trim(),
        enonce: epreuveFormEnonce.trim(),
        corriges: cleanCorriges,
        video: epreuveFormVideo.trim() || null,
      });
    }

    refreshConcours();
    setActiveModal(null);
    setTargetConcoursId(null);
    setEditingEpreuveId(null);
  };

  const handleDeleteEpreuve = (blockId: string, epreuveId: string | number) => {
    deleteEpreuveFromConcours(activeTrack, blockId, epreuveId);
    refreshConcours();
  };

  // Calcul des statistiques strictement pour la filière active
  const stats = useMemo(() => {
    let totalEpreuves = 0;
    let enoncesCount = 0;
    let corrigesCount = 0;
    let videosCount = 0;
    let physiqueCount = 0;
    let chimieCount = 0;

    filiereBlocks.forEach((b) => {
      b.sujets.forEach((s) => {
        totalEpreuves++;
        if (s.enonce && s.enonce.trim() !== "") enoncesCount++;
        const hasCorriges =
          (s.corriges && s.corriges.length > 0) ||
          Boolean(s.correction && s.correction.trim() !== "");
        if (hasCorriges) corrigesCount++;

        const vLen =
          s.videos && s.videos.length > 0
            ? s.videos.length
            : s.video && s.video.trim() !== ""
            ? 1
            : 0;
        videosCount += vLen;

        const mat = (s.matiere || "").toLowerCase();
        if (mat === "chimie") chimieCount++;
        else if (mat.includes("physique")) physiqueCount++;
      });
    });

    return {
      concours: filiereBlocks.length,
      totalEpreuves,
      sujets: enoncesCount,
      corriges: corrigesCount,
      videos: videosCount,
      physiqueCount,
      chimieCount,
    };
  }, [filiereBlocks]);

  // Options dynamiques des filtres par banque de concours (uniquement celles présentes dans la filière!)
  const filterOptions = useMemo(() => {
    const list = [{ id: "all", label: "Toutes les banques", count: stats.totalEpreuves }];
    filiereBlocks.forEach((b) => {
      list.push({
        id: b.id,
        label: `${b.icon || "🏆"} ${b.titre.split("—")[0].trim()}`,
        count: b.sujets.length,
      });
    });
    return list;
  }, [filiereBlocks, stats.totalEpreuves]);

  // Décompte dynamique des épreuves par thème (strictement dans la filière active)
  const themeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filiereBlocks.forEach((b) => {
      b.sujets.forEach((s) => {
        (s.themes || []).forEach((tId) => {
          counts[tId] = (counts[tId] || 0) + 1;
        });
      });
    });
    return counts;
  }, [filiereBlocks]);

  // Décompte dynamique par notion précise / sous-thème (dans la filière active et le thème actif)
  const sousThemeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filiereBlocks.forEach((b) => {
      b.sujets.forEach((s) => {
        if (activeTheme !== "all" && !(s.themes || []).includes(activeTheme)) return;
        (s.sousThemes || []).forEach((stId) => {
          counts[stId] = (counts[stId] || 0) + 1;
        });
      });
    });
    return counts;
  }, [filiereBlocks, activeTheme]);

  const availableSousThemes = useMemo(() => {
    return SOUS_THEMES_CATALOG.filter((st) => {
      if (activeTheme !== "all" && st.themeParent !== activeTheme) return false;
      return (sousThemeCounts[st.id] || 0) > 0;
    });
  }, [activeTheme, sousThemeCounts]);

  const effectiveSousTheme = useMemo(() => {
    if (activeSousTheme === "all") return "all";
    return availableSousThemes.some((st) => st.id === activeSousTheme)
      ? activeSousTheme
      : "all";
  }, [activeSousTheme, availableSousThemes]);

  const effectiveFilter = useMemo(() => {
    if (activeFilter === "all") return "all";
    return filiereBlocks.some((b) => b.id === activeFilter) ? activeFilter : "all";
  }, [activeFilter, filiereBlocks]);

  // Filtrage combiné (Filière active + Banque Concours + Matière + Thème + Notion précise + Recherche)
  const filteredBlocks = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();

    return filiereBlocks
      .map((block) => {
        if (effectiveFilter !== "all" && block.id !== effectiveFilter) {
          return null;
        }

        const filteredSujets = block.sujets.filter((s) => {
          // 1. Filtrage par matière
          if (activeMatiere === "physique") {
            const mat = (s.matiere || "").toLowerCase();
            if (!mat.includes("physique")) return false;
          } else if (activeMatiere === "chimie") {
            const mat = (s.matiere || "").toLowerCase();
            if (mat !== "chimie" && !mat.includes("chimie")) return false;
          }

          // 2. Filtrage par thème
          if (activeTheme !== "all") {
            const hasTheme = Array.isArray(s.themes) && s.themes.includes(activeTheme);
            if (!hasTheme) return false;
          }

          // 2 bis. Filtrage par notion précise (sous-thème)
          if (effectiveSousTheme !== "all") {
            const hasSt = Array.isArray(s.sousThemes) && s.sousThemes.includes(effectiveSousTheme);
            if (!hasSt) return false;
          }

          // 3. Filtrage par recherche textuelle (titre, label, parties, notions, année, vidéos)
          if (q) {
            const matchLabel = s.label.toLowerCase().includes(q);
            const matchTitre = (s.titreSujet || "").toLowerCase().includes(q);
            const matchAnnee = s.annee.toString().toLowerCase().includes(q);
            const matchDesc = (s.description || "").toLowerCase().includes(q);
            const matchParties = (s.parties || []).some((p) => p.toLowerCase().includes(q));
            const matchSousThemes = (s.sousThemes || []).some((stId) => {
              const st = SOUS_THEME_MAP[stId];
              return st
                ? st.label.toLowerCase().includes(q) || st.shortLabel.toLowerCase().includes(q)
                : false;
            });
            const matchConcours = block.titre.toLowerCase().includes(q);
            const matchVideos = (s.videos || []).some(
              (v) =>
                v.title.toLowerCase().includes(q) ||
                (v.chapitre || "").toLowerCase().includes(q)
            );
            if (
              !matchLabel &&
              !matchTitre &&
              !matchAnnee &&
              !matchDesc &&
              !matchParties &&
              !matchSousThemes &&
              !matchConcours &&
              !matchVideos
            ) {
              return false;
            }
          }

          return true;
        });

        if (filteredSujets.length === 0) return null;

        return {
          ...block,
          sujets: filteredSujets,
        };
      })
      .filter(Boolean) as ConcoursBlock[];
  }, [filiereBlocks, effectiveFilter, activeMatiere, activeTheme, effectiveSousTheme, deferredSearchQuery]);

  const hasActiveSearchOrFilter =
    effectiveFilter !== "all" ||
    activeMatiere !== "all" ||
    activeTheme !== "all" ||
    effectiveSousTheme !== "all" ||
    searchQuery.trim() !== "";

  const currentOpenBlocks = useMemo(
    () => openBlocksByFiliere[selectedFiliere] ?? {},
    [openBlocksByFiliere, selectedFiliere]
  );

  // Tout est replié par défaut : l'étudiant abonné clique sur la banque qu'il souhaite consulter.
  // Pour un visiteur non abonné, aucune banque ne se déplie : chaque clic ouvre la fenêtre d'inscription.
  const isBlockOpen = (id: string) => hasAccess && Boolean(currentOpenBlocks[id]);

  const toggleBlock = (block: ConcoursBlock) => {
    if (!hasAccess) {
      onRequireAccess?.(`${block.titre} (${selectedFiliere})`, "concours");
      return;
    }
    setOpenBlocksByFiliere((prev) => {
      const base = prev[selectedFiliere] ?? {};
      return {
        ...prev,
        [selectedFiliere]: { ...base, [block.id]: !base[block.id] },
      };
    });
  };

  const sortSessionKeys = (keys: string[]) => {
    const featured = new Set(["CNC Book", "2000-2010", "2019-2021", "Méthodologie", "Problèmes Sup"]);
    return keys.sort((a, b) => {
      const fa = featured.has(a);
      const fb = featured.has(b);
      if (fa && !fb) return -1;
      if (!fa && fb) return 1;
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      const isNumA = !isNaN(numA) && String(numA) === a;
      const isNumB = !isNaN(numB) && String(numB) === b;
      if (isNumA && isNumB) return numB - numA;
      if (isNumA && !isNumB) return -1;
      if (!isNumA && isNumB) return 1;
      return a.localeCompare(b);
    });
  };

  return (
    <div className="w-full max-w-[1460px] mx-auto font-sans space-y-4">
      {/* 1. Bandeau compact & prestigieux avec compteurs discrets sur une seule ligne */}
      <div className="rounded-2xl bg-white/85 dark:bg-[#0d1322]/85 border border-purple-200/70 dark:border-purple-500/25 px-5 py-3.5 sm:px-6 sm:py-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-100/80 dark:bg-purple-950/70 border border-purple-200/80 dark:border-purple-500/30 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4 text-purple-700 dark:text-purple-300" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Concours{" "}
            <span className="bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-800 dark:from-purple-400 dark:via-indigo-300 dark:to-purple-400 bg-clip-text text-transparent">
              {activeFiliereInfo.shortLabel}
            </span>
          </h2>
        </div>

        {/* Synthèse compacte sans boîte géante */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100/80 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30">
            <span>🏛️</span>
            <span>{stats.concours} banques</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
            <span>📄</span>
            <span>{stats.sujets} sujets</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
            <span>✅</span>
            <span>{stats.corriges} corrigés</span>
          </span>
          {stats.videos > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/30">
              <span>🎥</span>
              <span>{stats.videos} vidéos</span>
            </span>
          )}
        </div>
      </div>

      {/* ── BARRE D'ADMINISTRATION ENSEIGNANT / ADMIN ── */}
      {(activeIsTeacher || activeIsAdmin) && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/90 via-indigo-900/90 to-purple-950/90 text-white border border-purple-500/30 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-200">
              <LaurelAwardIcon className="w-5 h-5 text-[#E3C789]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-white">
                  Administration des Concours ({activeFiliereInfo.shortLabel})
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-500 text-white shadow-2xs">
                  {activeIsAdmin ? "Admin" : "Professeur"}
                </span>
              </div>
              <p className="text-xs text-purple-200/80 mt-0.5">
                {isTeacherView
                  ? "Mode édition actif : gérez les énoncés, corrigés multi-parties et vidéos par filière"
                  : "Aperçu étudiant actif : cliquez sur « Activer Mode Éditeur » pour modifier"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={toggleTeacherViewMode}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                isTeacherView
                  ? "bg-slate-800 hover:bg-slate-700 text-purple-200 border-purple-500/40"
                  : "bg-purple-600 hover:bg-purple-500 text-white border-purple-400 shadow-purple-600/30"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isTeacherView ? "Aperçu Étudiant" : "Activer Mode Éditeur"}</span>
            </button>

            {isTeacherView && (
              <>
                <button
                  type="button"
                  onClick={openAddConcours}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white border border-purple-400 flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+ Nouveau Concours</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Réinitialiser la base locale vers le catalogue officiel purgé ?")) {
                      void resetConcoursDBAsync(selectedFiliere).then((fresh) => setConcoursData(fresh));
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Restaurer le catalogue officiel purgé"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bandeau Aperçu Abonnés (visiteurs non abonnés uniquement) */}
      {!hasAccess && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-purple-50/70 to-indigo-50/70 dark:from-amber-950/30 dark:via-purple-950/35 dark:to-indigo-950/35 border border-amber-200/90 dark:border-amber-500/30 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-400/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <Lock className="w-4 h-4" />
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="font-bold text-slate-900 dark:text-white">Aperçu du catalogue Concours :</strong>{" "}
              sélectionnez votre filière pour découvrir nos banques. Pour déplier les concours, accéder aux corrections, vidéos et au classement par thèmes &amp; notions, inscrivez-vous et contactez notre support.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onRequireAccess?.(`Catalogue Concours ${activeFiliereInfo.shortLabel} & Classification`, "concours")
            }
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Débloquer l&apos;accès</span>
          </button>
        </div>
      )}

      {/* 2. Barre Unifiée de Filtrage : 5 Listes Déroulantes Organisées + Recherche */}
      <div>
        <div className="bg-white/95 dark:bg-[#0d1322] rounded-2xl border border-purple-200/70 dark:border-purple-500/25 p-3 sm:p-3.5 shadow-xs mb-4 space-y-2.5">
          {/* Ligne 1 : 5 Listes Déroulantes (Filière libre + 4 filtres de classification cadenassés pour non abonnés) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-center">
            {/* Liste déroulante 1 : Filière CPGE (toujours libre pour inspecter les banques de sa filière) */}
            <div className="concours-select-wrap">
              <label htmlFor="concours-filiere-select" className="sr-only">
                Filière CPGE
              </label>
              <select
                id="concours-filiere-select"
                name="filiere"
                value={selectedFiliere}
                data-active="true"
                onChange={(e) => handleSelectFiliere(e.target.value as FiliereConcours)}
                className="concours-select"
              >
                {FILIERES_CONCOURS.map((fil) => (
                  <option key={fil.id} value={fil.id}>
                    {`🎓 Filière : ${fil.shortLabel} (${filiereTotals[fil.id] || 0})`}
                  </option>
                ))}
              </select>
              <ChevronDown className="concours-select-chevron w-4 h-4" aria-hidden="true" />
            </div>

            {hasAccess ? (
              <>
                {/* Liste déroulante 2 : Banque de Concours */}
                <div className="concours-select-wrap">
                  <label htmlFor="concours-bank-select" className="sr-only">
                    Banque de concours
                  </label>
                  <select
                    id="concours-bank-select"
                    name="banque"
                    value={effectiveFilter}
                    data-active={effectiveFilter !== "all"}
                    onChange={(e) => {
                      setActiveFilter(e.target.value);
                      collapseCurrentFiliere();
                    }}
                    className="concours-select"
                  >
                    {filterOptions.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.id === "all"
                          ? `🏛️ Banque : Toutes (${f.count})`
                          : `${f.label} (${f.count})`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="concours-select-chevron w-4 h-4" aria-hidden="true" />
                </div>

                {/* Liste déroulante 3 : Matière */}
                <div className="concours-select-wrap">
                  <label htmlFor="concours-matiere-select" className="sr-only">
                    Matière
                  </label>
                  <select
                    id="concours-matiere-select"
                    name="matiere"
                    value={activeMatiere}
                    data-active={activeMatiere !== "all"}
                    onChange={(e) => {
                      setActiveMatiere(e.target.value as MatiereFilter);
                      collapseCurrentFiliere();
                    }}
                    className="concours-select"
                  >
                    <option value="all">📚 Matière : Tout ({stats.totalEpreuves})</option>
                    {stats.physiqueCount > 0 && (
                      <option value="physique">⚛️ Physique ({stats.physiqueCount})</option>
                    )}
                    {stats.chimieCount > 0 && (
                      <option value="chimie">🧪 Chimie ({stats.chimieCount})</option>
                    )}
                  </select>
                  <ChevronDown className="concours-select-chevron w-4 h-4" aria-hidden="true" />
                </div>

                {/* Liste déroulante 4 : Thème / Module CPGE */}
                <div className="concours-select-wrap">
                  <label htmlFor="concours-theme-select" className="sr-only">
                    Thème ou module du programme
                  </label>
                  <select
                    id="concours-theme-select"
                    name="theme"
                    value={activeTheme}
                    data-active={activeTheme !== "all"}
                    onChange={(e) => {
                      setActiveTheme(e.target.value);
                      setActiveSousTheme("all");
                      collapseCurrentFiliere();
                    }}
                    className="concours-select"
                  >
                    {THEMES_MODULES.map((thm) => {
                      const count = thm.id === "all" ? stats.totalEpreuves : themeCounts[thm.id] || 0;
                      if (thm.id !== "all" && count === 0) return null;
                      return (
                        <option key={thm.id} value={thm.id}>
                          {thm.id === "all"
                            ? "🧭 Thème : Tous les modules"
                            : `${thm.icon} ${thm.label} (${count})`}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="concours-select-chevron w-4 h-4" aria-hidden="true" />
                </div>

                {/* Liste déroulante 5 : Notion précise / Sous-thème */}
                <div className="concours-select-wrap">
                  <label htmlFor="concours-soustheme-select" className="sr-only">
                    Notion précise du programme
                  </label>
                  <select
                    id="concours-soustheme-select"
                    name="sousTheme"
                    value={effectiveSousTheme}
                    data-active={effectiveSousTheme !== "all"}
                    onChange={(e) => {
                      setActiveSousTheme(e.target.value);
                      if (e.target.value !== "all") {
                        const matchingIds = filiereBlocks
                          .filter((b) =>
                            b.sujets.some((s) => (s.sousThemes || []).includes(e.target.value))
                          )
                          .slice(0, 2)
                          .map((b) => b.id);
                        expandBlocksForFiliere(matchingIds);
                      } else {
                        collapseCurrentFiliere();
                      }
                    }}
                    className="concours-select"
                  >
                    <option value="all">
                      {`🎯 Notion : Toutes (${availableSousThemes.length})`}
                    </option>
                    {availableSousThemes.map((st) => (
                      <option key={st.id} value={st.id}>
                        {`${st.shortLabel} (${sousThemeCounts[st.id] || 0})`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="concours-select-chevron w-4 h-4" aria-hidden="true" />
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onRequireAccess?.(
                      `Filtrage par Banque de Concours (${activeFiliereInfo.shortLabel})`,
                      "classification"
                    )
                  }
                  className="concours-select flex items-center justify-between gap-2 text-left opacity-95 hover:border-amber-400 dark:hover:border-amber-500/60"
                  title="Réservé aux abonnés — cliquez pour débloquer le filtrage par banque"
                >
                  <span className="min-w-0 flex-1 truncate">{`🏛️ Banque : Toutes (${stats.concours})`}</span>
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRequireAccess?.(
                      `Filtrage par Matière Physique / Chimie (${activeFiliereInfo.shortLabel})`,
                      "classification"
                    )
                  }
                  className="concours-select flex items-center justify-between gap-2 text-left opacity-95 hover:border-amber-400 dark:hover:border-amber-500/60"
                  title="Réservé aux abonnés — cliquez pour débloquer le filtrage par matière"
                >
                  <span className="min-w-0 flex-1 truncate">{`📚 Matière : Tout (${stats.totalEpreuves})`}</span>
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRequireAccess?.(
                      `Classement par Thèmes & Modules (${activeFiliereInfo.shortLabel})`,
                      "classification"
                    )
                  }
                  className="concours-select flex items-center justify-between gap-2 text-left opacity-95 hover:border-amber-400 dark:hover:border-amber-500/60"
                  title="Réservé aux abonnés — cliquez pour débloquer le classement par thèmes"
                >
                  <span className="min-w-0 flex-1 truncate">{`🧭 Thème : ${THEMES_MODULES.filter((t) => t.id !== "all" && (themeCounts[t.id] || 0) > 0).length} modules`}</span>
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRequireAccess?.(
                      `Classement par Notions précises (${availableSousThemes.length} notions — ${activeFiliereInfo.shortLabel})`,
                      "classification"
                    )
                  }
                  className="concours-select flex items-center justify-between gap-2 text-left opacity-95 hover:border-amber-400 dark:hover:border-amber-500/60"
                  title="Réservé aux abonnés — cliquez pour débloquer le classement par notions"
                >
                  <span className="min-w-0 flex-1 truncate">{`🎯 Notions : ${availableSousThemes.length} notions`}</span>
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Aperçu inspectable des Thèmes & Notions (verrouillés au clic) pour les visiteurs non abonnés */}
          {!hasAccess && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Aperçu des thèmes &amp; notions classés (cliquez pour débloquer après inscription) :</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {THEMES_MODULES.filter((t) => t.id !== "all" && (themeCounts[t.id] || 0) > 0).map(
                  (thm) => (
                    <button
                      key={thm.id}
                      type="button"
                      onClick={() =>
                        onRequireAccess?.(
                          `Thème « ${thm.label} » (${themeCounts[thm.id] || 0} sujets en ${activeFiliereInfo.shortLabel})`,
                          "classification"
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-50 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700/80 hover:border-amber-400 dark:hover:border-amber-500/60 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer"
                    >
                      <span aria-hidden="true">{thm.icon}</span>
                      <span>{thm.label}</span>
                      <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    </button>
                  )
                )}
                {availableSousThemes.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onRequireAccess?.(
                        `${availableSousThemes.length} notions précises du programme (${activeFiliereInfo.shortLabel})`,
                        "classification"
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/90 dark:border-purple-500/35 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer"
                  >
                    <span>+ {availableSousThemes.length} notions ciblées</span>
                    <Lock className="w-2.5 h-2.5 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Ligne 2 : Champ Recherche (libre pour abonnés, verrouillé au clic pour non abonnés) */}
          {hasAccess ? (
            <div className="relative min-w-0">
              <label htmlFor="concours-search-input" className="sr-only">
                Rechercher une épreuve en {activeFiliereInfo.shortLabel}
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500 dark:text-purple-400" />
              <input
                id="concours-search-input"
                type="text"
                placeholder={`Rechercher une épreuve en ${activeFiliereInfo.shortLabel} (ex: 2025, plongée, induction, Carnot, Michelson, RMN...)`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  collapseCurrentFiliere();
                }}
                className="w-full h-[2.5rem] pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090d18] text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#0d1322] focus:border-purple-600 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-600/15 transition-all outline-hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    collapseCurrentFiliere();
                  }}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                onRequireAccess?.(
                  `Recherche intelligente d'épreuves (${activeFiliereInfo.shortLabel})`,
                  "classification"
                )
              }
              className="w-full h-[2.5rem] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090d18] hover:border-amber-400 dark:hover:border-amber-500/60 text-[13px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-purple-500/70 dark:text-purple-400/70 shrink-0" />
                <span className="truncate">
                  Rechercher une épreuve par notion, thème ou année en {activeFiliereInfo.shortLabel}...
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 text-[10.5px] font-bold shrink-0">
                <Lock className="w-3 h-3" />
                <span>Abonnés</span>
              </span>
            </button>
          )}

          {/* Bandeau discret des filtres actifs (visible UNIQUEMENT lorsqu'un filtre est appliqué) */}
          {hasActiveSearchOrFilter && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>
                    {filteredBlocks.reduce((acc, b) => acc + b.sujets.length, 0)} résultat
                    {filteredBlocks.reduce((acc, b) => acc + b.sujets.length, 0) > 1 ? "s" : ""}
                  </span>
                </span>

                {effectiveFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("all");
                      collapseCurrentFiliere();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30 font-semibold text-[11px] hover:bg-purple-100 dark:hover:bg-purple-900/60 cursor-pointer"
                  >
                    <span>{filterOptions.find((f) => f.id === effectiveFilter)?.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {activeMatiere !== "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMatiere("all");
                      collapseCurrentFiliere();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-500/30 font-semibold text-[11px] hover:bg-indigo-100 dark:hover:bg-indigo-900/60 cursor-pointer"
                  >
                    <span>{activeMatiere === "physique" ? "Physique" : "Chimie"}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {activeTheme !== "all" && themeMap[activeTheme] && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTheme("all");
                      collapseCurrentFiliere();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200/80 dark:border-purple-500/30 font-semibold text-[11px] hover:bg-purple-100 dark:hover:bg-purple-900/60 cursor-pointer"
                  >
                    <span>
                      {themeMap[activeTheme].icon} {themeMap[activeTheme].label}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {effectiveSousTheme !== "all" && SOUS_THEME_MAP[effectiveSousTheme] && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSousTheme("all");
                      collapseCurrentFiliere();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-500/30 font-semibold text-[11px] hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer"
                  >
                    <span>🎯 {SOUS_THEME_MAP[effectiveSousTheme].shortLabel}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {searchQuery.trim() !== "" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      collapseCurrentFiliere();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-[11px] hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <span>« {searchQuery.trim()} »</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {filteredBlocks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const allOpen = filteredBlocks.every((b) => isBlockOpen(b.id));
                      if (allOpen) collapseCurrentFiliere();
                      else expandBlocksForFiliere(filteredBlocks.map((b) => b.id));
                    }}
                    className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer"
                  >
                    {filteredBlocks.every((b) => isBlockOpen(b.id))
                      ? "Tout replier"
                      : "Tout déplier"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter("all");
                    setActiveMatiere("all");
                    setActiveTheme("all");
                    setActiveSousTheme("all");
                    setSearchQuery("");
                    collapseCurrentFiliere();
                  }}
                  className="text-[11px] font-bold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
                >
                  Tout réinitialiser
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4. Liste des Blocs Concours de la Filière Active */}
        <div id="ai-concours-results" className="scroll-mt-24 space-y-4">
          {aiHighlightedSousTheme && SOUS_THEME_MAP[aiHighlightedSousTheme] && (
            <div className="ps-ai-spotlight rounded-2xl bg-gradient-to-r from-[#162A4A] via-[#3B1F7A] to-[#5B21B6] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-semibold">
                Annales sélectionnées par le Tuteur IA :{" "}
                <span className="text-[#E3C789] font-bold">
                  {SOUS_THEME_MAP[aiHighlightedSousTheme].label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAiHighlightedSousTheme(null)}
                className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold cursor-pointer transition-colors"
              >
                OK
              </button>
            </div>
          )}
          {isLoadingConcours && concoursData.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#0d1322] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 space-y-3">
              <div className="w-8 h-8 mx-auto rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Chargement des annales {activeFiliereInfo.shortLabel}…
              </p>
            </div>
          ) : filteredBlocks.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#0d1322] rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 space-y-3">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Aucune épreuve de concours ({activeFiliereInfo.shortLabel}) ne correspond à ces critères.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("all");
                  setActiveMatiere("all");
                  setActiveTheme("all");
                  setActiveSousTheme("all");
                  setSearchQuery("");
                  collapseCurrentFiliere();
                }}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white shadow-xs cursor-pointer"
              >
                Réinitialiser tous les filtres
              </button>
            </div>
          ) : (
            filteredBlocks.map((block) => {
              const isOpen = isBlockOpen(block.id);

              const yearsMap: Record<string, EpreuveItem[]> = {};
              let blockVideoCount = 0;
              block.sujets.forEach((s) => {
                const anneeKey = String(s.annee);
                if (!yearsMap[anneeKey]) yearsMap[anneeKey] = [];
                yearsMap[anneeKey].push(s);
                if (s.videos && s.videos.length > 0) blockVideoCount += s.videos.length;
                else if (s.video) blockVideoCount += 1;
              });
              const sortedYears = sortSessionKeys(Object.keys(yearsMap));

              return (
                <div
                  key={block.id}
                  className="bg-white dark:bg-[#0d1322] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-all duration-200 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-500/50"
                >
                  {/* Header de bloc */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleBlock(block)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleBlock(block);
                      }
                    }}
                    className="flex items-center gap-3 sm:gap-4 p-3.5 sm:p-5 cursor-pointer select-none hover:bg-purple-50/40 dark:hover:bg-purple-950/20 transition-colors"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-500/30 flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-2xs">
                      {block.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                          {block.titre}
                        </h3>
                        <span className="shrink-0 px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-200/80 dark:border-purple-500/30">
                          {selectedFiliere}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                        <span className="truncate">{block.meta}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                      {blockVideoCount > 0 && (
                        <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/30 whitespace-nowrap">
                          <Play className="w-3 h-3 fill-current" />
                          <span>
                            {blockVideoCount} {blockVideoCount > 1 ? "vidéos" : "vidéo"}
                          </span>
                        </span>
                      )}

                      <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-500/30 whitespace-nowrap">
                        <span>{block.sujets.length}</span>
                        <span className="hidden sm:inline ml-1">
                          {block.sujets.length > 1 ? "Épreuves" : "Épreuve"}
                        </span>
                      </span>

                      {isTeacherView && (
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => openAddEpreuve(block.id)}
                            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 text-xs font-bold rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors shadow-2xs cursor-pointer"
                            title="Ajouter une nouvelle épreuve à ce concours"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">+ Épreuve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditConcours(block)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors cursor-pointer"
                            title="Modifier les informations du concours"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteConcours(block.id, block.titre)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Supprimer ce concours"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {hasAccess ? (
                        <ChevronDown
                          className={`w-5 h-5 text-purple-600 dark:text-purple-400 transition-transform duration-200 shrink-0 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/90 dark:border-amber-500/35 shrink-0">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span className="hidden sm:inline">Verrouillé</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contenu Dépliable par Session / Année (rendu progressif ultra-fluide pour les grandes banques) */}
                  {isOpen && (() => {
                    const showAllYears =
                      hasActiveSearchOrFilter ||
                      Boolean(expandedAllYearsBlocks[`${selectedFiliere}:${block.id}`]) ||
                      sortedYears.length <= 8;
                    const visibleYears = showAllYears ? sortedYears : sortedYears.slice(0, 8);
                    const hiddenYearsCount = sortedYears.length - visibleYears.length;

                    return (
                    <div className="border-t border-slate-100 dark:border-slate-800/80 divide-y divide-slate-100 dark:divide-slate-800/80 bg-slate-50/40 dark:bg-[#070b14]/40">
                      {visibleYears.map((annee) => (
                        <div key={annee} className="p-3 sm:p-5 space-y-2.5 sm:space-y-3">
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <span className="text-xs font-bold text-purple-800 dark:text-purple-300 bg-purple-100 dark:bg-purple-950/70 border border-purple-200/80 dark:border-purple-500/30 px-2.5 py-0.5 rounded-md min-w-[52px] text-center">
                              {annee}
                            </span>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              {/^\d{4}$/.test(annee) ? `Session ${annee}` : annee} · Filière{" "}
                              {activeFiliereInfo.shortLabel}
                            </span>
                          </div>

                          <div className="space-y-2.5">
                            {yearsMap[annee].map((epreuve, idx) => {
                              const isChimie = (epreuve.matiere || "").toLowerCase() === "chimie";
                              const isOral =
                                (epreuve.matiere || "").toLowerCase().includes("oral") ||
                                (epreuve.matiere || "").toLowerCase().includes("méthod");

                              const hasEnonce = Boolean(epreuve.enonce && epreuve.enonce.trim() !== "");
                              const corrigesList =
                                epreuve.corriges && epreuve.corriges.length > 0
                                  ? epreuve.corriges
                                  : epreuve.correction && epreuve.correction.trim() !== ""
                                  ? [{ id: "legacy-c", titre: "Corrigé", url: epreuve.correction }]
                                  : [];
                              const videosList =
                                epreuve.videos && epreuve.videos.length > 0
                                  ? epreuve.videos
                                  : epreuve.video
                                  ? [{ id: "legacy-v", title: epreuve.label, url: epreuve.video }]
                                  : [];

                              const displayTitle =
                                epreuve.titreSujet && epreuve.titreSujet.trim() !== ""
                                  ? epreuve.titreSujet.trim()
                                  : epreuve.label;
                              const showLabelMeta = Boolean(
                                epreuve.titreSujet &&
                                  epreuve.titreSujet.trim() !== "" &&
                                  epreuve.titreSujet.trim().toLowerCase() !==
                                    epreuve.label.trim().toLowerCase()
                              );
                              const isPendingSlot =
                                !hasEnonce &&
                                corrigesList.length === 0 &&
                                Boolean(epreuve.statusNote);
                              const hasCorrespondances = Boolean(
                                (epreuve.sousThemes && epreuve.sousThemes.length > 0) ||
                                  (epreuve.themes && epreuve.themes.length > 0)
                              );
                              const partiesSummary =
                                !epreuve.description && epreuve.parties && epreuve.parties.length > 0
                                  ? epreuve.parties.slice(0, 3).join(" · ")
                                  : "";

                              const pdfDocs: PdfDocOption[] = [
                                ...(hasEnonce ? [{ label: "Énoncé", url: epreuve.enonce }] : []),
                                ...corrigesList.map((c, cIdx) => ({
                                  label: c.titre || `Corrigé P.${cIdx + 1}`,
                                  url: c.url,
                                })),
                              ];

                              const pdfCount = (hasEnonce ? 1 : 0) + corrigesList.length;
                              const videoCount = videosList.length;
                              const totalActions =
                                pdfCount + videoCount + (hasCorrespondances ? 1 : 0);
                              const hasVideoPlaylist = videoCount >= 2 && pdfCount > 0;
                              const isCompactActions =
                                totalActions <= 3 && !hasVideoPlaylist && !isTeacherView;
                              const hasBodyContent = Boolean(
                                epreuve.description ||
                                  partiesSummary ||
                                  isPendingSlot ||
                                  (epreuve.themes && epreuve.themes.length > 0) ||
                                  (epreuve.sousThemes && epreuve.sousThemes.length > 0)
                              );

                              const renderPdfButtons = () => (
                                <>
                                  {hasEnonce && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenPdf(
                                          epreuve.enonce,
                                          `${block.titre.split("—")[0].trim()} ${annee} (${selectedFiliere}) — ${displayTitle}`,
                                          pdfDocs.length > 1 ? pdfDocs : undefined,
                                          0
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                      <FileText className="w-3.5 h-3.5 shrink-0" />
                                      <span>Énoncé</span>
                                    </button>
                                  )}

                                  {corrigesList.map((corr, cIdx) => (
                                    <button
                                      key={corr.id || cIdx}
                                      type="button"
                                      onClick={() =>
                                        onOpenPdf(
                                          corr.url,
                                          `${block.titre.split("—")[0].trim()} ${annee} (${selectedFiliere}) — ${displayTitle}`,
                                          pdfDocs.length > 1 ? pdfDocs : undefined,
                                          (hasEnonce ? 1 : 0) + cIdx
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer whitespace-nowrap max-w-full"
                                      title={corr.titre}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                      <span className="truncate max-w-[140px]">
                                        {corr.titre || `Corrigé P.${cIdx + 1}`}
                                      </span>
                                    </button>
                                  ))}
                                </>
                              );

                              const renderTrainingButton = () =>
                                hasCorrespondances ? (
                                  <button
                                    type="button"
                                    onClick={() => setTrainingTarget({ block, epreuve })}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] text-xs font-bold rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200/90 dark:border-amber-500/35 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer whitespace-nowrap"
                                    title="Voir les concours correspondants et exercices 24 Jours sur les mêmes notions"
                                  >
                                    <Compass className="w-3.5 h-3.5 shrink-0" />
                                    <span>Sujets liés</span>
                                  </button>
                                ) : null;

                              const renderVideoButtons = () =>
                                videosList.map((vid, vIdx) => (
                                  <button
                                    key={vid.id || vIdx}
                                    type="button"
                                    onClick={() =>
                                      onOpenVideo(
                                        vid.url,
                                        `${block.titre} ${annee} (${selectedFiliere}) — ${vid.title}`
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] text-xs font-semibold rounded-lg bg-purple-100/90 hover:bg-purple-200 dark:bg-purple-950/70 dark:hover:bg-purple-900/80 text-purple-800 dark:text-purple-200 border border-purple-300/90 dark:border-purple-500/40 transition-colors cursor-pointer whitespace-nowrap max-w-full"
                                    title={vid.title}
                                  >
                                    <Play className="w-3.5 h-3.5 fill-purple-700 dark:fill-purple-300 text-purple-700 dark:text-purple-300 shrink-0" />
                                    <span className="truncate max-w-[180px]">
                                      {videosList.length > 1
                                        ? `Vidéo ${vIdx + 1}/${videosList.length}`
                                        : "Corrigé Vidéo"}
                                      {vid.duration ? ` · ${vid.duration}` : ""}
                                    </span>
                                  </button>
                                ));

                              return (
                                <article
                                  key={epreuve.id || idx}
                                  data-compact-actions={isCompactActions ? "true" : "false"}
                                  className="epreuve-card p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#0d1322] border border-slate-200/90 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/40 transition-colors shadow-2xs"
                                >
                                  {/* Région 1 : En-tête de l'épreuve (titre cliquable -> modal d'entraînement intelligent) */}
                                  <header className="flex items-start justify-between gap-2">
                                    <div className="flex items-center flex-wrap gap-2 min-w-0">
                                      <span
                                        className={`w-2 h-2 rounded-full shrink-0 ${
                                          isChimie
                                            ? "bg-teal-500"
                                            : isOral
                                            ? "bg-indigo-500"
                                            : "bg-purple-500"
                                        }`}
                                      />
                                      <h4 className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug break-words">
                                        <button
                                          type="button"
                                          onClick={() => setTrainingTarget({ block, epreuve })}
                                          className="text-left hover:text-purple-700 dark:hover:text-purple-300 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 rounded-sm"
                                          title="Cliquer pour explorer le sujet, les concours correspondants et les exercices ciblés"
                                        >
                                          {displayTitle}
                                        </button>
                                      </h4>
                                      {showLabelMeta && (
                                        <span className="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-500/30">
                                          {epreuve.label}
                                        </span>
                                      )}
                                      <span
                                        className={`shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                          isChimie
                                            ? "bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-500/30"
                                            : isOral
                                            ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/30"
                                            : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                        }`}
                                      >
                                        {epreuve.filiere || selectedFiliere}
                                      </span>
                                      {epreuve.isPrepaSciencesCorrige && (
                                        <span className="inline-flex items-center gap-1 shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border border-emerald-300/80 dark:border-emerald-500/40">
                                          <Award className="w-3 h-3 shrink-0" />
                                          <span>Corrigé PrépaSciences</span>
                                        </span>
                                      )}
                                    </div>

                                    {isTeacherView && (
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => openEditEpreuve(block.id, epreuve)}
                                          className="p-1.5 rounded-lg text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-950/50 transition-colors cursor-pointer"
                                          title="Modifier cette épreuve"
                                        >
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (
                                              confirm(
                                                `Confirmez-vous la suppression de l'épreuve « ${epreuve.label} » ?`
                                              )
                                            ) {
                                              handleDeleteEpreuve(block.id, epreuve.id || idx);
                                            }
                                          }}
                                          className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                                          title="Supprimer cette épreuve"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </header>

                                  {/* Région 2 : Description / Parties, Statut réservé & Thèmes / Notions */}
                                  {hasBodyContent && (
                                    <div className="epreuve-body space-y-2 pl-0 sm:pl-4">
                                      {isPendingSlot && epreuve.statusNote && (
                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200/90 dark:border-amber-500/30">
                                          <Clock className="w-3.5 h-3.5 shrink-0" />
                                          <span>{epreuve.statusNote}</span>
                                        </div>
                                      )}

                                      {(epreuve.description || partiesSummary) && (
                                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                          {epreuve.description || partiesSummary}
                                        </p>
                                      )}

                                      {((epreuve.themes && epreuve.themes.length > 0) ||
                                        (epreuve.sousThemes && epreuve.sousThemes.length > 0)) && (
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {(epreuve.themes || []).map((thId) => {
                                            const thInfo = themeMap[thId];
                                            if (!thInfo) return null;
                                            return (
                                              <button
                                                key={thId}
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setActiveTheme(thId);
                                                  setActiveSousTheme("all");
                                                  collapseCurrentFiliere();
                                                }}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:bg-purple-50 hover:text-purple-800 hover:border-purple-300 dark:hover:bg-purple-950/60 dark:hover:text-purple-200 transition-colors cursor-pointer whitespace-nowrap"
                                                title={`Filtrer par le module ${thInfo.label}`}
                                              >
                                                <span aria-hidden="true">{thInfo.icon}</span>
                                                <span>{thInfo.label}</span>
                                              </button>
                                            );
                                          })}
                                          {(epreuve.sousThemes || []).slice(0, 3).map((stId) => {
                                            const stInfo = SOUS_THEME_MAP[stId];
                                            if (!stInfo) return null;
                                            return (
                                              <button
                                                key={stId}
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setActiveTheme("all");
                                                  setActiveSousTheme(stId);
                                                  const matchingIds = filiereBlocks
                                                    .filter((b) =>
                                                      b.sujets.some((s) =>
                                                        (s.sousThemes || []).includes(stId)
                                                      )
                                                    )
                                                    .slice(0, 2)
                                                    .map((b) => b.id);
                                                  expandBlocksForFiliere(matchingIds);
                                                }}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/25 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer whitespace-nowrap"
                                                title={`Tous les concours sur : ${stInfo.label}`}
                                              >
                                                <span># {stInfo.shortLabel}</span>
                                              </button>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Région 3 : Pied de carte — Documents PDF, Entraînement Intelligent & Vidéos */}
                                  {totalActions > 0 && (
                                    <footer>
                                      {hasVideoPlaylist ? (
                                        <>
                                          <div className="flex flex-wrap items-center gap-2">
                                            {renderPdfButtons()}
                                            {renderTrainingButton()}
                                          </div>
                                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700/80 dark:text-purple-300/80 mr-0.5">
                                              Vidéos :
                                            </span>
                                            {renderVideoButtons()}
                                          </div>
                                        </>
                                      ) : (
                                        <div
                                          className={`flex flex-wrap items-center gap-2 ${
                                            isCompactActions ? "sm:justify-end" : ""
                                          }`}
                                        >
                                          {renderPdfButtons()}
                                          {renderTrainingButton()}
                                          {renderVideoButtons()}
                                        </div>
                                      )}
                                    </footer>
                                  )}
                                </article>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {hiddenYearsCount > 0 && (
                        <div className="p-4 text-center bg-white/60 dark:bg-[#0d1322]/60">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAllYearsBlocks((prev) => ({
                                ...prev,
                                [`${selectedFiliere}:${block.id}`]: true,
                              }))
                            }
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-500/35 transition-colors cursor-pointer shadow-2xs"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>
                              Afficher les {hiddenYearsCount} sessions précédentes ({sortedYears[sortedYears.length - 1]}–{sortedYears[8]})
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                    );
                  })()}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── MODAL CONCOURS : CRÉER / MODIFIER UN CONCOURS ── */}
      {(activeModal === "create_concours" || activeModal === "edit_concours") && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-purple-300 dark:border-purple-500/40 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>
                    {activeModal === "create_concours"
                      ? "Ajouter une Banque de Concours"
                      : "Modifier la Banque de Concours"}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Organisez les épreuves et sujets de concours CPGE
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  setEditingConcoursId(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConcours} className="space-y-3.5">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Icône / Emoji
                  </label>
                  <input
                    type="text"
                    required
                    value={concoursFormIcon}
                    onChange={(e) => setConcoursFormIcon(e.target.value)}
                    className="w-full px-3 py-2 text-center text-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                    placeholder="🏆"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nom du Concours *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: e3a-Polytech ou Banque PT"
                    value={concoursFormTitre}
                    onChange={(e) => setConcoursFormTitre(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Sous-titre
                </label>
                <input
                  type="text"
                  placeholder="ex: France · Épreuves officielles & Corrigés détaillés"
                  value={concoursFormMeta}
                  onChange={(e) => setConcoursFormMeta(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingConcoursId(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors cursor-pointer"
                >
                  {activeModal === "create_concours"
                    ? "Créer le concours"
                    : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL ÉPREUVE : CRÉER / MODIFIER UNE ÉPREUVE & MULTI-CORRIGÉS ── */}
      {(activeModal === "create_epreuve" || activeModal === "edit_epreuve") && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-purple-300 dark:border-purple-500/40 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>
                    {activeModal === "create_epreuve"
                      ? "Ajouter une Épreuve"
                      : "Modifier l'Épreuve & Corrigés"}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans :{" "}
                  {concoursData.find((b) => b.id === targetConcoursId)?.titre || "Concours"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  setEditingEpreuveId(null);
                  setTargetConcoursId(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEpreuve} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Année *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: 2024"
                    value={epreuveFormAnnee}
                    onChange={(e) => setEpreuveFormAnnee(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Filière *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="MP, PSI, PC, TSI, PT"
                    value={epreuveFormFiliere}
                    onChange={(e) => setEpreuveFormFiliere(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Matière
                  </label>
                  <select
                    value={epreuveFormMatiere}
                    onChange={(e) => setEpreuveFormMatiere(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                  >
                    <option value="Physique">Physique</option>
                    <option value="Chimie">Chimie</option>
                    <option value="Physique-Chimie">Physique-Chimie</option>
                    <option value="Oral & TP">Oral & TP</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre / Libellé de l&apos;épreuve *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Physique · Physique-Chimie 1"
                  value={epreuveFormLabel}
                  onChange={(e) => setEpreuveFormLabel(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien PDF Énoncé (Google Drive)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/.../preview"
                  value={epreuveFormEnonce}
                  onChange={(e) => setEpreuveFormEnonce(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-mono"
                />
              </div>

              {/* Parties de Corrigés */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Parties de Corrigés (PDF Google Drive)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEpreuveFormCorriges((prev) => [
                        ...prev,
                        {
                          id: nextCorrigePartId(),
                          titre:
                            prev.length === 0
                              ? "Corrigé Détaillé Officiel"
                              : `Corrigé Partie ${prev.length + 1}`,
                          url: "",
                        },
                      ]);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>+ Ajouter une partie</span>
                  </button>
                </div>

                {epreuveFormCorriges.length === 0 ? (
                  <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center bg-slate-50/50 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">
                      Aucun fichier de corrigé rattaché.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEpreuveFormCorriges([
                          {
                            id: nextCorrigePartId(),
                            titre: "Corrigé Détaillé Officiel",
                            url: "",
                          },
                        ]);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Ajouter un corrigé PDF</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {epreuveFormCorriges.map((corr, cIdx) => (
                      <div
                        key={corr.id || cIdx}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Nom du corrigé"
                            value={corr.titre}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEpreuveFormCorriges((prev) => {
                                const next = [...prev];
                                next[cIdx] = { ...next[cIdx], titre: val };
                                return next;
                              });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEpreuveFormCorriges((prev) =>
                                prev.filter((_, idx) => idx !== cIdx)
                              );
                            }}
                            className="p-1 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Supprimer cette partie"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/file/d/.../preview"
                          value={corr.url}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEpreuveFormCorriges((prev) => {
                              const next = [...prev];
                              next[cIdx] = { ...next[cIdx], url: val };
                              return next;
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Vidéo Résolution (YouTube)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={epreuveFormVideo}
                  onChange={(e) => setEpreuveFormVideo(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingEpreuveId(null);
                    setTargetConcoursId(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors cursor-pointer"
                >
                  {activeModal === "create_epreuve"
                    ? "Ajouter l'épreuve"
                    : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ── MODAL D'ENTRAÎNEMENT INTELLIGENT : CONCOURS CORRESPONDANTS & EXERCICES CIBLÉS ── */}
      {hasAccess && trainingTarget && (
        <SubjectTrainingModal
          isOpen={true}
          block={trainingTarget.block}
          epreuve={trainingTarget.epreuve}
          allBlocks={concoursData}
          selectedFiliere={selectedFiliere}
          onClose={() => setTrainingTarget(null)}
          onOpenPdf={onOpenPdf}
          onOpenVideo={onOpenVideo}
          onSelectSubject={(blk, ep) => setTrainingTarget({ block: blk, epreuve: ep })}
          onFilterByTheme={(thId) => {
            setActiveFilter("all");
            setActiveMatiere("all");
            setActiveTheme(thId);
            setActiveSousTheme("all");
            setSearchQuery("");
            const matchingIds = filiereBlocks
              .filter((b) => b.sujets.some((s) => (s.themes || []).includes(thId)))
              .slice(0, 2)
              .map((b) => b.id);
            expandBlocksForFiliere(matchingIds);
          }}
          onFilterBySousTheme={(stId) => {
            setActiveFilter("all");
            setActiveMatiere("all");
            setActiveTheme("all");
            setActiveSousTheme(stId);
            setSearchQuery("");
            const matchingIds = filiereBlocks
              .filter((b) => b.sujets.some((s) => (s.sousThemes || []).includes(stId)))
              .slice(0, 2)
              .map((b) => b.id);
            expandBlocksForFiliere(matchingIds);
          }}
        />
      )}
    </div>
  );
}
