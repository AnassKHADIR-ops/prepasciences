"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TrackId } from "@/lib/tracks";
import { trackSlug } from "@/lib/tracks";
import {
  createEmptyChapterWorkspace,
  type StudentChapterWorkspace,
  type WorkspaceStorageBackend,
} from "@/types/studentWorkspace";

export type WorkspaceSyncState = "idle" | "loading" | "saving" | "synced" | "local_only" | "error";

function localCacheKey(userEmail: string, trackId: TrackId): string {
  return `prepasciences_student_ws_v1:${userEmail.trim().toLowerCase()}:${trackSlug(trackId)}`;
}

function readLocalCache(
  userEmail: string,
  trackId: TrackId
): Record<string, StudentChapterWorkspace> {
  if (typeof window === "undefined" || !userEmail) return {};
  try {
    const raw = localStorage.getItem(localCacheKey(userEmail, trackId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCache(
  userEmail: string,
  trackId: TrackId,
  data: Record<string, StudentChapterWorkspace>
): void {
  if (typeof window === "undefined" || !userEmail) return;
  try {
    localStorage.setItem(localCacheKey(userEmail, trackId), JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function useStudentWorkspace(trackId: TrackId, userEmail?: string | null) {
  const cleanEmail = (userEmail || "").trim().toLowerCase();
  const [workspaces, setWorkspaces] = useState<Record<string, StudentChapterWorkspace>>({});
  const [syncState, setSyncState] = useState<WorkspaceSyncState>("idle");
  const [storageBackend, setStorageBackend] = useState<WorkspaceStorageBackend>("supabase");

  const workspacesRef = useRef(workspaces);
  useEffect(() => {
    workspacesRef.current = workspaces;
  }, [workspaces]);

  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Chargement initial + resynchronisation au changement de compte ou de filière
  useEffect(() => {
    // Nettoyer les timers pendants d'un compte/filière précédent
    for (const t of timersRef.current.values()) clearTimeout(t);
    timersRef.current.clear();

    if (!cleanEmail) {
      const resetTimer = setTimeout(() => {
        setWorkspaces({});
        setSyncState("idle");
      }, 0);
      return () => clearTimeout(resetTimer);
    }

    const cached = readLocalCache(cleanEmail, trackId);
    let cancelled = false;

    const initTimer = setTimeout(() => {
      if (cancelled) return;
      setWorkspaces(cached);
      setSyncState("loading");
    }, 0);

    (async () => {
      try {
        const res = await fetch(
          `/api/student/workspace?track=${encodeURIComponent(trackId)}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }
        );
        if (cancelled) return;
        if (!res.ok) {
          setSyncState(Object.keys(cached).length > 0 ? "local_only" : "idle");
          return;
        }
        const json = (await res.json()) as {
          success?: boolean;
          storage?: WorkspaceStorageBackend;
          workspaces?: Record<string, StudentChapterWorkspace>;
        };
        if (cancelled) return;
        if (json.storage) setStorageBackend(json.storage);

        const cloudMap = json.workspaces || {};
        // Fusion intelligente : la version la plus récente gagne si des modifications locales
        // ont été faites hors ligne, tout en priorisant les données Supabase existantes.
        const merged: Record<string, StudentChapterWorkspace> = { ...cached };
        for (const [chId, cloudWs] of Object.entries(cloudMap)) {
          const localWs = merged[chId];
          if (!localWs || (cloudWs.updatedAt || "") >= (localWs.updatedAt || "")) {
            merged[chId] = cloudWs;
          }
        }
        setWorkspaces(merged);
        writeLocalCache(cleanEmail, trackId, merged);
        setSyncState(json.storage === "supabase" ? "synced" : "local_only");
      } catch {
        if (!cancelled) {
          setSyncState("local_only");
        }
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
    };
  }, [cleanEmail, trackId]);

  const persistChapterToCloud = useCallback(
    async (ws: StudentChapterWorkspace) => {
      if (!cleanEmail) return;
      setSyncState("saving");
      try {
        const res = await fetch("/api/student/workspace", {
          method: "PUT",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackId: ws.trackId,
            chapterId: ws.chapterId,
            masteryLevel: ws.masteryLevel,
            items: ws.items,
            freeNotes: ws.freeNotes,
          }),
        });

        if (!res.ok) {
          setSyncState("error");
          return;
        }
        const json = (await res.json()) as {
          success?: boolean;
          storage?: WorkspaceStorageBackend;
        };
        if (json.storage) setStorageBackend(json.storage);
        setSyncState(json.storage === "supabase" ? "synced" : "local_only");
      } catch {
        setSyncState("error");
      }
    },
    [cleanEmail]
  );

  const updateChapterWorkspace = useCallback(
    (
      chapterId: string,
      updater: (current: StudentChapterWorkspace) => StudentChapterWorkspace,
      options?: { debounceMs?: number }
    ) => {
      if (!cleanEmail || !chapterId) return;

      const base =
        workspacesRef.current[chapterId] ?? createEmptyChapterWorkspace(trackId, chapterId);
      const updated: StudentChapterWorkspace = {
        ...updater(base),
        trackId,
        chapterId,
        updatedAt: new Date().toISOString(),
      };

      const nextMap = {
        ...workspacesRef.current,
        [chapterId]: updated,
      };
      workspacesRef.current = nextMap;
      setWorkspaces(nextMap);
      writeLocalCache(cleanEmail, trackId, nextMap);

      const existingTimer = timersRef.current.get(chapterId);
      if (existingTimer) clearTimeout(existingTimer);

      const delay = options?.debounceMs ?? 0;
      if (delay > 0) {
        setSyncState("saving");
        const timer = setTimeout(() => {
          timersRef.current.delete(chapterId);
          void persistChapterToCloud(updated);
        }, delay);
        timersRef.current.set(chapterId, timer);
      } else {
        void persistChapterToCloud(updated);
      }
    },
    [cleanEmail, trackId, persistChapterToCloud]
  );

  const getChapterWorkspace = useCallback(
    (chapterId: string): StudentChapterWorkspace => {
      return workspaces[chapterId] ?? createEmptyChapterWorkspace(trackId, chapterId);
    },
    [workspaces, trackId]
  );

  return {
    workspaces,
    syncState,
    storageBackend,
    isAuthenticatedForWorkspace: Boolean(cleanEmail),
    getChapterWorkspace,
    updateChapterWorkspace,
  };
}
