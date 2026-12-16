/**
 * Persistance SERVEUR du contenu des cours, strictement scopée par filière.
 *
 * Toutes les écritures de contenu (dashboard professeur) passent désormais par
 * `/api/content` : le navigateur n'écrit plus jamais directement dans Supabase.
 * Cette bibliothèque est le seul endroit qui touche les tables de contenu côté
 * serveur, et chaque requête porte sur `track_id = <filière autorisée>`.
 *
 * Isolation : un professeur ne peut écrire que dans les filières auxquelles il
 * est rattaché (`teacher_tracks`, ou son profil `filiere`). Une requête visant
 * une autre filière est rejetée AVANT d'atteindre la base.
 */
import { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import { isServerAdminEmail, parseServerNotes } from "@/lib/server/authSecurity";
import { isTrackId, type TrackId } from "@/lib/tracks";
import type { UserProfile } from "@/types/auth";

/** Métadonnées de synchronisation d'une filière (tombstones, ordres, modules). */
export type ContentCloudMeta = Record<string, unknown>;

export const CONTENT_TABLES = [
  "chapters",
  "sessions",
  "exercises",
  "exercise_corrections",
  "fiches",
] as const;

export type ContentTable = (typeof CONTENT_TABLES)[number];

// Tables système (méta de synchronisation, boîte prof) : jamais exposées comme
// contenu pédagogique.
const SYSTEM_MODULE_IDS = new Set(["__meta__", "__ps_inbox__", "__ps_threads__"]);

export function getContentClient(): SupabaseClient {
  const { client } = getServerSupabase();
  if (!client) throw new Error("Supabase non configuré côté serveur.");
  return client;
}

// ── Autorisation ─────────────────────────────────────────────────────────

/**
 * Filières qu'un professeur peut éditer. Un administrateur édite toutes les
 * filières ; un professeur uniquement les siennes (teacher_tracks, à défaut la
 * filière de son profil).
 */
export async function allowedTracksFor(user: UserProfile): Promise<TrackId[]> {
  if (user.role === "admin" || isServerAdminEmail(user.email)) {
    return ["MP", "PSI", "TSI", "PC", "PT"];
  }

  const allowed = new Set<TrackId>();
  if (isTrackId(user.filiere)) allowed.add(user.filiere);

  const client = getServerSupabase().client;
  if (client) {
    const { data, error } = await client
      .from("teacher_tracks")
      .select("track_id")
      .eq("teacher_email", user.email.toLowerCase());
    if (!error && Array.isArray(data)) {
      for (const row of data as { track_id?: string }[]) {
        if (isTrackId(row.track_id)) allowed.add(row.track_id);
      }
    }
  }

  return [...allowed];
}

export async function canWriteTrack(user: UserProfile, trackId: TrackId): Promise<boolean> {
  const allowed = await allowedTracksFor(user);
  return allowed.includes(trackId);
}

// ── Mutation de contenu ──────────────────────────────────────────────────

export interface ContentMutation {
  trackId: TrackId;
  table: ContentTable;
  op: "upsert" | "delete";
  /** Lignes à écrire (upsert) — `track_id` est imposé par le serveur. */
  rows?: Record<string, unknown>[];
  /** Suppression : identifiants ciblés DANS la filière. */
  ids?: string[];
  /** Colonne de filtrage pour la suppression (`id`, `chapter_id`, `exercise_id`). */
  key?: string;
  /** Clé de conflit composite ; `track_id` toujours ajouté. */
  onConflict?: string;
}

export interface ContentMutationResult {
  table: ContentTable;
  written: number;
  deleted: number;
}

/** Nettoie une ligne client : jamais de `track_id` fourni par l'appelant. */
function sanitizeRow(row: Record<string, unknown>): Record<string, unknown> {
  const copy: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (key === "track_id") continue;
    if (value === undefined) continue;
    copy[key] = value;
  }
  return copy;
}

export async function applyContentMutation(
  user: UserProfile,
  mutation: ContentMutation
): Promise<ContentMutationResult> {
  const { trackId, table, op } = mutation;

  if (!isTrackId(trackId)) {
    throw new Error(`Filière invalide : ${String(trackId)}`);
  }
  if (!CONTENT_TABLES.includes(table)) {
    throw new Error(`Table de contenu inconnue : ${String(table)}`);
  }
  if (!(await canWriteTrack(user, trackId))) {
    throw new Error(`Vous n'êtes pas autorisé à modifier la filière ${trackId}.`);
  }

  const client = getContentClient();
  const result: ContentMutationResult = { table, written: 0, deleted: 0 };

  if (op === "upsert") {
    const rows = (mutation.rows || [])
      .map(sanitizeRow)
      .map((row): Record<string, unknown> => ({ ...row, track_id: trackId }))
      // Une ligne système ne peut exister que pour SA filière
      .filter((row) => typeof row.id === "string" && (row.id as string).length > 0);

    if (rows.length === 0) return result;

    const conflictCols = mutation.onConflict
      ? mutation.onConflict
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
      : ["id"];
    if (!conflictCols.includes("track_id")) {
      conflictCols.push("track_id");
    }
    const onConflict = Array.from(new Set(conflictCols)).join(",");

    const { error } = await client.from(table).upsert(rows, { onConflict });
    if (error) throw new Error(`${table} : ${error.message}`);
    result.written = rows.length;
    return result;
  }

  const ids = (mutation.ids || []).filter((id): id is string => typeof id === "string" && id.length > 0);
  if (ids.length === 0) return result;

  const key = mutation.key && /^[a-z_]+$/.test(mutation.key) ? mutation.key : "id";
  const { error } = await client.from(table).delete().eq("track_id", trackId).in(key, ids);
  if (error) throw new Error(`${table} : ${error.message}`);
  result.deleted = ids.length;
  return result;
}

// ── Méta de synchronisation (tombstones, ordres) par filière ──────────────

export function metaChapterId(trackId: TrackId): string {
  return `__ps_meta__:${slugOf(trackId)}`;
}

function slugOf(trackId: TrackId): string {
  return trackId === "MP" ? "mp" : trackId.toLowerCase();
}

export async function fetchCloudMeta(trackId: TrackId): Promise<Record<string, unknown>> {
  const client = getContentClient();
  const { data, error } = await client
    .from("chapters")
    .select("description")
    .eq("track_id", trackId)
    .eq("id", metaChapterId(trackId))
    .maybeSingle();
  if (error) throw new Error(`Métadonnées ${trackId} : ${error.message}`);
  const raw = (data as { description?: string } | null)?.description;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function mergeCloudMeta(
  trackId: TrackId,
  patch: ContentCloudMeta
): Promise<void> {
  const client = getContentClient();
  const current = await fetchCloudMeta(trackId);
  const merged = { ...current, ...patch, updatedAt: new Date().toISOString() };
  const { error } = await client.from("chapters").upsert(
    [
      {
        id: metaChapterId(trackId),
        track_id: trackId,
        module_id: "__meta__",
        num: -1,
        titre: "__sync_meta__",
        description: JSON.stringify(merged),
        badge: "system",
      },
    ],
    { onConflict: "id,track_id" }
  );
  if (error) throw new Error(`Sauvegarde métadonnées ${trackId} : ${error.message}`);
}

// ── Index de contenu exposé à l'agent IA (lecture seule) ─────────────────

export interface ContentIndexSession {
  id: string;
  titre: string;
  kind: "session" | "td" | "fiche";
  hasPdf: boolean;
  hasVideo: boolean;
  corrigesPdf: number;
  /** URL Drive du document principal (recherche de pages côté serveur, jamais exposée). */
  url?: string;
  corrigeUrl?: string;
}

export interface ContentIndexChapter {
  id: string;
  moduleId: string;
  titre: string;
  description: string;
  badge: string;
  num: number;
  items: ContentIndexSession[];
}

export interface ContentIndexModule {
  id: string;
  titre: string;
  chapitres: ContentIndexChapter[];
}

const CONTENT_INDEX_TTL_MS = 5 * 60 * 1000;
const contentIndexCache = new Map<TrackId, { at: number; modules: ContentIndexModule[] }>();
let warnedContentIndexFailure = false;

/**
 * Catalogue COMPLET de la filière (chapitres + séances + TD + corrigés +
 * fiches) pour que l'agent IA puisse orienter précisément l'étudiant.
 */
export async function getTrackContentIndex(trackId: TrackId): Promise<ContentIndexModule[]> {
  const cached = contentIndexCache.get(trackId);
  if (cached && Date.now() - cached.at < CONTENT_INDEX_TTL_MS) return cached.modules;

  const client = getServerSupabase().client;
  if (!client) return [];

  const [chaptersRes, sessionsRes, exercisesRes, correctionsRes, fichesRes] = await Promise.all([
    client.from("chapters").select("*").eq("track_id", trackId),
    client.from("sessions").select("*").eq("track_id", trackId),
    client.from("exercises").select("*").eq("track_id", trackId),
    client.from("exercise_corrections").select("*").eq("track_id", trackId),
    client.from("fiches").select("*").eq("track_id", trackId),
  ]);

  const failed = [chaptersRes, sessionsRes, exercisesRes, correctionsRes, fichesRes].find(
    (r) => r.error
  );
  if (failed) {
    // Base pas encore migrée (colonne `track_id` absente) ou indisponible :
    // on ne casse jamais l'agent IA, l'appelant se rabat sur les bundles.
    if (process.env.NODE_ENV !== "production" && !warnedContentIndexFailure) {
      warnedContentIndexFailure = true;
      console.warn(
        "[contentSync] Index de contenu indisponible (migration `supabase_migration_tracks.sql` appliquée ?) :",
        failed.error?.message
      );
    }
    return [];
  }

  type Row = Record<string, unknown>;
  const rowsOf = (res: { data: unknown }): Row[] => (Array.isArray(res.data) ? (res.data as Row[]) : []);

  const correctionsByExercise = new Map<string, Row[]>();
  for (const co of rowsOf(correctionsRes)) {
    const exId = String(co.exercise_id || "");
    if (!exId) continue;
    correctionsByExercise.set(exId, [...(correctionsByExercise.get(exId) || []), co]);
  }

  const itemsByChapter = new Map<string, ContentIndexSession[]>();
  const pushItem = (chapterId: string, item: ContentIndexSession) => {
    itemsByChapter.set(chapterId, [...(itemsByChapter.get(chapterId) || []), item]);
  };

  for (const s of rowsOf(sessionsRes)) {
    pushItem(String(s.chapter_id || ""), {
      id: String(s.id || ""),
      titre: String(s.titre || "Séance"),
      kind: "session",
      hasPdf: Boolean(s.support_url),
      hasVideo: Boolean(s.video_url),
      corrigesPdf: 0,
      url: s.support_url ? String(s.support_url) : undefined,
    });
  }

  for (const e of rowsOf(exercisesRes)) {
    const corriges = correctionsByExercise.get(String(e.id || "")) || [];
    pushItem(String(e.chapter_id || ""), {
      id: String(e.id || ""),
      titre: String(e.titre || "TD"),
      kind: "td",
      hasPdf: Boolean(e.enonce_url),
      hasVideo: Boolean(e.video_url),
      corrigesPdf: corriges.filter((c) => c.url).length,
      url: e.enonce_url ? String(e.enonce_url) : undefined,
      corrigeUrl: corriges.find((c) => c.url)?.url ? String(corriges.find((c) => c.url)!.url) : undefined,
    });
  }

  for (const f of rowsOf(fichesRes)) {
    pushItem(String(f.chapter_id || ""), {
      id: String(f.id || ""),
      titre: String(f.titre || "Fiche"),
      kind: "fiche",
      hasPdf: Boolean(f.url),
      hasVideo: false,
      corrigesPdf: 0,
      url: f.url ? String(f.url) : undefined,
    });
  }

  const modulesById = new Map<string, ContentIndexModule>();
  for (const c of rowsOf(chaptersRes)) {
    const chapterId = String(c.id || "");
    if (!chapterId || chapterId.startsWith("__ps_meta__")) continue;
    const moduleId = String(c.module_id || "");
    if (SYSTEM_MODULE_IDS.has(moduleId)) continue;

    const module = modulesById.get(moduleId) || {
      id: moduleId,
      titre: String(c.badge || moduleId),
      chapitres: [],
    };
    module.chapitres.push({
      id: chapterId,
      moduleId,
      titre: String(c.titre || ""),
      description: String(c.description || ""),
      badge: String(c.badge || ""),
      num: Number(c.num || 0),
      items: itemsByChapter.get(chapterId) || [],
    });
    modulesById.set(moduleId, module);
  }

  const modules = [...modulesById.values()].map((m) => ({
    ...m,
    chapitres: m.chapitres.sort((a, b) => a.num - b.num),
  }));

  contentIndexCache.set(trackId, { at: Date.now(), modules });
  return modules;
}

/** Le profil est-il actif (donc autorisé à utiliser la plateforme) ? */
export function isActiveUser(user: UserProfile | null): boolean {
  if (!user) return false;
  if (user.role === "admin" || user.role === "teacher") return true;
  return user.status === "active" || parseServerNotes(user.notes).deleted === false;
}
