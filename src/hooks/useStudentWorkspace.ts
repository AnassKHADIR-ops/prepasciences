"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TrackId } from "@/lib/tracks";
import { trackSlug } from "@/lib/tracks";
import {
  createEmptyChapterWorkspace,
  type MasteryLevel,
  type StudentChapterWorkspace,
  type WorkspaceSchemaMode,
  type WorkspaceStorageBackend,
} from "@/types/studentWorkspace";

export type WorkspaceSyncState = "idle" | "loading" | "saving" | "synced" | "local_only" | "error";

function localCacheKey(userEmail: string, trackId: TrackId): string {
  return `prepasciences_student_ws_v1:${userEmail.trim().toLowerCase()}:${trackSlug(trackId)}`;
}

function legacyNotionCheckKey(trackId: TrackId, chapterId: string): string {
  return `prepasciences_prog_check_v1:${trackSlug(trackId)}:${chapterId}`;
}

function readLegacyNotionChecks(trackId: TrackId, chapterId: string): string[] {
  if (typeof window === "undefined" || !chapterId) return [];
  try {
    const raw = localStorage.getItem(legacyNotionCheckKey(trackId, chapterId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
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
  const [schemaMode, setSchemaMode] = useState<WorkspaceSchemaMode>("upgraded");

  const workspacesRef = useRef(workspaces);
  useEffect(() => {
    workspacesRef.current = workspaces;
  }, [workspaces]);

  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Chargement initial + resynchronisation au changement de compte ou de filière
  useEffect(() => {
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
          schemaMode?: WorkspaceSchemaMode;
          workspaces?: Record<string, StudentChapterWorkspace>;
        };
        if (cancelled) return;
        if (json.storage) setStorageBackend(json.storage);
        if (json.schemaMode) setSchemaMode(json.schemaMode);

        const cloudMap = json.workspaces || {};
        const merged: Record<string, StudentChapterWorkspace> = { ...cached };
        for (const [chId, cloudWs] of Object.entries(cloudMap)) {
          const localWs = merged[chId];
          if (!localWs || (cloudWs.updatedAt || "") >= (localWs.updatedAt || "")) {
            merged[chId] = {
              ...cloudWs,
              isCompleted: Boolean(cloudWs.isCompleted),
              checkedNotions: Array.isArray(cloudWs.checkedNotions)
                ? cloudWs.checkedNotions
                : [],
              completedAt: cloudWs.completedAt ?? null,
            };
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
            isCompleted: Boolean(ws.isCompleted),
            checkedNotions: ws.checkedNotions ?? [],
            completedAt: ws.completedAt ?? null,
          }),
        });

        if (!res.ok) {
          setSyncState("error");
          return;
        }
        const json = (await res.json()) as {
          success?: boolean;
          storage?: WorkspaceStorageBackend;
          schemaMode?: WorkspaceSchemaMode;
        };
        if (json.storage) setStorageBackend(json.storage);
        if (json.schemaMode) setSchemaMode(json.schemaMode);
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
      const updatedRaw = updater(base);
      const updated: StudentChapterWorkspace = {
        ...updatedRaw,
        trackId,
        chapterId,
        isCompleted: Boolean(updatedRaw.isCompleted),
        checkedNotions: Array.isArray(updatedRaw.checkedNotions)
          ? updatedRaw.checkedNotions
          : [],
        completedAt: updatedRaw.completedAt ?? null,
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

  const toggleChapterCompleted = useCallback(
    (chapterId: string) => {
      if (!cleanEmail || !chapterId) return;
      const nowIso = new Date().toISOString();
      updateChapterWorkspace(chapterId, (cur) => {
        const nextDone = !cur.isCompleted;
        return {
          ...cur,
          isCompleted: nextDone,
          completedAt: nextDone ? nowIso : null,
        };
      });
    },
    [cleanEmail, updateChapterWorkspace]
  );

  const toggleNotionChecked = useCallback(
    (chapterId: string, notionKey: string) => {
      if (!cleanEmail || !chapterId || !notionKey) return;
      updateChapterWorkspace(chapterId, (cur) => {
        const existing =
          cur.checkedNotions && cur.checkedNotions.length > 0
            ? cur.checkedNotions
            : readLegacyNotionChecks(trackId, chapterId);
        const set = new Set(existing);
        if (set.has(notionKey)) set.delete(notionKey);
        else set.add(notionKey);
        const nextArr = [...set];
        try {
          localStorage.setItem(legacyNotionCheckKey(trackId, chapterId), JSON.stringify(nextArr));
        } catch {
          // Ignore storage error
        }
        return {
          ...cur,
          checkedNotions: nextArr,
        };
      });
    },
    [cleanEmail, trackId, updateChapterWorkspace]
  );

  const resetNotionChecks = useCallback(
    (chapterId: string) => {
      if (!cleanEmail || !chapterId) return;
      try {
        localStorage.removeItem(legacyNotionCheckKey(trackId, chapterId));
      } catch {
        // Ignore
      }
      updateChapterWorkspace(chapterId, (cur) => ({
        ...cur,
        checkedNotions: [],
      }));
    },
    [cleanEmail, trackId, updateChapterWorkspace]
  );

  const setChapterMastery = useCallback(
    (chapterId: string, masteryLevel: MasteryLevel) => {
      if (!cleanEmail || !chapterId) return;
      updateChapterWorkspace(chapterId, (cur) => ({
        ...cur,
        masteryLevel,
      }));
    },
    [cleanEmail, updateChapterWorkspace]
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
    schemaMode,
    isAuthenticatedForWorkspace: Boolean(cleanEmail),
    getChapterWorkspace,
    updateChapterWorkspace,
    toggleChapterCompleted,
    toggleNotionChecked,
    resetNotionChecks,
    setChapterMastery,
  };
}
