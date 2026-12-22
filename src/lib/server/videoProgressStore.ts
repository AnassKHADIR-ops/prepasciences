import { getServerSupabase } from "@/lib/server/supabaseAdmin";

const VIDEO_TABLE = "student_video_progress";
const FALLBACK_WORKSPACE_TABLE = "student_chapter_workspace";
const FALLBACK_TRACK_ID = "GLOBAL";
const FALLBACK_CHAPTER_ID = "__ps_video_progress__";

export interface VideoProgressRecord {
  videoKey: string;
  positionSec: number;
  durationSec: number;
  completed: boolean;
  title?: string;
  updatedAt: string;
}

export type VideoProgressMap = Record<string, VideoProgressRecord>;

// Repli mémoire si Supabase indisponible
const memoryByEmail = new Map<string, VideoProgressMap>();

// Mémorise si la table dédiée `student_video_progress` existe sur ce projet Supabase
let dedicatedTableExists: boolean | null = null;

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const code = (err.code || "").toUpperCase();
  const msg = (err.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export function sanitizeVideoKey(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/[^a-zA-Z0-9._:-]/g, "").slice(0, 120);
}

export function sanitizeSeconds(raw: unknown): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  // Plafond généreux (24h) pour éviter les valeurs aberrantes
  return Math.min(86400, Math.round(n * 100) / 100);
}

export function normalizeProgressRecord(raw: {
  videoKey: unknown;
  positionSec: unknown;
  durationSec: unknown;
  completed?: unknown;
  title?: unknown;
  updatedAt?: unknown;
}): VideoProgressRecord | null {
  const videoKey = sanitizeVideoKey(raw.videoKey);
  if (!videoKey) return null;
  const positionSec = sanitizeSeconds(raw.positionSec);
  const durationSec = sanitizeSeconds(raw.durationSec);
  const ratio = durationSec > 0 ? positionSec / durationSec : 0;
  const completed =
    Boolean(raw.completed) || (durationSec >= 15 && ratio >= 0.92);
  const title =
    typeof raw.title === "string" && raw.title.trim()
      ? raw.title.trim().slice(0, 180)
      : undefined;
  const updatedAt =
    typeof raw.updatedAt === "string" && raw.updatedAt.trim()
      ? raw.updatedAt.trim().slice(0, 40)
      : new Date().toISOString();

  return {
    videoKey,
    positionSec: completed && durationSec > 0 ? durationSec : positionSec,
    durationSec,
    completed,
    ...(title ? { title } : {}),
    updatedAt,
  };
}

function fallbackRowId(cleanEmail: string): string {
  return `${cleanEmail}::${FALLBACK_TRACK_ID}::${FALLBACK_CHAPTER_ID}`;
}

function parseFallbackItems(raw: unknown): VideoProgressMap {
  const map: VideoProgressMap = {};
  if (!Array.isArray(raw)) return map;
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const rec = normalizeProgressRecord({
      videoKey: obj.k ?? obj.videoKey,
      positionSec: obj.p ?? obj.positionSec,
      durationSec: obj.d ?? obj.durationSec,
      completed: obj.c ?? obj.completed,
      title: obj.t ?? obj.title,
      updatedAt: obj.u ?? obj.updatedAt,
    });
    if (rec) map[rec.videoKey] = rec;
  }
  return map;
}

function packFallbackItems(map: VideoProgressMap): unknown[] {
  // Limite aux 300 vidéos les plus récentes pour garder une ligne légère
  return Object.values(map)
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .slice(0, 300)
    .map((r) => ({
      k: r.videoKey,
      p: r.positionSec,
      d: r.durationSec,
      c: r.completed ? 1 : 0,
      u: r.updatedAt,
      ...(r.title ? { t: r.title } : {}),
    }));
}

export async function listVideoProgressCloud(userEmail: string): Promise<VideoProgressMap> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail) return {};

  const { client } = getServerSupabase();
  if (!client) {
    return memoryByEmail.get(cleanEmail) ?? {};
  }

  // 1. Table dédiée si disponible
  if (dedicatedTableExists !== false) {
    const { data, error } = await client
      .from(VIDEO_TABLE)
      .select("video_key, position_sec, duration_sec, completed, title, updated_at")
      .eq("user_email", cleanEmail)
      .order("updated_at", { ascending: false })
      .limit(500);

    if (!error && Array.isArray(data)) {
      dedicatedTableExists = true;
      const map: VideoProgressMap = {};
      for (const row of data as Array<{
        video_key: string;
        position_sec: number;
        duration_sec: number;
        completed: boolean;
        title?: string | null;
        updated_at?: string | null;
      }>) {
        const rec = normalizeProgressRecord({
          videoKey: row.video_key,
          positionSec: row.position_sec,
          durationSec: row.duration_sec,
          completed: row.completed,
          title: row.title,
          updatedAt: row.updated_at,
        });
        if (rec) map[rec.videoKey] = rec;
      }
      return map;
    }

    if (isMissingTableError(error)) {
      dedicatedTableExists = false;
    } else {
      console.warn("[VideoProgressStore] dedicated list failed:", error?.message);
    }
  }

  // 2. Repli transparent dans la ligne réservée de `student_chapter_workspace`
  const { data: fbData, error: fbErr } = await client
    .from(FALLBACK_WORKSPACE_TABLE)
    .select("items")
    .eq("id", fallbackRowId(cleanEmail))
    .maybeSingle();

  if (!fbErr && fbData) {
    return parseFallbackItems((fbData as { items?: unknown }).items);
  }

  if (fbErr && !isMissingTableError(fbErr)) {
    console.warn("[VideoProgressStore] fallback list failed:", fbErr.message);
  }
  return memoryByEmail.get(cleanEmail) ?? {};
}

export async function upsertVideoProgressCloud(params: {
  userEmail: string;
  userId?: string | null;
  videoKey: unknown;
  positionSec: unknown;
  durationSec: unknown;
  completed?: unknown;
  title?: unknown;
}): Promise<{ ok: boolean; record: VideoProgressRecord | null }> {
  const cleanEmail = params.userEmail.trim().toLowerCase();
  const record = normalizeProgressRecord({
    videoKey: params.videoKey,
    positionSec: params.positionSec,
    durationSec: params.durationSec,
    completed: params.completed,
    title: params.title,
    updatedAt: new Date().toISOString(),
  });

  if (!cleanEmail || !record) {
    return { ok: false, record: null };
  }

  const { client } = getServerSupabase();
  if (!client) {
    const existing = memoryByEmail.get(cleanEmail) ?? {};
    existing[record.videoKey] = record;
    memoryByEmail.set(cleanEmail, existing);
    return { ok: true, record };
  }

  // 1. Table dédiée
  if (dedicatedTableExists !== false) {
    const { error } = await client.from(VIDEO_TABLE).upsert(
      {
        id: `${cleanEmail}::${record.videoKey}`,
        user_id: params.userId || null,
        user_email: cleanEmail,
        video_key: record.videoKey,
        position_sec: record.positionSec,
        duration_sec: record.durationSec,
        completed: record.completed,
        title: record.title ?? null,
        updated_at: record.updatedAt,
      },
      { onConflict: "id" }
    );

    if (!error) {
      dedicatedTableExists = true;
      return { ok: true, record };
    }

    if (isMissingTableError(error)) {
      dedicatedTableExists = false;
    } else {
      console.warn("[VideoProgressStore] dedicated upsert failed:", error.message);
      return { ok: false, record };
    }
  }

  // 2. Repli transparent dans `student_chapter_workspace`
  const current = await listVideoProgressCloud(cleanEmail);
  current[record.videoKey] = record;
  const packed = packFallbackItems(current);

  const { error: fbErr } = await client.from(FALLBACK_WORKSPACE_TABLE).upsert(
    {
      id: fallbackRowId(cleanEmail),
      user_id: params.userId || null,
      user_email: cleanEmail,
      track_id: FALLBACK_TRACK_ID,
      chapter_id: FALLBACK_CHAPTER_ID,
      mastery_level: 0,
      items: packed,
      free_notes: "",
      updated_at: record.updatedAt,
    },
    { onConflict: "id" }
  );

  if (!fbErr) {
    return { ok: true, record };
  }

  const existingMem = memoryByEmail.get(cleanEmail) ?? {};
  existingMem[record.videoKey] = record;
  memoryByEmail.set(cleanEmail, existingMem);
  return { ok: isMissingTableError(fbErr), record };
}
