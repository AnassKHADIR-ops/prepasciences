"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  PlusCircle,
  Trash2,
  Edit2,
  PlayCircle,
  ArrowRightLeft,
  Copy,
  FileText,
} from "lucide-react";
import {
  ChapitreItem,
  CourseExercise,
  ModuleCoursBlock,
  SessionSupportItem,
} from "@/types/courses";
import { useCourses } from "@/context/CoursesContext";
import { DEFAULT_TRACK, activeTracks, type TrackId } from "@/lib/tracks";
import { getLoadedStaticModules } from "@/data/tracks/loader";
import {
  addSessionToChapter,
  addExerciseToChapter,
  addFicheToChapter,
  addModule,
  addChapterToModule,
  ensureModuleExistsInTrack,
  loadTrackModulesForEditor,
  copyOrMoveSessionAcrossTracks,
  copyOrMoveFicheAcrossTracks,
  copyOrMoveExerciseAcrossTracks,
} from "@/lib/coursesStore";
import { TrackSelectorCheckboxes } from "./TrackSelectorCheckboxes";

export interface TeacherTransferVideoItem {
  id: string;
  titre: string;
  sous?: string;
  video: string;
  support?: string;
  supports?: SessionSupportItem[];
  thumbnail?: string;
  isCustom?: boolean;
  badge?: string;
  resourceKind?: "video" | "pdf" | "fiche" | "exercise";
  exercise?: CourseExercise;
}

export type TeacherModalIntent =
  | {
      kind: "session";
      moduleId: string;
      chapterId: string;
      chapterTitle: string;
      isConcours?: boolean;
    }
  | {
      kind: "edit_session";
      moduleId: string;
      chapterId: string;
      chapterTitle: string;
      videoId: string;
      titre: string;
      sous: string;
      video: string;
      support: string;
      supports: SessionSupportItem[];
      isConcours?: boolean;
    }
  | {
      kind: "exercise";
      moduleId: string;
      chapterId: string;
      chapterTitle: string;
    }
  | {
      kind: "fiche";
      moduleId: string;
      chapterId: string;
      chapterTitle: string;
    }
  | {
      kind: "edit_fiche";
      moduleId: string;
      chapterId: string;
      chapterTitle: string;
      ficheId: string;
      titre: string;
      sous: string;
      url: string;
    }
  | {
      kind: "chapter";
      defaultModuleId: string;
    }
  | {
      kind: "create_module";
      niveau: "sup" | "spe";
    }
  | {
      kind: "edit_module";
      id: string;
      titre: string;
      icon: string;
      description: string;
    }
  | {
      kind: "transfer";
      video: TeacherTransferVideoItem;
      sourceChapter: ChapitreItem & { moduleId?: string; moduleTitre?: string };
      isConcours: boolean;
    };

export interface CoursesTeacherModalsProps {
  intent: TeacherModalIntent;
  activeCoursesData: ModuleCoursBlock[];
  activeModule: string;
  selectedNiveau: "sup" | "spe" | null;
  onClose: () => void;
  onToast: (message: string) => void;
  onChapterOpen: (chapterId: string) => void;
  onSelectModule: (moduleId: string) => void;
}

/**
 * Modales d'édition réservées au mode Enseignant/Admin de CoursesWidget.
 * Chargées dynamiquement via next/dynamic afin que les étudiants ne téléchargent
 * jamais ces ~60 Ko de formulaires d'administration.
 */
export function CoursesTeacherModals({
  intent,
  activeCoursesData,
  activeModule,
  selectedNiveau,
  onClose,
  onToast,
  onChapterOpen,
  onSelectModule,
}: CoursesTeacherModalsProps) {
  const {
    trackId,
    courses,
    createSession,
    updateSession,
    createExercise,
    createFiche,
    updateFiche,
    createModule,
    editModule,
    removeModule,
    createChapter,
    refreshCourses,
  } = useCourses();

  const activeTrackId = trackId || DEFAULT_TRACK;
  const activeModal = intent.kind === "transfer" ? null : intent.kind;
  const [selectedTargetTracks, setSelectedTargetTracks] = useState<TrackId[]>([activeTrackId]);
  const [isSavingMulti, setIsSavingMulti] = useState(false);

  const targetChapter =
    intent.kind === "session" || intent.kind === "exercise" || intent.kind === "fiche"
      ? {
          moduleId: intent.moduleId,
          chapterId: intent.chapterId,
          chapterTitle: intent.chapterTitle,
        }
      : null;

  // Formulaire Créer / Modifier Module
  const [newModTitle, setNewModTitle] = useState("");
  const [newModIcon, setNewModIcon] = useState("⚡");
  const [newModDesc, setNewModDesc] = useState("");
  const [editingModData, setEditingModData] = useState<{
    id: string;
    titre: string;
    icon: string;
    description: string;
  } | null>(() =>
    intent.kind === "edit_module"
      ? {
          id: intent.id,
          titre: intent.titre,
          icon: intent.icon,
          description: intent.description,
        }
      : null
  );

  // Formulaire Séance
  const [newSessTitle, setNewSessTitle] = useState("");
  const [newSessSous, setNewSessSous] = useState(() =>
    intent.kind === "session" && intent.isConcours
      ? "Extrait de Concours CPGE"
      : "Séance théorique & Replay interactif"
  );
  const [newSessVideo, setNewSessVideo] = useState("");
  const [newSessSupport, setNewSessSupport] = useState("");
  const [newSessSupports, setNewSessSupports] = useState<SessionSupportItem[]>([]);

  // Formulaire Édition Séance
  const [editingSession, setEditingSession] = useState<{
    moduleId: string;
    chapterId: string;
    chapterTitle: string;
    videoId: string;
    titre: string;
    sous: string;
    video: string;
    support: string;
    supports: SessionSupportItem[];
    isConcours?: boolean;
  } | null>(() =>
    intent.kind === "edit_session"
      ? {
          moduleId: intent.moduleId,
          chapterId: intent.chapterId,
          chapterTitle: intent.chapterTitle,
          videoId: intent.videoId,
          titre: intent.titre,
          sous: intent.sous,
          video: intent.video,
          support: intent.support,
          supports: intent.supports,
          isConcours: intent.isConcours,
        }
      : null
  );

  // Formulaire Édition Fiche
  const [editingFiche, setEditingFiche] = useState<{
    moduleId: string;
    chapterId: string;
    chapterTitle: string;
    ficheId: string;
    titre: string;
    sous: string;
    url: string;
  } | null>(() =>
    intent.kind === "edit_fiche"
      ? {
          moduleId: intent.moduleId,
          chapterId: intent.chapterId,
          chapterTitle: intent.chapterTitle,
          ficheId: intent.ficheId,
          titre: intent.titre,
          sous: intent.sous,
          url: intent.url,
        }
      : null
  );

  // Formulaire TD
  const [newTdTitle, setNewTdTitle] = useState("");
  const [newTdSous, setNewTdSous] = useState("Exercices d'application concours");
  const [newTdEnonce, setNewTdEnonce] = useState("");
  const [newTdVideo, setNewTdVideo] = useState("");
  const [newTdCorriges, setNewTdCorriges] = useState<Array<{ titre: string; url: string }>>([
    { titre: "Corrigé officiel rédigé", url: "" },
  ]);

  // Formulaire Fiche
  const [newFicheTitle, setNewFicheTitle] = useState("");
  const [newFicheSous, setNewFicheSous] = useState("L'essentiel du chapitre & Formulaire");
  const [newFicheUrl, setNewFicheUrl] = useState("");

  // Formulaire Chapitre
  const [newChTitle, setNewChTitle] = useState("");
  const [newChDesc, setNewChDesc] = useState("");
  const [newChBadge, setNewChBadge] = useState("Spé MP / PSI / TSI");
  const [newChModuleId, setNewChModuleId] = useState(() =>
    intent.kind === "chapter"
      ? intent.defaultModuleId
      : activeCoursesData[0]?.id || "em"
  );

  // Formulaire Transfert Vidéo
  const transferModalData =
    intent.kind === "transfer"
      ? {
          video: intent.video,
          sourceChapter: intent.sourceChapter,
          isConcours: intent.isConcours,
        }
      : null;

  const initialTransferState = (() => {
    if (intent.kind !== "transfer") {
      return { modId: "", chapId: "", section: "cours" as const };
    }
    const allMods = courses && courses.length > 0 ? courses : getLoadedStaticModules(activeTrackId);
    const srcModId = intent.sourceChapter.moduleId || allMods[0]?.id || "";
    const targetMod = allMods.find((m) => m.id === srcModId) || allMods[0];
    const otherChap =
      targetMod?.chapitres.find((c) => c.id !== intent.sourceChapter.id) ||
      targetMod?.chapitres[0];
    return {
      modId: srcModId,
      chapId: otherChap?.id || "",
      section: (intent.isConcours ? "concours" : "cours") as "cours" | "concours",
    };
  })();

  const [transferTargetTrackId, setTransferTargetTrackId] = useState<TrackId>(activeTrackId);
  const [transferMode, setTransferMode] = useState<"copy" | "move">("copy");
  const [transferTargetMods, setTransferTargetMods] = useState<ModuleCoursBlock[]>(() =>
    courses && courses.length > 0 ? courses : getLoadedStaticModules(activeTrackId)
  );
  const [isLoadingTargetTrack, setIsLoadingTargetTrack] = useState(false);
  const [transferTargetModuleId, setTransferTargetModuleId] = useState<string>(
    initialTransferState.modId
  );
  const [transferTargetChapterId, setTransferTargetChapterId] = useState<string>(
    initialTransferState.chapId
  );
  const [transferTargetSection, setTransferTargetSection] = useState<"cours" | "concours">(
    initialTransferState.section
  );
  const [transferPosition, setTransferPosition] = useState<"start" | "end">("end");

  const transferResourceKind = transferModalData?.video.resourceKind || "video";

  // Charger dynamiquement les modules & chapitres de la filière de destination
  useEffect(() => {
    if (!transferModalData) return;
    let cancelled = false;
    const startTimer = setTimeout(() => {
      if (!cancelled) setIsLoadingTargetTrack(true);
    }, 0);
    loadTrackModulesForEditor(transferTargetTrackId)
      .then((mods) => {
        if (cancelled) return;
        setTransferTargetMods(mods);
        const preferredModId =
          mods.find((m) => m.id === transferModalData.sourceChapter.moduleId)?.id ||
          mods[0]?.id ||
          "";
        setTransferTargetModuleId(preferredModId);
        const chosenMod = mods.find((m) => m.id === preferredModId);
        const sameChap = chosenMod?.chapitres.find(
          (c) => c.id === transferModalData.sourceChapter.id
        );
        const fallbackChap =
          transferTargetTrackId === activeTrackId
            ? chosenMod?.chapitres.find((c) => c.id !== transferModalData.sourceChapter.id) ||
              chosenMod?.chapitres[0]
            : sameChap || chosenMod?.chapitres[0];
        setTransferTargetChapterId(fallbackChap?.id || "");
      })
      .finally(() => {
        clearTimeout(startTimer);
        if (!cancelled) setIsLoadingTargetTrack(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(startTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transferTargetTrackId, Boolean(transferModalData)]);

  const handleTransferModuleChange = (modId: string) => {
    setTransferTargetModuleId(modId);
    const mod = transferTargetMods.find((m) => m.id === modId);
    if (mod && mod.chapitres.length > 0) {
      const otherChap =
        transferTargetTrackId === activeTrackId
          ? mod.chapitres.find((c) => c.id !== transferModalData?.sourceChapter.id) ||
            mod.chapitres[0]
          : mod.chapitres.find((c) => c.id === transferModalData?.sourceChapter.id) ||
            mod.chapitres[0];
      setTransferTargetChapterId(otherChap.id);
    } else {
      setTransferTargetChapterId("");
    }
  };

  const handleConfirmTransfer = () => {
    if (!transferModalData || !transferTargetChapterId) return;
    const { video, sourceChapter, isConcours } = transferModalData;
    const srcModId = sourceChapter.moduleId || activeModule;
    let success = false;

    if (transferResourceKind === "fiche") {
      success = copyOrMoveFicheAcrossTracks({
        sourceTrackId: activeTrackId,
        sourceModuleId: srcModId,
        sourceChapterId: sourceChapter.id,
        targetTrackId: transferTargetTrackId,
        targetModuleId: transferTargetModuleId,
        targetChapterId: transferTargetChapterId,
        mode: transferMode,
        fiche: {
          id: video.id,
          titre: video.titre,
          sous: video.sous,
          url: video.support || video.video,
        },
      });
    } else if (transferResourceKind === "exercise" && video.exercise) {
      success = copyOrMoveExerciseAcrossTracks({
        sourceTrackId: activeTrackId,
        sourceModuleId: srcModId,
        sourceChapterId: sourceChapter.id,
        targetTrackId: transferTargetTrackId,
        targetModuleId: transferTargetModuleId,
        targetChapterId: transferTargetChapterId,
        mode: transferMode,
        exercise: video.exercise,
      });
    } else {
      success = copyOrMoveSessionAcrossTracks({
        sourceTrackId: activeTrackId,
        sourceModuleId: srcModId,
        sourceChapterId: sourceChapter.id,
        targetTrackId: transferTargetTrackId,
        targetModuleId: transferTargetModuleId,
        targetChapterId: transferTargetChapterId,
        mode: transferMode,
        videoData: {
          id: video.id,
          titre: video.titre,
          sous: video.sous,
          video: transferResourceKind === "pdf" ? "" : video.video,
          support: video.support,
          supports: video.supports,
          thumbnail: video.thumbnail,
          isCustom: video.isCustom,
          badge: video.badge,
        },
        insertAt: transferPosition,
        targetIsConcours:
          transferResourceKind === "pdf" ? false : transferTargetSection === "concours",
        sourceIsConcours: isConcours,
      });
    }

    if (success) {
      refreshCourses();
      const targetMod = transferTargetMods.find((m) => m.id === transferTargetModuleId);
      const targetChap = targetMod?.chapitres.find((c) => c.id === transferTargetChapterId);
      const kindLabel =
        transferResourceKind === "fiche"
          ? "Fiche"
          : transferResourceKind === "exercise"
          ? "TD"
          : transferResourceKind === "pdf"
          ? "PDF"
          : "Vidéo";
      const verb = transferMode === "copy" ? "copié(e)" : "déplacé(e)";
      onToast(
        `✓ ${kindLabel} ${verb} vers ${transferTargetTrackId} — « ${targetChap?.titre || "chapitre cible"} ».`
      );
      if (transferTargetTrackId === activeTrackId) {
        onChapterOpen(transferTargetChapterId);
      }
    } else {
      onToast("Impossible d'effectuer l'opération vers ce chapitre.");
    }
    onClose();
  };

  const handleSaveEditSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession || !editingSession.titre.trim()) return;
    const cleanSupports = editingSession.supports
      .map((s) => ({ ...s, titre: s.titre.trim(), url: s.url.trim() }))
      .filter((s) => s.url !== "");
    const primarySupport =
      cleanSupports.length > 0
        ? cleanSupports[0].url
        : editingSession.support.trim() || undefined;

    updateSession(editingSession.moduleId, editingSession.chapterId, editingSession.videoId, {
      titre: editingSession.titre.trim(),
      sous: editingSession.sous.trim(),
      videoUrl: editingSession.video.trim() || undefined,
      supportUrl: primarySupport,
      supports: cleanSupports,
      isConcours: editingSession.isConcours,
    });
    onClose();
  };

  const handleSaveEditFiche = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFiche || !editingFiche.titre.trim()) return;
    updateFiche(editingFiche.moduleId, editingFiche.chapterId, editingFiche.ficheId, {
      titre: editingFiche.titre.trim(),
      sous: editingFiche.sous.trim(),
      url: editingFiche.url.trim(),
    });
    onClose();
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetChapter || !newSessTitle.trim() || isSavingMulti) return;
    setIsSavingMulti(true);
    try {
      const cleanSupports = newSessSupports
        .map((s) => ({ ...s, titre: s.titre.trim(), url: s.url.trim() }))
        .filter((s) => s.url !== "");
      const primarySupport =
        cleanSupports.length > 0 ? cleanSupports[0].url : newSessSupport.trim() || undefined;

      const srcMod = activeCoursesData.find((m) => m.id === targetChapter.moduleId);
      const srcChap = srcMod?.chapitres.find((c) => c.id === targetChapter.chapterId);
      const done: TrackId[] = [];
      const targetConcours = intent.kind === "session" ? Boolean(intent.isConcours) : false;

      for (const t of selectedTargetTracks) {
        if (t === activeTrackId) {
          createSession(targetChapter.moduleId, targetChapter.chapterId, {
            titre: newSessTitle.trim(),
            sous: newSessSous.trim(),
            videoUrl: newSessVideo.trim() || undefined,
            supportUrl: primarySupport,
            supports: cleanSupports.length > 0 ? cleanSupports : undefined,
            isConcours: targetConcours,
          });
          done.push(t);
        } else {
          await loadTrackModulesForEditor(t);
          if (srcMod) {
            ensureModuleExistsInTrack(t, {
              id: srcMod.id,
              titre: srcMod.titre,
              icon: srcMod.icon,
              description: srcMod.description,
              niveau: srcMod.niveau,
            });
          }
          const ok = addSessionToChapter(t, targetChapter.moduleId, targetChapter.chapterId, {
            titre: newSessTitle.trim(),
            sous: newSessSous.trim(),
            videoUrl: newSessVideo.trim() || undefined,
            supportUrl: primarySupport,
            supports: cleanSupports.length > 0 ? cleanSupports : undefined,
            isConcours: targetConcours,
          });
          if (ok) {
            done.push(t);
          } else if (srcChap) {
            const newCh = addChapterToModule(t, targetChapter.moduleId, {
              id: srcChap.id,
              num: srcChap.num,
              titre: srcChap.titre,
              description: srcChap.description || "",
              badge: `Spé ${t}`,
            });
            if (newCh) {
              addSessionToChapter(t, targetChapter.moduleId, newCh.id, {
                titre: newSessTitle.trim(),
                sous: newSessSous.trim(),
                videoUrl: newSessVideo.trim() || undefined,
                supportUrl: primarySupport,
                supports: cleanSupports.length > 0 ? cleanSupports : undefined,
                isConcours: targetConcours,
              });
              done.push(t);
            }
          }
        }
      }
      refreshCourses();
      onToast(
        done.length > 1
          ? `✓ Séance ajoutée dans ${done.join(", ")}.`
          : `✓ Séance ajoutée dans ${done[0] || activeTrackId}.`
      );
      onClose();
    } finally {
      setIsSavingMulti(false);
    }
  };

  const handleSaveExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetChapter || !newTdTitle.trim() || isSavingMulti) return;
    setIsSavingMulti(true);
    try {
      const corrigesPayload = newTdCorriges
        .filter((c) => c.url.trim() !== "")
        .map((c) => ({ titre: c.titre.trim(), url: c.url.trim(), type: "pdf" as const }));
      const srcMod = activeCoursesData.find((m) => m.id === targetChapter.moduleId);
      const srcChap = srcMod?.chapitres.find((c) => c.id === targetChapter.chapterId);
      const done: TrackId[] = [];

      for (const t of selectedTargetTracks) {
        if (t === activeTrackId) {
          createExercise(targetChapter.moduleId, targetChapter.chapterId, {
            titre: newTdTitle.trim(),
            sous: newTdSous.trim(),
            enonceUrl: newTdEnonce.trim() || undefined,
            corriges: corrigesPayload,
            videoUrl: newTdVideo.trim() || undefined,
          });
          done.push(t);
        } else {
          await loadTrackModulesForEditor(t);
          if (srcMod) {
            ensureModuleExistsInTrack(t, {
              id: srcMod.id,
              titre: srcMod.titre,
              icon: srcMod.icon,
              description: srcMod.description,
              niveau: srcMod.niveau,
            });
          }
          const ok = addExerciseToChapter(t, targetChapter.moduleId, targetChapter.chapterId, {
            titre: newTdTitle.trim(),
            sous: newTdSous.trim(),
            enonceUrl: newTdEnonce.trim() || undefined,
            corriges: corrigesPayload,
            videoUrl: newTdVideo.trim() || undefined,
          });
          if (ok) {
            done.push(t);
          } else if (srcChap) {
            const newCh = addChapterToModule(t, targetChapter.moduleId, {
              id: srcChap.id,
              num: srcChap.num,
              titre: srcChap.titre,
              description: srcChap.description || "",
              badge: `Spé ${t}`,
            });
            if (newCh) {
              addExerciseToChapter(t, targetChapter.moduleId, newCh.id, {
                titre: newTdTitle.trim(),
                sous: newTdSous.trim(),
                enonceUrl: newTdEnonce.trim() || undefined,
                corriges: corrigesPayload,
                videoUrl: newTdVideo.trim() || undefined,
              });
              done.push(t);
            }
          }
        }
      }
      refreshCourses();
      onToast(
        done.length > 1
          ? `✓ TD ajouté dans ${done.join(", ")}.`
          : `✓ TD ajouté dans ${done[0] || activeTrackId}.`
      );
      onClose();
    } finally {
      setIsSavingMulti(false);
    }
  };

  const handleSaveFiche = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetChapter || !newFicheTitle.trim() || !newFicheUrl.trim() || isSavingMulti) return;
    setIsSavingMulti(true);
    try {
      const srcMod = activeCoursesData.find((m) => m.id === targetChapter.moduleId);
      const srcChap = srcMod?.chapitres.find((c) => c.id === targetChapter.chapterId);
      const done: TrackId[] = [];

      for (const t of selectedTargetTracks) {
        if (t === activeTrackId) {
          createFiche(targetChapter.moduleId, targetChapter.chapterId, {
            titre: newFicheTitle.trim(),
            sous: newFicheSous.trim(),
            drivePdfUrl: newFicheUrl.trim(),
          });
          done.push(t);
        } else {
          await loadTrackModulesForEditor(t);
          if (srcMod) {
            ensureModuleExistsInTrack(t, {
              id: srcMod.id,
              titre: srcMod.titre,
              icon: srcMod.icon,
              description: srcMod.description,
              niveau: srcMod.niveau,
            });
          }
          const ok = addFicheToChapter(t, targetChapter.moduleId, targetChapter.chapterId, {
            titre: newFicheTitle.trim(),
            sous: newFicheSous.trim(),
            drivePdfUrl: newFicheUrl.trim(),
          });
          if (ok) {
            done.push(t);
          } else if (srcChap) {
            const newCh = addChapterToModule(t, targetChapter.moduleId, {
              id: srcChap.id,
              num: srcChap.num,
              titre: srcChap.titre,
              description: srcChap.description || "",
              badge: `Spé ${t}`,
            });
            if (newCh) {
              addFicheToChapter(t, targetChapter.moduleId, newCh.id, {
                titre: newFicheTitle.trim(),
                sous: newFicheSous.trim(),
                drivePdfUrl: newFicheUrl.trim(),
              });
              done.push(t);
            }
          }
        }
      }
      refreshCourses();
      onToast(
        done.length > 1
          ? `✓ Fiche ajoutée dans ${done.join(", ")}.`
          : `✓ Fiche ajoutée dans ${done[0] || activeTrackId}.`
      );
      onClose();
    } finally {
      setIsSavingMulti(false);
    }
  };

  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChTitle.trim() || isSavingMulti) return;
    setIsSavingMulti(true);
    try {
      const targetModuleId = newChModuleId || activeCoursesData[0]?.id || "em-spe";
      const srcMod = activeCoursesData.find((m) => m.id === targetModuleId);
      const sharedChapId = `${targetModuleId}-ch${Date.now()}`;
      const done: TrackId[] = [];
      let openedId: string | null = null;

      for (const t of selectedTargetTracks) {
        if (t === activeTrackId) {
          const created = createChapter(targetModuleId, {
            id: sharedChapId,
            titre: newChTitle.trim(),
            description: newChDesc.trim(),
            badge: newChBadge.trim(),
          });
          if (created && typeof created === "object" && "id" in created) {
            openedId = created.id;
          }
          done.push(t);
        } else {
          await loadTrackModulesForEditor(t);
          if (srcMod) {
            ensureModuleExistsInTrack(t, {
              id: srcMod.id,
              titre: srcMod.titre,
              icon: srcMod.icon,
              description: srcMod.description,
              niveau: srcMod.niveau,
            });
          }
          const created = addChapterToModule(t, targetModuleId, {
            id: sharedChapId,
            titre: newChTitle.trim(),
            description: newChDesc.trim(),
            badge: newChBadge.trim() || `Spé ${t}`,
          });
          if (created) done.push(t);
        }
      }

      if (openedId) {
        onChapterOpen(openedId);
        if (activeModule !== "all" && activeModule !== targetModuleId) {
          onSelectModule(targetModuleId);
        }
      }
      refreshCourses();
      onToast(
        done.length > 1
          ? `✓ Chapitre « ${newChTitle.trim()} » créé dans ${done.join(", ")} !`
          : `✓ Chapitre « ${newChTitle.trim()} » créé avec succès !`
      );
      onClose();
    } finally {
      setIsSavingMulti(false);
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim() || isSavingMulti) return;
    setIsSavingMulti(true);
    try {
      const sharedModId = `mod-${Date.now()}`;
      const done: TrackId[] = [];
      for (const t of selectedTargetTracks) {
        if (t === activeTrackId) {
          createModule({
            id: sharedModId,
            titre: newModTitle.trim(),
            icon: newModIcon.trim() || "⚡",
            description: newModDesc.trim() || "Module de cours CPGE",
            niveau: selectedNiveau || "spe",
          });
          done.push(t);
        } else {
          await loadTrackModulesForEditor(t);
          addModule(t, {
            id: sharedModId,
            titre: newModTitle.trim(),
            icon: newModIcon.trim() || "⚡",
            description: newModDesc.trim() || "Module de cours CPGE",
            niveau: selectedNiveau || "spe",
          });
          done.push(t);
        }
      }
      refreshCourses();
      onSelectModule("all");
      onToast(
        done.length > 1
          ? `✓ Module « ${newModTitle.trim()} » créé dans ${done.join(", ")} !`
          : `✓ Module « ${newModTitle.trim()} » créé avec succès !`
      );
      onClose();
    } finally {
      setIsSavingMulti(false);
    }
  };

  const handleUpdateModuleInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModData || !editingModData.titre.trim()) return;
    editModule(editingModData.id, {
      titre: editingModData.titre.trim(),
      icon: editingModData.icon.trim() || "⚡",
      description: editingModData.description.trim(),
    });
    onClose();
  };

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 1 : AJOUTER UNE SÉANCE VIDÉO DIRECTEMENT                     */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "session" && targetChapter && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-purple-500/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Ajouter une Séance de Cours / Vidéo
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans : {targetChapter.chapterTitle}
                </p>
              </div>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSession} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre de la séance *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Séance 2 : Dipôles électrostatiques"
                  value={newSessTitle}
                  onChange={(e) => setNewSessTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sous-titre / Description
                </label>
                <input
                  type="text"
                  placeholder="ex: Théorie et replay interactif"
                  value={newSessSous}
                  onChange={(e) => setNewSessSous(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Vidéo (YouTube ou Google Drive)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=... ou Drive"
                  value={newSessVideo}
                  onChange={(e) => setNewSessVideo(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              {/* Supports de cours / Fichiers Drive (PDF) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Fichiers Google Drive (PDF / Polycopiés / Corrigés)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setNewSessSupports((prev) => [
                        ...prev,
                        {
                          id: `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          titre: `Support PDF ${prev.length + 1}`,
                          url: "",
                        },
                      ]);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>+ Ajouter un fichier Drive</span>
                  </button>
                </div>

                {newSessSupports.length === 0 ? (
                  <div>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/file/d/.../view"
                      value={newSessSupport}
                      onChange={(e) => setNewSessSupport(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      Ou cliquez sur « + Ajouter un fichier Drive » ci-dessus pour associer plusieurs PDFs.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {newSessSupports.map((sup, sIdx) => (
                      <div
                        key={sup.id || sIdx}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 space-y-2 relative group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Nom du fichier (ex: Support de cours, Corrigé)"
                            value={sup.titre}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewSessSupports((prev) => {
                                const updated = [...prev];
                                updated[sIdx] = { ...updated[sIdx], titre: val };
                                return updated;
                              });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setNewSessSupports((prev) => prev.filter((_, idx) => idx !== sIdx));
                            }}
                            className="p-1 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Supprimer ce fichier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/file/d/.../view"
                          value={sup.url}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewSessSupports((prev) => {
                              const updated = [...prev];
                              updated[sIdx] = { ...updated[sIdx], url: val };
                              return updated;
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={activeTrackId}
                label="Insérer dans les filières"
                compact
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingMulti}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs disabled:opacity-60"
                >
                  {isSavingMulti ? "Enregistrement..." : "Enregistrer la séance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 1b : MODIFIER UNE SÉANCE VIDÉO & SUPPORTS PDFS                */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "edit_session" && editingSession && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-purple-300 dark:border-purple-500/40 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Modifier la Vidéo & Supports</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans : {editingSession.chapterTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setEditingSession(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditSession} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre de la vidéo / séance *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Séance 1 : Fondements et Définitions"
                  value={editingSession.titre}
                  onChange={(e) =>
                    setEditingSession((prev) => (prev ? { ...prev, titre: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sous-titre / Description / Référence
                </label>
                <input
                  type="text"
                  placeholder="ex: Théorie et replay interactif ou Extrait Concours"
                  value={editingSession.sous}
                  onChange={(e) =>
                    setEditingSession((prev) => (prev ? { ...prev, sous: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Lien Vidéo (YouTube ou Google Drive)
                  </label>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                    ✦ Miniature auto-héritée
                  </span>
                </div>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=... ou Drive"
                  value={editingSession.video}
                  onChange={(e) =>
                    setEditingSession((prev) => (prev ? { ...prev, video: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 font-mono"
                />
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  Modifier ce lien met automatiquement à jour la miniature YouTube en haute résolution.
                </p>
              </div>

              {/* Supports de cours / Fichiers Drive (PDF) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Fichiers Google Drive (PDF / Supports / Corrigés)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSession((prev) => {
                        if (!prev) return null;
                        const newId = `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
                        return {
                          ...prev,
                          supports: [
                            ...prev.supports,
                            {
                              id: newId,
                              titre: `Support PDF ${prev.supports.length + 1}`,
                              url: "",
                            },
                          ],
                        };
                      });
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>+ Ajouter un fichier Drive</span>
                  </button>
                </div>

                {editingSession.supports.length === 0 ? (
                  <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center bg-slate-50/50 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">
                      Aucun fichier Google Drive (PDF) rattaché à cette vidéo.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSession((prev) => {
                          if (!prev) return null;
                          return {
                            ...prev,
                            supports: [
                              {
                                id: `sup-${Date.now()}`,
                                titre: "Support de Cours PDF",
                                url: prev.support || "",
                              },
                            ],
                          };
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 hover:bg-purple-100 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Ajouter un fichier Drive (PDF)</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {editingSession.supports.map((sup, sIdx) => (
                      <div
                        key={sup.id || sIdx}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 space-y-2 relative group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Nom du fichier (ex: Support de cours, Corrigé détaillé)"
                            value={sup.titre}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditingSession((prev) => {
                                if (!prev) return null;
                                const updated = [...prev.supports];
                                updated[sIdx] = { ...updated[sIdx], titre: val };
                                return { ...prev, supports: updated };
                              });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSession((prev) => {
                                if (!prev) return null;
                                const updated = prev.supports.filter((_, idx) => idx !== sIdx);
                                return { ...prev, supports: updated };
                              });
                            }}
                            className="p-1 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Supprimer ce fichier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/file/d/.../view"
                          value={sup.url}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingSession((prev) => {
                              if (!prev) return null;
                              const updated = [...prev.supports];
                              updated[sIdx] = { ...updated[sIdx], url: val };
                              return { ...prev, supports: updated };
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setEditingSession(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors cursor-pointer"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 2 : AJOUTER UN TD AVEC MULTI-CORRIGÉS DIRECTEMENT            */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "exercise" && targetChapter && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-purple-500/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Ajouter un TD (Énoncé & Corrigés)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans : {targetChapter.chapterTitle}
                </p>
              </div>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExercise} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du TD *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: TD 2 · Exercice Type Concours : Cylindre infini"
                  value={newTdTitle}
                  onChange={(e) => setNewTdTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sous-titre / Référence concours
                </label>
                <input
                  type="text"
                  placeholder="ex: Concours Commun Mines-Ponts MP"
                  value={newTdSous}
                  onChange={(e) => setNewTdSous(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Google Drive de l&apos;Énoncé (PDF)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/.../view"
                  value={newTdEnonce}
                  onChange={(e) => setNewTdEnonce(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              {/* Multi-corrigés */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Corrigés multiples (PDF Drive)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNewTdCorriges((p) => [
                        ...p,
                        { titre: `Corrigé méthode ${p.length + 1}`, url: "" },
                      ])
                    }
                    className="text-xs font-bold text-purple-600 hover:text-purple-700"
                  >
                    + Ajouter une alternative de corrigé
                  </button>
                </div>

                {newTdCorriges.map((corr, cIdx) => (
                  <div key={cIdx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <input
                      type="text"
                      placeholder="Intitulé (ex: Corrigé officiel / Méthode directe)"
                      value={corr.titre}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewTdCorriges((p) => p.map((c, i) => (i === cIdx ? { ...c, titre: val } : c)));
                      }}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="Lien Drive du Corrigé PDF"
                        value={corr.url}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewTdCorriges((p) => p.map((c, i) => (i === cIdx ? { ...c, url: val } : c)));
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      {newTdCorriges.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setNewTdCorriges((p) => p.filter((_, i) => i !== cIdx))}
                          className="p-1.5 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Vidéo Résolution (YouTube / Drive - optionnel)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={newTdVideo}
                  onChange={(e) => setNewTdVideo(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={activeTrackId}
                label="Insérer ce TD dans les filières"
                compact
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingMulti}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-60"
                >
                  {isSavingMulti ? "Enregistrement..." : "Enregistrer le TD"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 3 : AJOUTER UNE FICHE DE SYNTHÈSE DIRECTEMENT                */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "fiche" && targetChapter && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-amber-500/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Ajouter une Fiche de Synthèse
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans : {targetChapter.chapterTitle}
                </p>
              </div>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFiche} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre de la fiche *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Fiche de résumé : Théorème de Gauss & Dipôles"
                  value={newFicheTitle}
                  onChange={(e) => setNewFicheTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sous-titre / Descriptif
                </label>
                <input
                  type="text"
                  placeholder="ex: L'essentiel du cours & formulaire de réflexes"
                  value={newFicheSous}
                  onChange={(e) => setNewFicheSous(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Google Drive du PDF *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/file/d/.../view"
                  value={newFicheUrl}
                  onChange={(e) => setNewFicheUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={activeTrackId}
                label="Insérer cette fiche dans les filières"
                compact
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingMulti}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-700 hover:bg-amber-800 text-white shadow-xs disabled:opacity-60"
                >
                  {isSavingMulti ? "Enregistrement..." : "Enregistrer la fiche"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 3b : MODIFIER UNE FICHE DE SYNTHÈSE DIRECTEMENT               */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "edit_fiche" && editingFiche && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-amber-500/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Modifier la Fiche de Synthèse</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dans : {editingFiche.chapterTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setEditingFiche(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditFiche} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre de la fiche *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Fiche de résumé : Théorème de Gauss & Dipôles"
                  value={editingFiche.titre}
                  onChange={(e) =>
                    setEditingFiche((prev) => (prev ? { ...prev, titre: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sous-titre / Descriptif
                </label>
                <input
                  type="text"
                  placeholder="ex: L'essentiel du cours & formulaire de réflexes"
                  value={editingFiche.sous}
                  onChange={(e) =>
                    setEditingFiche((prev) => (prev ? { ...prev, sous: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lien Google Drive du PDF *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/file/d/.../view"
                  value={editingFiche.url}
                  onChange={(e) =>
                    setEditingFiche((prev) => (prev ? { ...prev, url: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setEditingFiche(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-700 hover:bg-amber-800 text-white shadow-xs cursor-pointer"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL 4 : AJOUTER UN SOUS-CHAPITRE DIRECTEMENT                     */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeModal === "chapter" && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-purple-500/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Ajouter un Nouveau Chapitre au Syllabus
              </h3>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChapter} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Module parent *
                </label>
                <select
                  value={
                    activeCoursesData.some((m) => m.id === newChModuleId)
                      ? newChModuleId
                      : activeCoursesData[0]?.id || ""
                  }
                  onChange={(e) => setNewChModuleId(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {activeCoursesData.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.icon || "📚"} {m.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du Chapitre *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Ondes Électromagnétiques dans les Milieux Conducteurs"
                  value={newChTitle}
                  onChange={(e) => setNewChTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description pédagogique
                </label>
                <input
                  type="text"
                  placeholder="ex: Effet de peau, réflexion sous incidence normale, bilan de Poynting"
                  value={newChDesc}
                  onChange={(e) => setNewChDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Badge filière
                </label>
                <input
                  type="text"
                  placeholder="Spé MP / PSI / TSI"
                  value={newChBadge}
                  onChange={(e) => setNewChBadge(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={activeTrackId}
                label="Insérer ce chapitre dans les filières"
                helperText="Cochez MP, PC, PSI, TSI, PT… Le chapitre sera créé dans chaque branche cochée."
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingMulti}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs disabled:opacity-60"
                >
                  {isSavingMulti ? "Création..." : "Créer le chapitre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal Créer un Module */}
      {activeModal === "create_module" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl p-2 rounded-2xl bg-purple-50 dark:bg-purple-900/30">{newModIcon || "⚡"}</span>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Nouveau Module de Cours</h3>
                  <p className="text-xs text-slate-500">Ajoutez une nouvelle matière ou domaine physique</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Titre du Module *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Électromagnétisme & Induction"
                  value={newModTitle}
                  onChange={(e) => setNewModTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Choisir une émoticône / Icône ({newModIcon})
                </label>
                <div className="grid grid-cols-8 gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/50 mb-2">
                  {["⚡", "🧲", "🌊", "🔭", "⚛️", "🔥", "💡", "🧪", "🚀", "🪐", "🌀", "📡", "📐", "🔬", "🛰️", "⚙️", "🔋", "🧬", "📊", "🎯", "🧮", "🏷️", "📚", "💎"].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewModIcon(emoji)}
                      className={`text-xl p-1.5 rounded-lg transition-transform hover:scale-125 ${
                        newModIcon === emoji ? "bg-purple-500/20 ring-2 ring-purple-500 scale-110" : "hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Ou saisissez un emoji personnalisé..."
                  value={newModIcon}
                  onChange={(e) => setNewModIcon(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Description succincte
                </label>
                <input
                  type="text"
                  placeholder="ex: Ondes électromagnétiques, équations de Maxwell, milieux diélectriques"
                  value={newModDesc}
                  onChange={(e) => setNewModDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <TrackSelectorCheckboxes
                selected={selectedTargetTracks}
                onChange={setSelectedTargetTracks}
                currentTrackId={activeTrackId}
                label="Créer ce module dans les filières"
                compact
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingMulti}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-xs disabled:opacity-60"
                >
                  {isSavingMulti ? "Création..." : "Créer le module"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal Modifier le Module Actif */}
      {activeModal === "edit_module" && editingModData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl p-2 rounded-2xl bg-amber-50 dark:bg-amber-900/30">{editingModData.icon || "⚡"}</span>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Rectifier le Module</h3>
                  <p className="text-xs text-slate-500">Modifiez le titre, l&apos;émoticône ou supprimez ce module</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateModuleInline} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Titre du Module *
                </label>
                <input
                  type="text"
                  required
                  value={editingModData.titre}
                  onChange={(e) => setEditingModData({ ...editingModData, titre: e.target.value })}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Choisir une émoticône / Icône ({editingModData.icon})
                </label>
                <div className="grid grid-cols-8 gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/50 mb-2">
                  {["⚡", "🧲", "🌊", "🔭", "⚛️", "🔥", "💡", "🧪", "🚀", "🪐", "🌀", "📡", "📐", "🔬", "🛰️", "⚙️", "🔋", "🧬", "📊", "🎯", "🧮", "🏷️", "📚", "💎"].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setEditingModData({ ...editingModData, icon: emoji })}
                      className={`text-xl p-1.5 rounded-lg transition-transform hover:scale-125 ${
                        editingModData.icon === emoji ? "bg-amber-500/20 ring-2 ring-amber-500 scale-110" : "hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={editingModData.icon}
                  onChange={(e) => setEditingModData({ ...editingModData, icon: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Description succincte
                </label>
                <input
                  type="text"
                  value={editingModData.description}
                  onChange={(e) => setEditingModData({ ...editingModData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Êtes-vous sûr de vouloir supprimer définitivement le module "${editingModData.titre}" ?`)) {
                      removeModule(editingModData.id);
                      onClose();
                      onSelectModule("all");
                    }
                  }}
                  className="px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                >
                  Supprimer ce module
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
                  >
                    Enregistrer les modifications
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* MODAL : COPIER OU DÉPLACER (VIDÉO, PDF, FICHE, TD, EXTRAIT)         */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {transferModalData && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1322] border-2 border-emerald-500/40 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                  {transferMode === "copy" ? (
                    <Copy className="w-5 h-5" />
                  ) : (
                    <ArrowRightLeft className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {transferMode === "copy" ? "Copier" : "Déplacer"}{" "}
                    {transferResourceKind === "fiche"
                      ? "la fiche PDF"
                      : transferResourceKind === "exercise"
                      ? "le TD / exercice"
                      : transferResourceKind === "pdf"
                      ? "le polycopié PDF"
                      : transferModalData.isConcours
                      ? "l'extrait de concours"
                      : "la vidéo"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Vers une autre filière, un autre module ou un autre chapitre
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onClose()}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Aperçu de l'élément */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="w-14 h-10 rounded-lg bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
                {transferModalData.video.thumbnail && transferResourceKind === "video" ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={transferModalData.video.thumbnail}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : transferResourceKind === "video" ? (
                  <PlayCircle className="w-5 h-5 text-purple-400" />
                ) : (
                  <FileText className="w-5 h-5 text-amber-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {transferModalData.video.titre}
                </h4>
                <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-purple-600 dark:text-purple-300">
                    {activeTrackId}
                  </span>
                  <span>·</span>
                  <span className="truncate">{transferModalData.sourceChapter.titre}</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmTransfer();
              }}
              className="space-y-4 pt-1"
            >
              {/* Action : Copier ou Déplacer */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Action
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferMode("copy")}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer ${
                      transferMode === "copy"
                        ? "bg-emerald-600/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/25"
                        : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="leading-tight">Copier</div>
                      <div className="text-[10px] font-normal opacity-80">Garder aussi dans {activeTrackId}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferMode("move")}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer ${
                      transferMode === "move"
                        ? "bg-amber-600/15 border-amber-500 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/25"
                        : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <ArrowRightLeft className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="leading-tight">Déplacer</div>
                      <div className="text-[10px] font-normal opacity-80">Retirer de {activeTrackId}</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 1. Filière de destination */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  1. Filière de destination *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {activeTracks().map((t) => {
                    const isSel = t.id === transferTargetTrackId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTransferTargetTrackId(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          isSel
                            ? "bg-purple-600 border-purple-600 text-white shadow-2xs"
                            : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-400"
                        }`}
                      >
                        {t.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Module de destination */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  2. Module de destination *
                </label>
                {isLoadingTargetTrack ? (
                  <div className="p-2.5 text-xs text-slate-500 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    Chargement des modules de {transferTargetTrackId}...
                  </div>
                ) : (
                  <select
                    value={transferTargetModuleId}
                    onChange={(e) => handleTransferModuleChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                  >
                    {transferTargetMods.map((mod) => (
                      <option key={mod.id} value={mod.id}>
                        {mod.icon || "📚"} {mod.titre} ({mod.chapitres?.length || 0} chapitres)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* 3. Chapitre de destination */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  3. Chapitre de destination *
                </label>
                {(() => {
                  const currentMod = transferTargetMods.find((m) => m.id === transferTargetModuleId);
                  const chaps = currentMod?.chapitres || [];

                  if (chaps.length === 0) {
                    return (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
                        Aucun chapitre disponible dans ce module pour {transferTargetTrackId}.
                      </div>
                    );
                  }

                  return (
                    <select
                      value={transferTargetChapterId}
                      onChange={(e) => setTransferTargetChapterId(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                    >
                      {chaps.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          Ch {ch.num} : {ch.titre}{" "}
                          {transferTargetTrackId === activeTrackId &&
                          ch.id === transferModalData.sourceChapter.id
                            ? "(Chapitre actuel)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  );
                })()}
              </div>

              {/* 4. Rubrique (vidéos / extraits uniquement) */}
              {transferResourceKind === "video" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    4. Rubrique de destination
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTransferTargetSection("cours")}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer ${
                        transferTargetSection === "cours"
                          ? "bg-purple-600/15 border-purple-500 text-purple-700 dark:text-purple-300 ring-2 ring-purple-500/30"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span>🎬</span>
                      <span>Séances de Cours</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTransferTargetSection("concours")}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer ${
                        transferTargetSection === "concours"
                          ? "bg-amber-600/15 border-amber-500 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/30"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span>🎯</span>
                      <span>Extraits Concours</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 5. Position (vidéos & PDF uniquement) */}
              {(transferResourceKind === "video" || transferResourceKind === "pdf") && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {transferResourceKind === "video" ? "5." : "4."} Position dans la liste
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTransferPosition("end")}
                      className={`p-2 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
                        transferPosition === "end"
                          ? "bg-emerald-600/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold ring-2 ring-emerald-500/30"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      En fin de liste
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransferPosition("start")}
                      className={`p-2 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
                        transferPosition === "start"
                          ? "bg-emerald-600/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold ring-2 ring-emerald-500/30"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      En début de liste
                    </button>
                  </div>
                </div>
              )}

              {/* Boutons d'action */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onClose()}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={!transferTargetChapterId || isLoadingTargetTrack}
                  className={`px-4 py-2 text-xs font-bold rounded-xl text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 ${
                    transferMode === "copy"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-amber-600 hover:bg-amber-700"
                  }`}
                >
                  {transferMode === "copy" ? (
                    <Copy className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {transferMode === "copy"
                      ? `Copier vers ${transferTargetTrackId}`
                      : `Déplacer vers ${transferTargetTrackId}`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
