"use client";

import { useSyncExternalStore } from "react";
import { extractYouTubeId } from "@/lib/driveUtils";
import { deobfuscateVideoToken } from "@/lib/videoSecurity";

export interface VideoProgressEntry {
  videoKey: string;
  positionSec: number;
  durationSec: number;
  completed: boolean;
  title?: string;
  updatedAt: string;
}

export type VideoProgressDict = Record<string, VideoProgressEntry>;

const MIN_RESUME_SEC = 10;
const COMPLETE_RATIO = 0.92;
const MIN_REMAINING_FOR_RESUME = 15;

let activeUserEmail = "";
let hydratedForEmail: string | null = null;
let store: VideoProgressDict = {};
const listeners = new Set<() => void>();
const cloudTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const fn of listeners) fn();
}

function storageKey(email: string): string {
  const clean = email.trim().toLowerCase();
  return `prepasciences_video_progress_v1:${clean || "guest"}`;
}

function readLocal(email: string): VideoProgressDict {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(storageKey(email));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as VideoProgressDict) : {};
  } catch {
    return {};
  }
}

function writeLocal(email: string, data: VideoProgressDict): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(email), JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function simpleHash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) {
    h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

/**
 * Calcule une clé canonique stable pour une vidéo (indépendante de la rubrique
 * Cours / Vidéothèque / Concours et du chiffrement `ps_tok_`).
 */
export function getVideoKey(rawUrlOrToken: string | null | undefined): string {
  if (!rawUrlOrToken) return "";
  const resolved = deobfuscateVideoToken(rawUrlOrToken).trim();
  if (!resolved) return "";
  const ytId = extractYouTubeId(resolved);
  if (ytId) return `yt:${ytId}`;
  return `url:${simpleHash(resolved)}`;
}

export function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function getProgressPercent(entry: VideoProgressEntry | null | undefined): number {
  if (!entry) return 0;
  if (entry.completed) return 100;
  if (entry.durationSec <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((entry.positionSec / entry.durationSec) * 100)));
}

/**
 * Retourne la seconde à laquelle reprendre la lecture, ou 0 si la vidéo est
 * nouvelle, au tout début, ou déjà terminée.
 */
export function getResumeSeconds(entry: VideoProgressEntry | null | undefined): number {
  if (!entry || entry.completed) return 0;
  if (entry.positionSec < MIN_RESUME_SEC) return 0;
  if (entry.durationSec > 0) {
    const ratio = entry.positionSec / entry.durationSec;
    const remaining = entry.durationSec - entry.positionSec;
    if (ratio >= COMPLETE_RATIO || remaining < MIN_REMAINING_FOR_RESUME) return 0;
  }
  return Math.floor(entry.positionSec);
}

/**
 * Charge l'historique vidéo local + cloud pour l'utilisateur courant (appelé une fois
 * à la connexion / ouverture de la plateforme, silencieusement).
 */
export async function syncVideoProgressForUser(email?: string | null): Promise<void> {
  if (typeof window === "undefined") return;
  const cleanEmail = (email || "").trim().toLowerCase();

  if (activeUserEmail !== cleanEmail) {
    activeUserEmail = cleanEmail;
    store = readLocal(cleanEmail);
    emit();
  } else if (Object.keys(store).length === 0) {
    const local = readLocal(cleanEmail);
    if (Object.keys(local).length > 0) {
      store = local;
      emit();
    }
  }

  if (!cleanEmail || hydratedForEmail === cleanEmail) return;
  hydratedForEmail = cleanEmail;

  try {
    const res = await fetch("/api/student/video-progress", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return;
    const json = (await res.json()) as {
      success?: boolean;
      progress?: VideoProgressDict;
    };
    if (activeUserEmail !== cleanEmail) return;
    const cloudMap = json.progress || {};
    const merged: VideoProgressDict = { ...store };
    let changed = false;
    for (const [k, cloudEntry] of Object.entries(cloudMap)) {
      const localEntry = merged[k];
      if (!localEntry || (cloudEntry.updatedAt || "") >= (localEntry.updatedAt || "")) {
        merged[k] = cloudEntry;
        changed = true;
      }
    }
    if (changed) {
      store = merged;
      writeLocal(cleanEmail, merged);
      emit();
    }
  } catch {
    // Repli local silencieux
  }
}

function sendCloudUpdate(entry: VideoProgressEntry, useBeacon = false): void {
  if (typeof window === "undefined" || !activeUserEmail) return;
  const payload = JSON.stringify({
    videoKey: entry.videoKey,
    positionSec: entry.positionSec,
    durationSec: entry.durationSec,
    completed: entry.completed,
    ...(entry.title ? { title: entry.title } : {}),
  });

  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/student/video-progress", blob);
      return;
    } catch {
      // Fall back to fetch
    }
  }

  void fetch("/api/student/video-progress", {
    method: "PUT",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: useBeacon,
  }).catch(() => {
    // Silent automatic fallback
  });
}

export function getVideoProgressByUrl(rawUrlOrToken: string | null | undefined): VideoProgressEntry | null {
  const key = getVideoKey(rawUrlOrToken);
  if (!key) return null;
  if (typeof window !== "undefined" && Object.keys(store).length === 0) {
    store = readLocal(activeUserEmail);
  }
  return store[key] ?? null;
}

/**
 * Enregistre la position de lecture de l'étudiant (instantanément en local +
 * synchronisation silencieuse côté serveur).
 */
export function saveVideoProgress(params: {
  url: string;
  positionSec: number;
  durationSec: number;
  completed?: boolean;
  title?: string;
  immediate?: boolean;
  useBeacon?: boolean;
}): void {
  if (typeof window === "undefined") return;
  const videoKey = getVideoKey(params.url);
  if (!videoKey) return;

  const pos = Number.isFinite(params.positionSec) ? Math.max(0, Math.round(params.positionSec * 10) / 10) : 0;
  const dur = Number.isFinite(params.durationSec) ? Math.max(0, Math.round(params.durationSec * 10) / 10) : 0;
  const ratio = dur > 0 ? pos / dur : 0;
  const completed = Boolean(params.completed) || (dur >= 15 && ratio >= COMPLETE_RATIO);

  // Ne pas écraser une progression existante par 0s au tout début du chargement
  const prev = store[videoKey];
  if (!completed && pos < 2 && prev && prev.positionSec >= MIN_RESUME_SEC && !params.immediate) {
    return;
  }

  const entry: VideoProgressEntry = {
    videoKey,
    positionSec: completed && dur > 0 ? dur : pos,
    durationSec: dur > 0 ? dur : prev?.durationSec ?? 0,
    completed,
    title: params.title?.trim().slice(0, 180) || prev?.title,
    updatedAt: new Date().toISOString(),
  };

  store = { ...store, [videoKey]: entry };
  writeLocal(activeUserEmail, store);
  emit();

  if (!activeUserEmail) return;

  const existingTimer = cloudTimers.get(videoKey);
  if (existingTimer) clearTimeout(existingTimer);

  if (params.immediate || params.useBeacon || completed) {
    cloudTimers.delete(videoKey);
    sendCloudUpdate(entry, Boolean(params.useBeacon));
  } else {
    const timer = setTimeout(() => {
      cloudTimers.delete(videoKey);
      sendCloudUpdate(entry, false);
    }, 2500);
    cloudTimers.set(videoKey, timer);
  }
}

export function resetVideoProgress(url: string, durationSec = 0, title?: string): void {
  saveVideoProgress({
    url,
    positionSec: 0,
    durationSec,
    completed: false,
    title,
    immediate: true,
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Hook réactif qui suit l'avancement d'une vidéo donnée (0 re-render inutile). */
export function useVideoProgress(rawUrlOrToken: string | null | undefined): VideoProgressEntry | null {
  const key = getVideoKey(rawUrlOrToken);
  return useSyncExternalStore(
    subscribe,
    () => (key ? store[key] ?? null : null),
    () => null
  );
}
