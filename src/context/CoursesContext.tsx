"use client";

import React, {
  createContext,
  useContext,
  useId,
  useState,
  useEffect,
  useRef,
  ReactNode,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";
import {
  ModuleCoursBlock,
  BatchDocumentEntry,
  SessionSupportItem,
  ChapitreItem,
} from "@/types/courses";
import { DEFAULT_TRACK, TrackId, normalizeTrack } from "@/lib/tracks";
import {
  getCoursesDB,
  ensureTrackCatalogLoaded,
  addSessionToChapter,
  updateSessionInChapter,
  deleteSessionFromChapter,
  addExerciseToChapter,
  deleteExerciseFromChapter,
  addFicheToChapter,
  updateFicheInChapter,
  deleteFicheFromChapter,
  addBatchChapter,
  removeVideoFromChapter,
  reorderChapterVideos,
  restoreChapterVideos,
  transferVideoBetweenChapters,
  addModule,
  updateModule,
  deleteModule,
  addChapterToModule,
  updateChapter,
  deleteChapter,
  getChapterOrderByLevel,
  reorderChaptersForLevel,
  ChapterOrderByLevel,
  syncCoursesFromSupabase,
  pushLocalCoursesToSupabase,
  getCloudSyncState,
  subscribeCloudSyncState,
  CloudSyncSnapshot,
} from "@/lib/coursesStore";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthContext";

export interface SyncWithCloudResult {
  pushedChapters: number;
  pushedSessions: number;
  pushedExercises: number;
  pushedFiches: number;
  error?: string;
}

interface CoursesContextType {
  /** Filière active : tout le contenu exposé ici provient de CETTE filière. */
  trackId: TrackId;
  setTrackId: (track: TrackId) => void;
  courses: ModuleCoursBlock[];
  chapterOrderByLevel: ChapterOrderByLevel;
  cloudSync: CloudSyncSnapshot;
  refreshCourses: () => void;
  reorderChapters: (niveau: "sup" | "spe", orderedChapterIds: string[]) => boolean;
  syncWithCloud: (options?: { pushLocal?: boolean }) => Promise<SyncWithCloudResult>;
  createSession: (
    moduleId: string,
    chapterId: string,
    session: {
      titre: string;
      sous?: string;
      videoUrl?: string;
      supportUrl?: string;
      supports?: SessionSupportItem[];
      isConcours?: boolean;
    }
  ) => boolean;
  updateSession: (
    moduleId: string,
    chapterId: string,
    sessionId: string,
    updates: {
      titre?: string;
      sous?: string;
      videoUrl?: string;
      supportUrl?: string;
      supports?: SessionSupportItem[];
      isConcours?: boolean;
    }
  ) => boolean;
  deleteSession: (moduleId: string, chapterId: string, sessionId: string) => boolean;
  removeVideo: (
    moduleId: string,
    chapterId: string,
    videoId: string,
    isConcours?: boolean
  ) => boolean;
  reorderVideos: (
    moduleId: string,
    chapterId: string,
    newOrder: string[],
    isConcours?: boolean
  ) => boolean;
  restoreVideos: (moduleId: string, chapterId: string, isConcours?: boolean) => boolean;
  transferVideo: (
    sourceModuleId: string,
    sourceChapterId: string,
    targetModuleId: string,
    targetChapterId: string,
    videoData: {
      id: string;
      titre: string;
      sous?: string;
      video: string;
      support?: string;
      supports?: SessionSupportItem[];
      thumbnail?: string;
      isCustom?: boolean;
      badge?: string;
    },
    insertAt?: "start" | "end" | number,
    targetIsConcours?: boolean,
    sourceIsConcours?: boolean
  ) => boolean;
  createExercise: (
    moduleId: string,
    chapterId: string,
    exercise: {
      titre: string;
      sous?: string;
      enonceUrl?: string;
      corriges: { titre: string; url: string; type?: "pdf" | "video" }[];
      videoUrl?: string;
    }
  ) => boolean;
  deleteExercise: (moduleId: string, chapterId: string, exerciseId: string) => boolean;
  createFiche: (
    moduleId: string,
    chapterId: string,
    fiche: { titre: string; sous?: string; drivePdfUrl: string }
  ) => boolean;
  updateFiche: (
    moduleId: string,
    chapterId: string,
    ficheId: string,
    updates: { titre?: string; sous?: string; url?: string }
  ) => boolean;
  deleteFiche: (moduleId: string, chapterId: string, ficheTitleOrId: string) => boolean;
  createBatchChapter: (
    moduleId: string,
    chapterData: { num: number; titre: string; description: string; badge?: string },
    documents: BatchDocumentEntry[]
  ) => boolean;
  createModule: (moduleData: {
    id?: string;
    titre: string;
    icon?: string;
    description?: string;
    niveau?: "sup" | "spe";
  }) => boolean;
  editModule: (
    moduleId: string,
    updates: { titre?: string; icon?: string; description?: string }
  ) => boolean;
  removeModule: (moduleId: string) => boolean;
  createChapter: (
    moduleId: string,
    chapterData: {
      id?: string;
      num?: number;
      titre: string;
      description: string;
      badge?: string;
    }
  ) => ChapitreItem | null;
  editChapter: (
    moduleId: string,
    chapterId: string,
    updates: { num?: number; titre?: string; description?: string; badge?: string }
  ) => boolean;
  removeChapter: (moduleId: string, chapterId: string) => boolean;
}

const CoursesContext = createContext<CoursesContextType | undefined>(undefined);

const TRACK_BINDING_EVENT = "prepasciences:track-change";

/** Filière initiale : ?filiere= (URL) > filière du profil > filière par défaut. */
function readPreferredTrack(user: { filiere?: string } | null): TrackId {
  if (typeof window === "undefined") return DEFAULT_TRACK;
  return (
    normalizeTrack(new URLSearchParams(window.location.search).get("filiere")) ||
    normalizeTrack(user?.filiere) ||
    DEFAULT_TRACK
  );
}

/**
 * Garde toutes les instances de contexte alignées : lorsqu'un composant change
 * de filière, les autres fournisseurs s'alignent sur la même (sans recharger
 * ni mélanger les catalogues).
 */
function useTrackBinding(
  loadTrack: (track: TrackId, broadcast?: boolean) => void,
  instanceId: string
) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onTrackChange = (event: Event) => {
      const detail = (event as CustomEvent<{ track?: string; source?: string }>).detail;
      if (detail?.source === instanceId) return;
      const next = normalizeTrack(detail?.track);
      if (next) loadTrack(next, false);
    };
    window.addEventListener(TRACK_BINDING_EVENT, onTrackChange);
    return () => window.removeEventListener(TRACK_BINDING_EVENT, onTrackChange);
  }, [loadTrack, instanceId]);
}

/** Aligne la filière sur l'URL / le profil, sans setState synchrone dans l'effet. */
function useApplyPreferredTrack(
  loadTrack: (track: TrackId) => void,
  user: { filiere?: string; id?: string } | null,
  pathname: string | null
) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const fromUrl = normalizeTrack(new URLSearchParams(window.location.search).get("filiere"));
    const fromProfile = normalizeTrack(user?.filiere);
    const next = fromUrl || fromProfile;
    if (!next) return;
    const timer = setTimeout(() => loadTrack(next), 0);
    return () => clearTimeout(timer);
  }, [user?.id, user?.filiere, pathname, loadTrack]);
}

export function CoursesProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { currentUser, isTeacher, isAdmin } = useAuth();
  const canPublishToCloud = isTeacher || isAdmin;
  const needsCoursesSync =
    Boolean(pathname?.startsWith("/eddams")) ||
    (Boolean(pathname?.startsWith("/dashboard-prof")) && canPublishToCloud);

  // ── Filière active ────────────────────────────────────────────────────────
  // Priorité : ?filiere= (URL) > filière du profil connecté > filière par défaut.
  // Tout le contenu exposé par ce contexte provient EXCLUSIVEMENT de cette filière.
  const [catalog, setCatalog] = useState<{
    track: TrackId;
    courses: ModuleCoursBlock[];
    order: ChapterOrderByLevel;
  }>(() => {
    const initial = readPreferredTrack(currentUser as { filiere?: string } | null);
    return {
      track: initial,
      courses: getCoursesDB(initial),
      order: getChapterOrderByLevel(initial),
    };
  });

  const trackId = catalog.track;
  const courses = catalog.courses;
  const chapterOrderByLevel = catalog.order;

  const instanceId = useId();

  /**
   * Bascule atomique de filière : catalogue + ordre de la NOUVELLE filière sont
   * installés dans le même état React. Aucune donnée de l'ancienne filière ne
   * survit au changement (isolation stricte à l'écran).
   */
  const loadTrack = useCallback(
    (track: TrackId, broadcast = true) => {
      setCatalog((prev) => {
        if (prev.track === track && prev.courses.length > 0) return prev;
        return {
          track,
          courses: getCoursesDB(track),
          order: getChapterOrderByLevel(track),
        };
      });
      if (broadcast && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent(TRACK_BINDING_EVENT, {
            detail: { track, source: instanceId },
          })
        );
      }
    },
    [instanceId]
  );

  const setTrackId = useCallback(
    (track: TrackId) => {
      if (track === trackId) return;
      // Mise à jour immédiate (aucun rendu intermédiaire avec l'ancienne filière)
      loadTrack(track, true);
    },
    [trackId, loadTrack]
  );

  // Plusieurs instances de <CoursesProvider> ne doivent pas rester désynchronisées :
  // toute autre instance écoute cet événement et applique la même filière (sans reboucler).
  useTrackBinding(loadTrack, instanceId);

  // Changement d'URL (?filiere=...) ou de compte connecté : on s'aligne sur la
  // filière demandée, dans une microtâche (jamais pendant le rendu du parent).
  useApplyPreferredTrack(loadTrack, currentUser as { filiere?: string } | null, pathname);

  // Chargement à la demande du mini-catalogue statique de LA filière active
  useEffect(() => {
    let cancelled = false;
    void ensureTrackCatalogLoaded(trackId).then((loaded) => {
      if (!cancelled && loaded.length > 0) {
        setCatalog((prev) =>
          prev.track === trackId
            ? {
                ...prev,
                courses: loaded,
                order: getChapterOrderByLevel(trackId),
              }
            : prev
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [trackId]);

  const setCourses = useCallback((next: ModuleCoursBlock[]) => {
    setCatalog((prev) => ({ ...prev, courses: next }));
  }, []);

  const setChapterOrderByLevel = useCallback((next: ChapterOrderByLevel) => {
    setCatalog((prev) => ({ ...prev, order: next }));
  }, []);

  const [cloudSync, setCloudSync] = useState<CloudSyncSnapshot>(() => getCloudSyncState());

  const lastPullTsRef = useRef<number>(0);
  const syncInFlightRef = useRef<boolean>(false);

  const refreshCourses = useCallback(() => {
    setCatalog({
      track: trackId,
      courses: getCoursesDB(trackId),
      order: getChapterOrderByLevel(trackId),
    });
  }, [trackId]);

  // Abonnement à l'état observable de synchronisation Cloud
  useEffect(() => {
    return subscribeCloudSyncState((snap) => {
      setCloudSync(snap);
    });
  }, []);

  const syncWithCloud = useCallback(
    async (options?: { pushLocal?: boolean }): Promise<SyncWithCloudResult> => {
      if (syncInFlightRef.current) {
        return { pushedChapters: 0, pushedSessions: 0, pushedExercises: 0, pushedFiches: 0 };
      }
      syncInFlightRef.current = true;
      let pushRes: SyncWithCloudResult = {
        pushedChapters: 0,
        pushedSessions: 0,
        pushedExercises: 0,
        pushedFiches: 0,
      };
      try {
        const shouldPush = options?.pushLocal ?? canPublishToCloud;
        if (shouldPush && canPublishToCloud) {
          pushRes = await pushLocalCoursesToSupabase(trackId);
        }
        const data = await syncCoursesFromSupabase(trackId);
        lastPullTsRef.current = Date.now();
        if (data && data.length > 0) {
          setCourses(data);
        }
        setChapterOrderByLevel(getChapterOrderByLevel(trackId));
        return pushRes;
      } finally {
        syncInFlightRef.current = false;
      }
    },
    [canPublishToCloud, trackId, setCourses, setChapterOrderByLevel]
  );

  // 1. Synchronisation initiale & à chaque changement de compte (uniquement sur les routes Cours / Dashboard)
  useEffect(() => {
    if (!needsCoursesSync) return;
    syncWithCloud({ pushLocal: canPublishToCloud });
  }, [needsCoursesSync, currentUser?.id, canPublishToCloud, syncWithCloud, trackId]);

  // 2. Re-synchronisation automatique au retour sur l'onglet (throttlée à 30s car Realtime gère le temps réel)
  useEffect(() => {
    if (typeof window === "undefined" || !needsCoursesSync) return;

    const triggerRefresh = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - lastPullTsRef.current < 30000) return;
      syncWithCloud({ pushLocal: false });
    };

    window.addEventListener("focus", triggerRefresh);
    document.addEventListener("visibilitychange", triggerRefresh);
    return () => {
      window.removeEventListener("focus", triggerRefresh);
      document.removeEventListener("visibilitychange", triggerRefresh);
    };
  }, [needsCoursesSync, syncWithCloud, trackId]);

  // 3. Abonnement Temps Réel Supabase (uniquement sur les routes Cours / Dashboard)
  useEffect(() => {
    if (!supabase || !needsCoursesSync) return;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const schedulePull = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        syncWithCloud({ pushLocal: false });
      }, 500);
    };

    const channel = supabase
      .channel(`prepasciences-courses-realtime:${trackId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "chapters", filter: `track_id=eq.${trackId}` }, schedulePull)
      .on("postgres_changes", { event: "*", schema: "public", table: "sessions", filter: `track_id=eq.${trackId}` }, schedulePull)
      .on("postgres_changes", { event: "*", schema: "public", table: "exercises", filter: `track_id=eq.${trackId}` }, schedulePull)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "exercise_corrections", filter: `track_id=eq.${trackId}` },
        schedulePull
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "fiches", filter: `track_id=eq.${trackId}` }, schedulePull)
      .subscribe();

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      supabase?.removeChannel(channel);
    };
  }, [needsCoursesSync, syncWithCloud, trackId]);

  const createSession = (
    moduleId: string,
    chapterId: string,
    session: {
      titre: string;
      sous?: string;
      videoUrl?: string;
      supportUrl?: string;
      supports?: SessionSupportItem[];
      isConcours?: boolean;
    }
  ) => {
    const res = addSessionToChapter(
      trackId,moduleId, chapterId, session);
    if (res) refreshCourses();
    return res;
  };

  const updateSession = (
    moduleId: string,
    chapterId: string,
    sessionId: string,
    updates: {
      titre?: string;
      sous?: string;
      videoUrl?: string;
      supportUrl?: string;
      supports?: SessionSupportItem[];
      isConcours?: boolean;
    }
  ) => {
    const res = updateSessionInChapter(
      trackId,moduleId, chapterId, sessionId, updates);
    if (res) refreshCourses();
    return res;
  };

  const deleteSession = (moduleId: string, chapterId: string, sessionId: string) => {
    const res = deleteSessionFromChapter(
      trackId,moduleId, chapterId, sessionId);
    if (res) refreshCourses();
    return res;
  };

  const removeVideo = (
    moduleId: string,
    chapterId: string,
    videoId: string,
    isConcours?: boolean
  ) => {
    const res = removeVideoFromChapter(
      trackId,moduleId, chapterId, videoId, isConcours);
    if (res) refreshCourses();
    return res;
  };

  const reorderVideos = (
    moduleId: string,
    chapterId: string,
    newOrder: string[],
    isConcours?: boolean
  ) => {
    const res = reorderChapterVideos(
      trackId,moduleId, chapterId, newOrder, isConcours);
    if (res) refreshCourses();
    return res;
  };

  const restoreVideos = (moduleId: string, chapterId: string, isConcours?: boolean) => {
    const res = restoreChapterVideos(
      trackId,moduleId, chapterId, isConcours);
    if (res) refreshCourses();
    return res;
  };

  const transferVideo = (
    sourceModuleId: string,
    sourceChapterId: string,
    targetModuleId: string,
    targetChapterId: string,
    videoData: {
      id: string;
      titre: string;
      sous?: string;
      video: string;
      support?: string;
      supports?: SessionSupportItem[];
      thumbnail?: string;
      isCustom?: boolean;
      badge?: string;
    },
    insertAt?: "start" | "end" | number,
    targetIsConcours?: boolean,
    sourceIsConcours?: boolean
  ) => {
    const res = transferVideoBetweenChapters(
      trackId,
      sourceModuleId,
      sourceChapterId,
      targetModuleId,
      targetChapterId,
      videoData,
      insertAt,
      targetIsConcours,
      sourceIsConcours
    );
    if (res) refreshCourses();
    return res;
  };

  const createExercise = (
    moduleId: string,
    chapterId: string,
    exercise: {
      titre: string;
      sous?: string;
      enonceUrl?: string;
      corriges: { titre: string; url: string; type?: "pdf" | "video" }[];
      videoUrl?: string;
    }
  ) => {
    const res = addExerciseToChapter(
      trackId,moduleId, chapterId, exercise);
    if (res) refreshCourses();
    return res;
  };

  const deleteExercise = (moduleId: string, chapterId: string, exerciseId: string) => {
    const res = deleteExerciseFromChapter(
      trackId,moduleId, chapterId, exerciseId);
    if (res) refreshCourses();
    return res;
  };

  const createFiche = (
    moduleId: string,
    chapterId: string,
    fiche: { titre: string; sous?: string; drivePdfUrl: string }
  ) => {
    const res = addFicheToChapter(
      trackId,moduleId, chapterId, fiche);
    if (res) refreshCourses();
    return res;
  };

  const updateFiche = (
    moduleId: string,
    chapterId: string,
    ficheId: string,
    updates: { titre?: string; sous?: string; url?: string }
  ) => {
    const res = updateFicheInChapter(
      trackId,moduleId, chapterId, ficheId, updates);
    if (res) refreshCourses();
    return res;
  };

  const deleteFiche = (moduleId: string, chapterId: string, ficheTitleOrId: string) => {
    const res = deleteFicheFromChapter(
      trackId,moduleId, chapterId, ficheTitleOrId);
    if (res) refreshCourses();
    return res;
  };

  const createBatchChapter = (
    moduleId: string,
    chapterData: { num: number; titre: string; description: string; badge?: string },
    documents: BatchDocumentEntry[]
  ) => {
    const res = addBatchChapter(
      trackId,moduleId, chapterData, documents);
    if (res) refreshCourses();
    return res;
  };

  const createModule = (moduleData: {
    id?: string;
    titre: string;
    icon?: string;
    description?: string;
    niveau?: "sup" | "spe";
  }) => {
    const res = addModule(
      trackId,moduleData);
    if (res) refreshCourses();
    return Boolean(res);
  };

  const editModule = (
    moduleId: string,
    updates: { titre?: string; icon?: string; description?: string }
  ) => {
    const res = updateModule(
      trackId,moduleId, updates);
    if (res) refreshCourses();
    return res;
  };

  const removeModule = (moduleId: string) => {
    const res = deleteModule(
      trackId,moduleId);
    if (res) refreshCourses();
    return res;
  };

  const createChapter = (
    moduleId: string,
    chapterData: {
      id?: string;
      num?: number;
      titre: string;
      description: string;
      badge?: string;
    }
  ): ChapitreItem | null => {
    const res = addChapterToModule(
      trackId,moduleId, chapterData);
    if (res) refreshCourses();
    return res;
  };

  const editChapter = (
    moduleId: string,
    chapterId: string,
    updates: { num?: number; titre?: string; description?: string; badge?: string }
  ) => {
    const res = updateChapter(
      trackId,moduleId, chapterId, updates);
    if (res) refreshCourses();
    return res;
  };

  const removeChapter = (moduleId: string, chapterId: string) => {
    const res = deleteChapter(
      trackId,moduleId, chapterId);
    if (res) refreshCourses();
    return res;
  };

  const reorderChapters = (niveau: "sup" | "spe", orderedChapterIds: string[]) => {
    const res = reorderChaptersForLevel(
      trackId,niveau, orderedChapterIds);
    if (res) refreshCourses();
    return res;
  };

  return (
    <CoursesContext.Provider
      value={{
        trackId,
        setTrackId,
        courses,
        chapterOrderByLevel,
        cloudSync,
        refreshCourses,
        reorderChapters,
        syncWithCloud,
        createSession,
        updateSession,
        deleteSession,
        removeVideo,
        reorderVideos,
        restoreVideos,
        transferVideo,
        createExercise,
        deleteExercise,
        createFiche,
        updateFiche,
        deleteFiche,
        createBatchChapter,
        createModule,
        editModule,
        removeModule,
        createChapter,
        editChapter,
        removeChapter,
      }}
    >
      {children}
    </CoursesContext.Provider>
  );
}

export function useCourses() {
  const context = useContext(CoursesContext);
  if (!context) {
    throw new Error("useCourses must be used within a CoursesProvider");
  }
  return context;
}
