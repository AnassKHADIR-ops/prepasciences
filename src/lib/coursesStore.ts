"use client";

import {
  ModuleCoursBlock,
  ChapitreItem,
  CourseSession,
  CourseExercise,
  CourseFiche,
  CorrigeItem,
  BatchDocumentEntry,
  SessionSupportItem,
} from "@/types/courses";
import {
  getLoadedStaticModules,
  loadStaticTrackModules,
} from "@/data/tracks/loader";

/** Charge à la demande le mini-catalogue statique de LA filière active (code-splitting). */
export async function ensureTrackCatalogLoaded(trackId: TrackId): Promise<ModuleCoursBlock[]> {
  await loadStaticTrackModules(trackId);
  return getCoursesDB(trackId);
}
import { DEFAULT_TRACK, type TrackId, trackSlug } from "@/lib/tracks";
import { postContentMutations } from "@/lib/contentClient";
import { getDriveImageUrls, getYoutubeThumbnail } from "./driveUtils";
import { migrateCoursesDriveUrls } from "./legacyDriveIdMap";
import { supabase } from "./supabase";

// ── Isolation par filière ────────────────────────────────────────────────────
// Chaque filière dispose de son propre cache, de sa propre méta Cloud et de ses
// propres lignes Supabase (colonne `track_id`). Aucune ressource n'est partagée.
const LEGACY_COURSES_STORAGE_KEY = "prepasciences_courses_db_v8";
const COURSES_STORAGE_PREFIX = "prepasciences_courses_db_v9";
const DELETED_META_PREFIX = "prepasciences_deleted_meta_v1";
const CHAPTER_ORDER_PREFIX = "prepasciences_chapter_order_v2";
const LEGACY_CHAPTER_ORDER_KEY = "prepasciences_chapter_order_v1";

const SYNC_META_MODULE_ID = "__meta__";

function coursesStorageKey(trackId: TrackId): string {
  return `${COURSES_STORAGE_PREFIX}:${trackSlug(trackId)}`;
}

function deletedMetaStorageKey(trackId: TrackId): string {
  return `${DELETED_META_PREFIX}:${trackSlug(trackId)}`;
}

function chapterOrderStorageKey(trackId: TrackId): string {
  return `${CHAPTER_ORDER_PREFIX}:${trackSlug(trackId)}`;
}

interface LocalTombstones {
  modules: string[];
  chapters: string[];
  sessions: string[];
  exercises: string[];
  fiches: string[];
}

function readLocalTombstones(trackId: TrackId): LocalTombstones {
  const empty: LocalTombstones = { modules: [], chapters: [], sessions: [], exercises: [], fiches: [] };
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(deletedMetaStorageKey(trackId));
    if (!raw) return empty;
    const p = JSON.parse(raw) as Partial<LocalTombstones>;
    return {
      modules: Array.isArray(p.modules) ? p.modules : [],
      chapters: Array.isArray(p.chapters) ? p.chapters : [],
      sessions: Array.isArray(p.sessions) ? p.sessions : [],
      exercises: Array.isArray(p.exercises) ? p.exercises : [],
      fiches: Array.isArray(p.fiches) ? p.fiches : [],
    };
  } catch {
    return empty;
  }
}

function saveLocalTombstones(trackId: TrackId, tombstones: LocalTombstones): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(deletedMetaStorageKey(trackId), JSON.stringify(tombstones));
  } catch {
    // Ignore quota errors
  }
}

function recordLocalTombstone(trackId: TrackId, kind: keyof LocalTombstones, id: string): void {
  if (!id || typeof window === "undefined") return;
  const cur = readLocalTombstones(trackId);
  if (!cur[kind].includes(id)) {
    cur[kind] = [...cur[kind], id];
    saveLocalTombstones(trackId, cur);
  }
}

function clearLocalTombstone(trackId: TrackId, kind: keyof LocalTombstones, id: string): void {
  if (!id || typeof window === "undefined") return;
  const cur = readLocalTombstones(trackId);
  if (cur[kind].includes(id)) {
    cur[kind] = cur[kind].filter((x) => x !== id);
    saveLocalTombstones(trackId, cur);
  }
}

function getLocalDeletedSets(trackId: TrackId) {
  const t = readLocalTombstones(trackId);
  return {
    modules: new Set(t.modules),
    chapters: new Set(t.chapters),
    sessions: new Set(t.sessions),
    exercises: new Set(t.exercises),
    fiches: new Set(t.fiches),
  };
}

/** Une ligne de métadonnées par filière (tombstones, ordre, modules custom…). */
function syncMetaChapterId(trackId: TrackId): string {
  return `__ps_meta__:${trackSlug(trackId)}`;
}

/** Filière concernée par l'opération de synchronisation en cours. */
let activeSyncTrack: TrackId = DEFAULT_TRACK;

/**
 * Accès à une table de contenu TOUJOURS restreint à la filière `trackId`.
 *
 * - `select("*")` est automatiquement transformé en `select("*").eq("track_id", trackId)`
 * - `upsert(rows)`, `delete()`, `eq()` sont également filtrés/étiquetés.
 *
 * Ainsi aucune requête écrite dans le code métier ne peut lire ou modifier le
 * contenu d'une autre filière : l'isolation est garantie à la source.
 */
function withTrack<T extends Record<string, unknown>>(row: T, trackId: TrackId): T {
  return { ...row, track_id: trackId };
}

/**
 * Accès LECTURE à une table de contenu, toujours restreint à `trackId`.
 *
 * Les ÉCRITURES ne passent plus par Supabase depuis le navigateur : elles sont
 * envoyées à `/api/content` (session professeur vérifiée, filière contrôlée).
 */
function trackTable(
  table: "chapters" | "sessions" | "exercises" | "exercise_corrections" | "fiches",
  trackId: TrackId
): any {
  if (!supabase) throw new Error("Supabase non configuré");

  // Le typage générique de PostgREST ne peut pas être rendu « scopé » sans
  // réécrire des dizaines de types : on n'utilise le cast qu'ICI, point d'entrée
  // unique, pour que tout le reste du fichier conserve ses types d'origine.
  const base = supabase.from(table) as any;

  const scopedSelect = () => base.select("*").eq("track_id", trackId) as any;

  const proxy: any = {
    select: () => scopedSelect(),
    // Toute écriture directe depuis le navigateur est refusée : elle doit
    // passer par la route serveur (voir contentClient / /api/content).
    insert: () => denyBrowserWrite(),
    update: () => denyBrowserWrite(),
    upsert: () => denyBrowserWrite(),
    delete: () => denyBrowserWrite(),
  };

  return proxy;
}

function denyBrowserWrite(): never {
  throw new Error(
    "Écriture directe interdite : les modifications de contenu passent par /api/content."
  );
}

/** Écriture sécurisée côté serveur (session + filière) depuis le store local. */
async function secureWrite(
  trackId: TrackId,
  table: "chapters" | "sessions" | "exercises" | "exercise_corrections" | "fiches",
  rows: Record<string, unknown>[],
  options?: { onConflict?: string }
): Promise<{ error: { message: string } | null }> {
  const onConflict = options?.onConflict
    ? options.onConflict.split(",").filter((c) => c.trim() && c.trim() !== "track_id").join(",")
    : "id";
  const res = await postContentMutations([
    { trackId, table, op: "upsert", rows, onConflict },
  ]);
  return { error: res.success ? null : { message: res.error || "Écriture refusée." } };
}

/** Suppression sécurisée côté serveur, toujours limitée à la filière `trackId`. */
async function secureDelete(
  trackId: TrackId,
  table: "chapters" | "sessions" | "exercises" | "exercise_corrections" | "fiches",
  key: "id" | "chapter_id" | "exercise_id" | "module_id" | "titre",
  values: string[]
): Promise<{ error: { message: string } | null }> {
  const res = await postContentMutations([
    { trackId, table, op: "delete", key, ids: values },
  ]);
  return { error: res.success ? null : { message: res.error || "Suppression refusée." } };
}

interface CloudRow {
  id: string;
  chapter_id: string;
  exercise_id: string;
  module_id: string;
  description: string;
  num: number;
  titre: string;
  sous?: string;
  support_url?: string;
  video_url?: string;
  enonce_url?: string;
  url?: string;
  type?: string;
  badge?: string;
  created_at?: string;
}

export type ChapterOrderByLevel = Partial<Record<"sup" | "spe", string[]>>;

export type CloudSyncStatus = "idle" | "syncing" | "synced" | "offline" | "error";

export interface CloudSyncSnapshot {
  status: CloudSyncStatus;
  lastSyncedAt: string | null;
  lastError: string | null;
  pendingWrites: number;
  lastRecoveredCount: number;
}

interface CloudModuleMeta {
  id: string;
  titre: string;
  icon: string;
  description: string;
  niveau?: "sup" | "spe";
}

interface CloudChapterMeta {
  niveau?: "sup" | "spe";
  videoOrder?: string[];
  concoursVideoOrder?: string[];
  hiddenVideoIds?: string[];
  hiddenConcoursVideoIds?: string[];
}

interface CloudSessionMeta {
  supports?: SessionSupportItem[];
  isConcours?: boolean;
  badge?: string;
  thumbnail?: string;
  orderIndex?: number;
}

interface CoursesCloudMeta {
  version: number;
  updatedAt: string;
  customModules: Record<string, CloudModuleMeta>;
  deletedModuleIds: string[];
  deletedChapterIds: string[];
  deletedSessionIds: string[];
  deletedExerciseIds: string[];
  deletedFicheIds: string[];
  chapterMeta: Record<string, CloudChapterMeta>;
  sessionMeta: Record<string, CloudSessionMeta>;
  chapterOrderByLevel?: ChapterOrderByLevel;
}

function createEmptyCloudMeta(): CoursesCloudMeta {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    customModules: {},
    deletedModuleIds: [],
    deletedChapterIds: [],
    deletedSessionIds: [],
    deletedExerciseIds: [],
    deletedFicheIds: [],
    chapterMeta: {},
    sessionMeta: {},
    chapterOrderByLevel: {},
  };
}

function parseCloudMeta(raw?: string | null): CoursesCloudMeta {
  const empty = createEmptyCloudMeta();
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return empty;
    const rawOrder = parsed.chapterOrderByLevel && typeof parsed.chapterOrderByLevel === "object"
      ? parsed.chapterOrderByLevel
      : {};
    const chapterOrderByLevel: ChapterOrderByLevel = {};
    if (Array.isArray(rawOrder.sup)) chapterOrderByLevel.sup = rawOrder.sup.filter((x: unknown) => typeof x === "string");
    if (Array.isArray(rawOrder.spe)) chapterOrderByLevel.spe = rawOrder.spe.filter((x: unknown) => typeof x === "string");
    return {
      version: typeof parsed.version === "number" ? parsed.version : 1,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : empty.updatedAt,
      customModules: parsed.customModules && typeof parsed.customModules === "object" ? parsed.customModules : {},
      deletedModuleIds: Array.isArray(parsed.deletedModuleIds) ? parsed.deletedModuleIds : [],
      deletedChapterIds: Array.isArray(parsed.deletedChapterIds) ? parsed.deletedChapterIds : [],
      deletedSessionIds: Array.isArray(parsed.deletedSessionIds) ? parsed.deletedSessionIds : [],
      deletedExerciseIds: Array.isArray(parsed.deletedExerciseIds) ? parsed.deletedExerciseIds : [],
      deletedFicheIds: Array.isArray(parsed.deletedFicheIds) ? parsed.deletedFicheIds : [],
      chapterMeta: parsed.chapterMeta && typeof parsed.chapterMeta === "object" ? parsed.chapterMeta : {},
      sessionMeta: parsed.sessionMeta && typeof parsed.sessionMeta === "object" ? parsed.sessionMeta : {},
      chapterOrderByLevel,
    };
  } catch {
    return empty;
  }
}

function cloneStaticCourses(trackId: TrackId): ModuleCoursBlock[] {
  // `getLoadedStaticModules` renvoie le catalogue de LA filière (copie profonde).
  return JSON.parse(JSON.stringify(getLoadedStaticModules(trackId))) as ModuleCoursBlock[];
}

function addUnique(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

function removeItem(list: string[], id: string): string[] {
  return list.filter((x) => x !== id);
}

// ── État observable de synchronisation Cloud + File d'écriture séquentielle FIFO ──
let syncSnapshot: CloudSyncSnapshot = {
  status: supabase ? "idle" : "offline",
  lastSyncedAt: null,
  lastError: supabase ? null : "Variables Supabase non configurées sur cet environnement.",
  pendingWrites: 0,
  lastRecoveredCount: 0,
};

const syncListeners = new Set<(snap: CloudSyncSnapshot) => void>();

function emitSyncState(patch: Partial<CloudSyncSnapshot>): void {
  syncSnapshot = { ...syncSnapshot, ...patch };
  syncListeners.forEach((fn) => {
    try {
      fn(syncSnapshot);
    } catch {
      // Ignore listener errors
    }
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabase);
}

export function getCloudSyncState(): CloudSyncSnapshot {
  return syncSnapshot;
}

export function subscribeCloudSyncState(listener: (snap: CloudSyncSnapshot) => void): () => void {
  syncListeners.add(listener);
  listener(syncSnapshot);
  return () => {
    syncListeners.delete(listener);
  };
}

// File d'exécution séquentielle pour éviter toute condition de concurrence entre
// création de chapitre, ajout de séance, réordonnancement et mise à jour des métadonnées.
let writeQueue: Promise<void> = Promise.resolve();

function enqueueCloudWrite(
  trackId: TrackId,
  label: string,
  task: () => Promise<void>
): Promise<boolean> {
  if (!supabase) {
    emitSyncState({
      status: "offline",
      lastError: "Connexion Supabase indisponible (modification enregistrée uniquement en local).",
    });
    return Promise.resolve(false);
  }

  emitSyncState({
    status: "syncing",
    pendingWrites: syncSnapshot.pendingWrites + 1,
    lastError: null,
  });

  let ok = false;
  const run = async () => {
    try {
      await task();
      ok = true;
      const remaining = Math.max(0, syncSnapshot.pendingWrites - 1);
      emitSyncState({
        status: remaining > 0 ? "syncing" : "synced",
        pendingWrites: remaining,
        lastSyncedAt: new Date().toISOString(),
        lastError: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : String(err);
      console.error(`[Supabase Sync Error - ${label}]:`, err);
      const remaining = Math.max(0, syncSnapshot.pendingWrites - 1);
      emitSyncState({
        status: "error",
        pendingWrites: remaining,
        lastError: `${label} : ${message}`,
      });
    }
  };

  writeQueue = writeQueue.then(run, run);
  return writeQueue.then(() => ok);
}

// ── Helpers Bas Niveau Supabase (Toujours avec UPSERT + Garanties FK) ──
// ⚠ Toutes les lectures/écritures portent sur LA FILIÈRE `trackId` uniquement.
async function fetchCloudMetaFromSupabase(trackId: TrackId): Promise<CoursesCloudMeta> {
  if (!supabase) return createEmptyCloudMeta();
  const { data, error } = await supabase
    .from("chapters")
    .select("description")
    .eq("track_id", trackId)
    .eq("id", syncMetaChapterId(trackId))
    .maybeSingle();
  if (error) {
    throw new Error(`Lecture métadonnées Cloud impossible: ${error.message}`);
  }
  return parseCloudMeta((data as CloudRow | null)?.description);
}

async function mutateCloudMeta(
  trackId: TrackId,
  mutator: (meta: CoursesCloudMeta) => void
): Promise<void> {
  if (!supabase) return;
  const meta = await fetchCloudMetaFromSupabase(trackId);
  mutator(meta);
  meta.updatedAt = new Date().toISOString();

  const { error } = await secureWrite(trackId, "chapters", 
    [
      {
        id: syncMetaChapterId(trackId),
        module_id: SYNC_META_MODULE_ID,
        num: -1,
        titre: "__sync_meta__",
        description: JSON.stringify(meta),
        badge: "system",
      },
    ],
    { onConflict: "track_id,id" }
  );
  if (error) {
    throw new Error(`Sauvegarde métadonnées Cloud impossible: ${error.message}`);
  }
}

async function ensureChapterInSupabase(
  trackId: TrackId,
  moduleId: string,
  chapter: ChapitreItem
): Promise<void> {
  if (!supabase) return;
  const { error } = await secureWrite(trackId, "chapters", 
    [
      {
        id: chapter.id,
        module_id: moduleId,
        num: typeof chapter.num === "number" && !Number.isNaN(chapter.num) ? chapter.num : 1,
        titre: chapter.titre || "Chapitre",
        description: chapter.description || "",
        badge: chapter.badge || "",
      },
    ],
    { onConflict: "track_id,id" }
  );
  if (error) {
    throw new Error(`Impossible d'enregistrer le chapitre « ${chapter.titre} » : ${error.message}`);
  }
}

function findModuleAndChapter(
  data: ModuleCoursBlock[],
  moduleId: string,
  chapterId: string
): { moduleItem?: ModuleCoursBlock; chapter?: ChapitreItem } {
  const exactMod = data.find((m) => m.id === moduleId);
  const exactChap = exactMod?.chapitres.find((c) => c.id === chapterId);
  if (exactMod && exactChap) {
    return { moduleItem: exactMod, chapter: exactChap };
  }
  for (const m of data) {
    const c = m.chapitres.find((ch) => ch.id === chapterId);
    if (c) return { moduleItem: m, chapter: c };
  }
  return { moduleItem: exactMod, chapter: undefined };
}

function resolveSessionThumbnail(
  videoUrl?: string | null,
  supportUrl?: string | null,
  fallback?: string
): string | undefined {
  if (videoUrl && videoUrl.trim() !== "") {
    const yt = getYoutubeThumbnail(videoUrl);
    if (yt) return yt;
  }
  if (fallback && fallback.trim() !== "") return fallback;
  if (supportUrl && supportUrl.trim() !== "") {
    return getDriveImageUrls(supportUrl)[0];
  }
  return undefined;
}

/**
 * Anciens IDs de fiches statiques qui pointaient en doublon vers le polycopié de cours
 * (retirés pour laisser l'espace Résumé vide tant qu'aucun vrai résumé n'est ajouté).
 * Toute fiche réelle ajoutée par le professeur (id `fiche-<timestamp>-...`) est préservée.
 */
const REMOVED_LEGACY_COURSE_AS_FICHE_IDS = new Set<string>([
  "fiche-elec-sup-poly",
  "fiche-elec-sup-resume",
  "fiche-elec-ponts",
  "fiche-elec-transitoires",
  "fiche-elec-rsf",
  "fiche-elec-filtrage",
  "fiche-elec-aop",
  "fiche-thermo-equilibre",
  "fiche-thermo-statique",
  "fiche-thermo-1er",
  "fiche-thermo-2nd",
  "fiche-thermo-machines",
  "fiche-thermo-phase",
  "fiche-meca-cinematique",
  "fiche-meca-dynamique",
  "fiche-meca-energie",
  "fiche-meca-osc",
  "fiche-meca-moment",
  "fiche-meca-centrales",
  "fiche-meca-ref",
  "fiche-optique-lois",
  "fiche-optique-lentilles",
  "fiche-em-sup-gauss",
  "fiche-em-sup-ampere",
  "fiche-elec-spe-poly",
  "fiche-elec-spe-num",
  "fiche-em-spe-poly",
  "fiche-em-spe-maxwell",
  "fiche-optique-spe",
  "fiche-thermo-spe",
  "fiche-ondes-spe",
  "fiche-quantique-spe",
  "fiche-fluides-spe",
]);

/**
 * Fusion additive non destructive : injecte dans un cache localStorage existant (v8)
 * les nouveaux modules, chapitres, polycopiés officiels, TDs officiels (+ corrigés) ou
 * exercices séparés (ex-sep-*) ajoutés au catalogue statique sans jamais écraser ni
 * supprimer les ajouts locaux du professeur, et retire les anciennes fiches statiques
 * qui dupliquaient le polycopié de cours.
 */
function mergeStaticCatalogAdditions(
  trackId: TrackId,
  cached: ModuleCoursBlock[],
  deletedSets?: {
    modules?: Set<string>;
    chapters?: Set<string>;
    sessions?: Set<string>;
    exercises?: Set<string>;
    fiches?: Set<string>;
  }
): {
  data: ModuleCoursBlock[];
  changed: boolean;
} {
  let changed = false;
  const result: ModuleCoursBlock[] = cached.map((m) => ({
    ...m,
    chapitres: (m.chapitres || []).map((c) => {
      const origFiches = c.fiches || [];
      const cleanedFiches = origFiches.filter(
        (f) => !f.id || !REMOVED_LEGACY_COURSE_AS_FICHE_IDS.has(f.id)
      );
      if (cleanedFiches.length !== origFiches.length) {
        changed = true;
      }
      return {
        ...c,
        cours: [...(c.cours || [])],
        fiches: cleanedFiches,
        tds: [...(c.tds || [])],
      };
    }),
  }));

  for (const staticMod of getLoadedStaticModules(trackId)) {
    if (deletedSets?.modules?.has(staticMod.id)) continue;
    const targetMod = result.find((m) => m.id === staticMod.id);
    if (!targetMod) {
      result.push(JSON.parse(JSON.stringify(staticMod)));
      changed = true;
      continue;
    }

    for (const staticChap of staticMod.chapitres) {
      if (deletedSets?.chapters?.has(staticChap.id)) continue;
      const targetChap = targetMod.chapitres.find((c) => c.id === staticChap.id);
      if (!targetChap) {
        targetMod.chapitres.push(JSON.parse(JSON.stringify(staticChap)));
        changed = true;
        continue;
      }

      // 1. Injecter les nouveaux polycopiés officiels statiques (supports PDF sans vidéo)
      // sans jamais ressusciter une séance supprimée dans CETTE filière.
      const existingSessionIds = new Set((targetChap.cours || []).map((s) => s.id));
      const hiddenInChapter = new Set(targetChap.hiddenVideoIds || []);
      for (const staticSess of staticChap.cours || []) {
        if (
          staticSess.id &&
          !staticSess.video &&
          staticSess.support &&
          !existingSessionIds.has(staticSess.id) &&
          !deletedSets?.sessions?.has(staticSess.id) &&
          !hiddenInChapter.has(staticSess.id)
        ) {
          targetChap.cours.push(JSON.parse(JSON.stringify(staticSess)));
          existingSessionIds.add(staticSess.id);
          changed = true;
        }
      }

      // 1b. Injecter les fiches de résumé statiques (découpées par chapitre) sans ressusciter
      // celles supprimées par le professeur dans CETTE filière.
      if (!targetChap.fiches) targetChap.fiches = [];
      const existingFicheIds = new Set(
        targetChap.fiches.flatMap((f) => [f.id || "", f.titre || "", f.url || ""]).filter(Boolean)
      );
      for (const staticFiche of staticChap.fiches || []) {
        const fId = staticFiche.id || "";
        if (
          (fId && deletedSets?.fiches?.has(fId)) ||
          (staticFiche.titre && deletedSets?.fiches?.has(staticFiche.titre))
        ) {
          continue;
        }
        if (
          (fId && existingFicheIds.has(fId)) ||
          (staticFiche.url && existingFicheIds.has(staticFiche.url))
        ) {
          continue;
        }
        targetChap.fiches.push(JSON.parse(JSON.stringify(staticFiche)));
        if (fId) existingFicheIds.add(fId);
        if (staticFiche.url) existingFicheIds.add(staticFiche.url);
        changed = true;
      }

      // 2. Injecter les nouveaux TDs officiels / exercices séparés et compléter les corrigés manquants
      const existingTdById = new Map((targetChap.tds || []).map((t) => [t.id, t]));
      for (const staticTd of staticChap.tds || []) {
        if (!staticTd.id) continue;
        if (deletedSets?.exercises?.has(staticTd.id)) continue;

        const existing = existingTdById.get(staticTd.id);
        if (existing) {
          // Remplacer l'ancien placeholder d'énoncé de td-meca-osc par le vrai TD Oscillateur.pdf
          if (
            staticTd.id === "td-meca-osc" &&
            existing.enonce?.includes("1SvhBN53D6Yw_1mZkax1b5HjbTM9JU-eW") &&
            staticTd.enonce &&
            existing.enonce !== staticTd.enonce
          ) {
            existing.enonce = staticTd.enonce;
            if (staticTd.sous) existing.sous = staticTd.sous;
            changed = true;
          }
          // Compléter les corrigés nouvellement publiés pour un TD statique sans corrigé
          const hasCorriges =
            Boolean(existing.correction) ||
            (Array.isArray(existing.corriges) && existing.corriges.length > 0);
          if (!hasCorriges && staticTd.corriges && staticTd.corriges.length > 0) {
            existing.correction = staticTd.correction || staticTd.corriges[0].url;
            existing.corriges = JSON.parse(JSON.stringify(staticTd.corriges));
            changed = true;
          }
          continue;
        }

        const clonedTd = JSON.parse(JSON.stringify(staticTd));
        if (staticTd.id.startsWith("ex-sep-")) {
          targetChap.tds.push(clonedTd);
        } else {
          // Placer les TDs officiels du professeur avant les exercices séparés (ex-sep-*)
          const firstSepIdx = targetChap.tds.findIndex((t) => t.id?.startsWith("ex-sep-"));
          if (firstSepIdx >= 0) {
            targetChap.tds.splice(firstSepIdx, 0, clonedTd);
          } else {
            targetChap.tds.push(clonedTd);
          }
        }
        existingTdById.set(staticTd.id, clonedTd);
        changed = true;
      }
    }
  }

  return { data: result, changed };
}

// ── Stockage Local (Cache rapide navigateur) — UN PAR FILIÈRE ──
/**
 * Catalogue de la filière `trackId`.
 *
 * - Clé dédiée `prepasciences_courses_db_v9:<slug>` : deux filières ne peuvent
 *   pas se marcher dessus.
 * - Héritage : la première filière ouverte importe l'ancien cache global v8
 *   (contenu saisi avant l'isolation), puis chaque filière part de son propre
 *   catalogue statique. Aucune autre filière n'est alimentée par ce cache.
 */
export function getCoursesDB(trackId: TrackId): ModuleCoursBlock[] {
  if (typeof window === "undefined") return getLoadedStaticModules(trackId);
  const key = coursesStorageKey(trackId);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = importLegacyCacheForTrack(trackId);
      if (seeded.length > 0) {
        localStorage.setItem(key, JSON.stringify(seeded));
      }
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getLoadedStaticModules(trackId);
    }
    const { data: merged, changed: catChanged } = mergeStaticCatalogAdditions(
      trackId,
      parsed,
      getLocalDeletedSets(trackId)
    );
    if (catChanged) {
      localStorage.setItem(key, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return getLoadedStaticModules(trackId);
  }
}

export function saveCoursesDB(trackId: TrackId, data: ModuleCoursBlock[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(coursesStorageKey(trackId), JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

/** Cache v8 global (avant isolation) absorbé par la première filière consultée. */
function importLegacyCacheForTrack(trackId: TrackId): ModuleCoursBlock[] {
  const staticData = getLoadedStaticModules(trackId);
  if (staticData.length === 0) return [];
  try {
    const legacyRaw = localStorage.getItem(LEGACY_COURSES_STORAGE_KEY);
    if (!legacyRaw) return staticData;

    const legacy = JSON.parse(legacyRaw);
    if (!Array.isArray(legacy) || legacy.length === 0) return staticData;

    // On ne conserve que les chapitres qui appartiennent réellement à la filière.
    const allowed = new Set<string>();
    staticData.forEach((m) => (m.chapitres || []).forEach((c) => allowed.add(c.id)));

    const filtered = legacy
      .map((mod: ModuleCoursBlock) => ({
        ...mod,
        chapitres: (mod.chapitres || []).filter((c) => allowed.has(c.id)),
      }))
      .filter((mod: ModuleCoursBlock) => (mod.chapitres || []).length > 0);

    const { data: migrated } = migrateCoursesDriveUrls(filtered);
    return mergeStaticCatalogAdditions(trackId, migrated).data;
  } catch {
    return staticData;
  }
}

/** Supprime le cache local d'une filière (utile en cas de réinitialisation). */
export function resetCoursesCache(trackId: TrackId): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(coursesStorageKey(trackId));
  localStorage.removeItem(deletedMetaStorageKey(trackId));
  localStorage.removeItem(chapterOrderStorageKey(trackId));
}

// ── 1. Ajout d'une Séance Vidéo / Support à un Chapitre ──
export function addSessionToChapter(
  trackId: TrackId,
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
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter) return false;

  const actualModuleId = moduleItem.id;
  const cleanSupports: SessionSupportItem[] = (session.supports || [])
    .filter((s) => s.url && s.url.trim() !== "")
    .map((s, idx) => ({
      id: s.id || `supp-${Date.now()}-${idx}`,
      titre: s.titre?.trim() || `Support PDF ${idx + 1}`,
      url: s.url.trim(),
    }));

  const primarySupport =
    cleanSupports.length > 0 ? cleanSupports[0].url : session.supportUrl?.trim() || undefined;

  const newSession: CourseSession = {
    id: `sess-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    titre: session.titre.trim(),
    sous:
      session.sous?.trim() ||
      (session.isConcours ? "Extrait de Concours CPGE" : "Séance de cours & Replay"),
    video: session.videoUrl?.trim() || undefined,
    support: primarySupport,
    supports: cleanSupports,
    thumbnail: resolveSessionThumbnail(session.videoUrl, primarySupport),
    isConcours: session.isConcours,
  };

  chapter.cours = [newSession, ...(chapter.cours || [])];
  if (chapter.videoOrder && !session.isConcours) {
    chapter.videoOrder = [newSession.id!, ...chapter.videoOrder];
  } else if (chapter.concoursVideoOrder && session.isConcours) {
    chapter.concoursVideoOrder = [newSession.id!, ...chapter.concoursVideoOrder];
  }

  saveCoursesDB(trackId, data);

  const chapterSnapshot: ChapitreItem = { ...chapter };
  const sessionSnapshot: CourseSession = { ...newSession };
  const currentVideoOrder = chapter.videoOrder ? [...chapter.videoOrder] : undefined;
  const currentConcoursOrder = chapter.concoursVideoOrder ? [...chapter.concoursVideoOrder] : undefined;

  enqueueCloudWrite(trackId, `Ajout séance « ${sessionSnapshot.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, actualModuleId, chapterSnapshot);
    const { error } = await secureWrite(trackId, "sessions", 
      [
        {
          id: sessionSnapshot.id,
          chapter_id: chapterSnapshot.id,
          titre: sessionSnapshot.titre,
          sous: sessionSnapshot.sous || null,
          support_url: sessionSnapshot.support || null,
          video_url: sessionSnapshot.video || null,
        },
      ],
      { onConflict: "track_id,id" }
    );
    if (error) throw new Error(error.message);

    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedChapterIds = removeItem(meta.deletedChapterIds, chapterSnapshot.id);
      meta.deletedSessionIds = removeItem(meta.deletedSessionIds, sessionSnapshot.id!);
      meta.sessionMeta[sessionSnapshot.id!] = {
        supports: sessionSnapshot.supports && sessionSnapshot.supports.length > 0 ? sessionSnapshot.supports : undefined,
        isConcours: sessionSnapshot.isConcours || undefined,
        badge: sessionSnapshot.badge || undefined,
        thumbnail: sessionSnapshot.thumbnail || undefined,
      };
      meta.chapterMeta[chapterSnapshot.id] = {
        ...meta.chapterMeta[chapterSnapshot.id],
        niveau: chapterSnapshot.niveau || moduleItem.niveau,
        ...(currentVideoOrder ? { videoOrder: currentVideoOrder } : {}),
        ...(currentConcoursOrder ? { concoursVideoOrder: currentConcoursOrder } : {}),
      };
    });
  });

  return true;
}

// ── 2. Ajout d'un TD / Exercice avec MULTI-CORRIGÉS ──
export function addExerciseToChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  exercise: {
    titre: string;
    sous?: string;
    enonceUrl?: string;
    corriges: { titre: string; url: string; type?: "pdf" | "video" }[];
    videoUrl?: string;
  }
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter) return false;

  const actualModuleId = moduleItem.id;
  const ts = Date.now();
  const corrigesItems: CorrigeItem[] = (exercise.corriges || [])
    .filter((c) => c.url && c.url.trim() !== "")
    .map((c, idx) => ({
      id: `corr-${ts}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      titre: c.titre.trim() || `Corrigé ${idx + 1}`,
      url: c.url.trim(),
      type: c.type || (c.url.includes("youtube.com") || c.url.includes("youtu.be") ? "video" : "pdf"),
    }));

  const newExercise: CourseExercise = {
    id: `td-${ts}-${Math.random().toString(36).substring(2, 5)}`,
    titre: exercise.titre.trim(),
    sous: exercise.sous?.trim() || "",
    enonce: exercise.enonceUrl?.trim() || undefined,
    correction: corrigesItems.length > 0 ? corrigesItems[0].url : undefined,
    corriges: corrigesItems,
    video: exercise.videoUrl?.trim() || undefined,
  };

  chapter.tds = [...(chapter.tds || []), newExercise];
  saveCoursesDB(trackId, data);

  const chapterSnapshot: ChapitreItem = { ...chapter };
  const exerciseSnapshot: CourseExercise = { ...newExercise };

  enqueueCloudWrite(trackId, `Ajout TD « ${exerciseSnapshot.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, actualModuleId, chapterSnapshot);
    const { error: exErr } = await secureWrite(trackId, "exercises", 
      [
        {
          id: exerciseSnapshot.id,
          chapter_id: chapterSnapshot.id,
          titre: exerciseSnapshot.titre,
          sous: exerciseSnapshot.sous || null,
          enonce_url: exerciseSnapshot.enonce || null,
          video_url: exerciseSnapshot.video || null,
        },
      ],
      { onConflict: "track_id,id" }
    );
    if (exErr) throw new Error(exErr.message);

    if (corrigesItems.length > 0) {
      const corrs = corrigesItems.map((c: any) => ({
        id: c.id,
        exercise_id: exerciseSnapshot.id,
        titre: c.titre,
        url: c.url,
        type: c.type || "pdf",
      }));
      const { error: cErr } = await secureWrite(
        trackId,
        "exercise_corrections",
        corrs,
        { onConflict: "track_id,id" }
      );
      if (cErr) throw new Error(cErr.message);
    }

    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedChapterIds = removeItem(meta.deletedChapterIds, chapterSnapshot.id);
      meta.deletedExerciseIds = removeItem(meta.deletedExerciseIds, exerciseSnapshot.id!);
    });
  });

  return true;
}

// ── 3. Ajout d'une Fiche de Synthèse ──
export function addFicheToChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  fiche: {
    titre: string;
    sous?: string;
    drivePdfUrl: string;
  }
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter) return false;

  const actualModuleId = moduleItem.id;
  const newFiche: CourseFiche = {
    id: `fiche-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    titre: fiche.titre.trim(),
    sous: fiche.sous?.trim() || "Fiche de méthode & formulaire",
    url: fiche.drivePdfUrl.trim(),
    thumbnail: getDriveImageUrls(fiche.drivePdfUrl)[0],
  };

  chapter.fiches = [...(chapter.fiches || []), newFiche];
  saveCoursesDB(trackId, data);

  const chapterSnapshot: ChapitreItem = { ...chapter };
  const ficheSnapshot: CourseFiche = { ...newFiche };

  enqueueCloudWrite(trackId, `Ajout fiche « ${ficheSnapshot.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, actualModuleId, chapterSnapshot);
    const { error } = await secureWrite(trackId, "fiches", 
      [
        {
          id: ficheSnapshot.id,
          chapter_id: chapterSnapshot.id,
          titre: ficheSnapshot.titre,
          sous: ficheSnapshot.sous || null,
          url: ficheSnapshot.url,
        },
      ],
      { onConflict: "track_id,id" }
    );
    if (error) throw new Error(error.message);

    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedChapterIds = removeItem(meta.deletedChapterIds, chapterSnapshot.id);
      meta.deletedFicheIds = removeItem(meta.deletedFicheIds, ficheSnapshot.id!);
    });
  });

  return true;
}

// ── 4. IMPORTATION EN MASSE D'UN CHAPITRE ENTIER (BATCH MULTI-DOCS DRIVE) ──
export function addBatchChapter(
  trackId: TrackId,
  moduleId: string,
  chapterData: {
    num: number;
    titre: string;
    description: string;
    badge?: string;
  },
  documents: BatchDocumentEntry[]
): boolean {
  const data = getCoursesDB(trackId);
  let moduleItem = data.find((m) => m.id === moduleId);
  let createdNewModule = false;

  if (!moduleItem) {
    moduleItem = {
      id: moduleId,
      titre: moduleId.toUpperCase(),
      icon: "📚",
      description: "Module de physique-chimie CPGE",
      niveau: moduleId.includes("sup") ? "sup" : "spe",
      chapitres: [],
    };
    data.push(moduleItem);
    createdNewModule = true;
  }

  const ts = Date.now();
  const chapterId = `${moduleId}-ch${ts}`;
  const coursList: CourseSession[] = [];
  const tdsList: CourseExercise[] = [];
  const fichesList: CourseFiche[] = [];

  documents.forEach((doc, idx) => {
    if (!doc.titre || doc.titre.trim() === "") return;

    if (doc.type === "session") {
      coursList.push({
        id: `batch-sess-${ts}-${idx}`,
        titre: doc.titre.trim(),
        sous: "Séance théorique & Replay",
        support: doc.driveSupportUrl?.trim() || undefined,
        video: doc.videoUrl?.trim() || undefined,
        thumbnail: resolveSessionThumbnail(doc.videoUrl, doc.driveSupportUrl),
      });
    } else if (doc.type === "td") {
      const corriges: CorrigeItem[] = [];
      if (doc.driveCorrigeUrl1 && doc.driveCorrigeUrl1.trim()) {
        corriges.push({
          id: `corr-1-${ts}-${idx}`,
          titre: doc.corrige1Title?.trim() || "Corrigé officiel rédigé",
          url: doc.driveCorrigeUrl1.trim(),
          type: "pdf",
        });
      }
      if (doc.driveCorrigeUrl2 && doc.driveCorrigeUrl2.trim()) {
        corriges.push({
          id: `corr-2-${ts}-${idx}`,
          titre: doc.corrige2Title?.trim() || "Corrigé méthode 2 / Alternative",
          url: doc.driveCorrigeUrl2.trim(),
          type: "pdf",
        });
      }

      tdsList.push({
        id: `batch-td-${ts}-${idx}`,
        titre: doc.titre.trim(),
        sous: "Exercices d'application concours",
        enonce: doc.driveSupportUrl?.trim() || undefined,
        correction: corriges.length > 0 ? corriges[0].url : undefined,
        corriges,
        video: doc.videoUrl?.trim() || undefined,
      });
    } else if (doc.type === "fiche") {
      if (doc.driveSupportUrl && doc.driveSupportUrl.trim()) {
        fichesList.push({
          id: `batch-fiche-${ts}-${idx}`,
          titre: doc.titre.trim(),
          sous: "Fiche formulaire & réflexes",
          url: doc.driveSupportUrl.trim(),
          thumbnail: getDriveImageUrls(doc.driveSupportUrl)[0],
        });
      }
    }
  });

  const newChapter: ChapitreItem = {
    id: chapterId,
    moduleId,
    num: chapterData.num || moduleItem.chapitres.length + 1,
    titre: chapterData.titre.trim(),
    description: chapterData.description.trim(),
    badge: chapterData.badge?.trim() || "Nouveau Chapitre MP*",
    niveau: moduleItem.niveau,
    moduleName: moduleItem.titre,
    cours: coursList,
    tds: tdsList,
    fiches: fichesList,
  };

  moduleItem.chapitres.push(newChapter);
  saveCoursesDB(trackId, data);

  const moduleSnapshot = { ...moduleItem };

  // Synchronisation séquentielle garantie : Chapitre d'abord (await), puis enfants !
  enqueueCloudWrite(trackId, `Création groupée « ${newChapter.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, moduleId, newChapter);

    if (coursList.length > 0) {
      const sRows = coursList.map((s) => ({
        id: s.id,
        chapter_id: chapterId,
        titre: s.titre,
        sous: s.sous || null,
        support_url: s.support || null,
        video_url: s.video || null,
      }));
      const { error } = await secureWrite(trackId, "sessions", sRows, { onConflict: "track_id,id" });
      if (error) throw new Error(error.message);
    }

    if (tdsList.length > 0) {
      const exRows = tdsList.map((td) => ({
        id: td.id,
        chapter_id: chapterId,
        titre: td.titre,
        sous: td.sous || null,
        enonce_url: td.enonce || null,
        video_url: td.video || null,
      }));
      const { error: exErr } = await secureWrite(trackId, "exercises", exRows, { onConflict: "track_id,id" });
      if (exErr) throw new Error(exErr.message);

      const allCorrs: { id: string; exercise_id: string; titre: string; url: string; type: string }[] = [];
      tdsList.forEach((td) => {
        (td.corriges || []).forEach((c) => {
          allCorrs.push({
            id: c.id,
            exercise_id: td.id!,
            titre: c.titre,
            url: c.url,
            type: c.type || "pdf",
          });
        });
      });

      if (allCorrs.length > 0) {
        const { error: cErr } = await secureWrite(
          trackId,
          "exercise_corrections",
          allCorrs,
          { onConflict: "track_id,id" }
        );
        if (cErr) throw new Error(cErr.message);
      }
    }

    if (fichesList.length > 0) {
      const fRows = fichesList.map((f) => ({
        id: f.id!,
        chapter_id: chapterId,
        titre: f.titre,
        sous: f.sous || null,
        url: f.url,
      }));
      const { error: fErr } = await secureWrite(trackId, "fiches", fRows, { onConflict: "track_id,id" });
      if (fErr) throw new Error(fErr.message);
    }

    await mutateCloudMeta(trackId, (meta) => {
      if (createdNewModule) {
        meta.customModules[moduleSnapshot.id] = {
          id: moduleSnapshot.id,
          titre: moduleSnapshot.titre,
          icon: moduleSnapshot.icon,
          description: moduleSnapshot.description,
          niveau: moduleSnapshot.niveau,
        };
      }
      meta.chapterMeta[chapterId] = {
        ...meta.chapterMeta[chapterId],
        niveau: newChapter.niveau,
        videoOrder: coursList.map((s) => s.id!).filter(Boolean),
      };
    });
  });

  return true;
}

// ── 5. Suppression d'un TD ──
export function deleteExerciseFromChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  exerciseId: string
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter || !chapter.tds) return false;

  chapter.tds = chapter.tds.filter((td) => td.id !== exerciseId);
  saveCoursesDB(trackId, data);
  recordLocalTombstone(trackId, "exercises", exerciseId);

  enqueueCloudWrite(trackId, "Suppression TD", async () => {
    if (!supabase) return;
    const { error } = await secureDelete(trackId, "exercises", "id", [exerciseId]);
    if (error) throw new Error(error.message);
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedExerciseIds = addUnique(meta.deletedExerciseIds, exerciseId);
    });
  });

  return true;
}

// ── 6. Suppression d'une séance vidéo / replay (Personnalisée ou Catalogue Prépasciences) ──
export function deleteSessionFromChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  sessionId: string
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter) return false;

  if (chapter.cours) {
    chapter.cours = chapter.cours.filter((s) => s.id !== sessionId);
  }

  if (!chapter.hiddenVideoIds) chapter.hiddenVideoIds = [];
  if (!chapter.hiddenVideoIds.includes(sessionId)) {
    chapter.hiddenVideoIds.push(sessionId);
  }
  if (chapter.videoOrder) {
    chapter.videoOrder = chapter.videoOrder.filter((id) => id !== sessionId);
  }

  saveCoursesDB(trackId, data);
  recordLocalTombstone(trackId, "sessions", sessionId);

  const hiddenSnap = [...chapter.hiddenVideoIds];
  const orderSnap = chapter.videoOrder ? [...chapter.videoOrder] : undefined;

  enqueueCloudWrite(trackId, "Suppression séance", async () => {
    if (!supabase) return;
    const { error } = await secureDelete(trackId, "sessions", "id", [sessionId]);
    if (error) throw new Error(error.message);
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedSessionIds = addUnique(meta.deletedSessionIds, sessionId);
      delete meta.sessionMeta[sessionId];
      meta.chapterMeta[chapter.id] = {
        ...meta.chapterMeta[chapter.id],
        hiddenVideoIds: hiddenSnap,
        ...(orderSnap ? { videoOrder: orderSnap } : {}),
      };
    });
  });

  return true;
}

// ── 6a bis. Retrait d'une vidéo (Prépasciences catalogue ou personnalisée, cours ou concours) ──
export function removeVideoFromChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  videoId: string,
  isConcours: boolean = false
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter) return false;

  if (isConcours) {
    if (!chapter.hiddenConcoursVideoIds) chapter.hiddenConcoursVideoIds = [];
    if (!chapter.hiddenConcoursVideoIds.includes(videoId)) {
      chapter.hiddenConcoursVideoIds.push(videoId);
    }
    if (chapter.concoursVideoOrder) {
      chapter.concoursVideoOrder = chapter.concoursVideoOrder.filter((id) => id !== videoId);
    }
  } else {
    if (chapter.cours) {
      chapter.cours = chapter.cours.filter((s) => s.id !== videoId);
    }
    if (!chapter.hiddenVideoIds) chapter.hiddenVideoIds = [];
    if (!chapter.hiddenVideoIds.includes(videoId)) {
      chapter.hiddenVideoIds.push(videoId);
    }
    if (chapter.videoOrder) {
      chapter.videoOrder = chapter.videoOrder.filter((id) => id !== videoId);
    }
  }

  saveCoursesDB(trackId, data);

  const hiddenSnap = isConcours
    ? [...(chapter.hiddenConcoursVideoIds || [])]
    : [...(chapter.hiddenVideoIds || [])];
  const orderSnap = isConcours
    ? chapter.concoursVideoOrder
      ? [...chapter.concoursVideoOrder]
      : undefined
    : chapter.videoOrder
    ? [...chapter.videoOrder]
    : undefined;

  enqueueCloudWrite(trackId, "Retrait vidéo", async () => {
    if (!supabase) return;
    if (!isConcours) {
      const { error } = await secureDelete(trackId, "sessions", "id", [videoId]);
      if (error) throw new Error(error.message);
    }
    await mutateCloudMeta(trackId, (meta) => {
      if (!isConcours) {
        meta.deletedSessionIds = addUnique(meta.deletedSessionIds, videoId);
        delete meta.sessionMeta[videoId];
      }
      meta.chapterMeta[chapter.id] = {
        ...meta.chapterMeta[chapter.id],
        ...(isConcours
          ? {
              hiddenConcoursVideoIds: hiddenSnap,
              ...(orderSnap ? { concoursVideoOrder: orderSnap } : {}),
            }
          : {
              hiddenVideoIds: hiddenSnap,
              ...(orderSnap ? { videoOrder: orderSnap } : {}),
            }),
      };
    });
  });

  return true;
}

// ── 6a ter. Réordonnancement Drag & Drop des vidéos d'un chapitre ──
export function reorderChapterVideos(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  newOrder: string[],
  isConcours: boolean = false
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter) return false;

  if (isConcours) {
    chapter.concoursVideoOrder = [...newOrder];
  } else {
    chapter.videoOrder = [...newOrder];
    if (chapter.cours && chapter.cours.length > 0) {
      const coursMap = new Map(chapter.cours.map((s) => [s.id || "", s]));
      const sortedCours: CourseSession[] = [];
      newOrder.forEach((id) => {
        const item = coursMap.get(id);
        if (item) sortedCours.push(item);
      });
      chapter.cours.forEach((s) => {
        if (!sortedCours.some((sc) => sc.id === s.id)) {
          sortedCours.push(s);
        }
      });
      chapter.cours = sortedCours;
    }
  }

  saveCoursesDB(trackId, data);

  const orderSnapshot = [...newOrder];
  enqueueCloudWrite(trackId, "Réordonnancement vidéos", async () => {
    await mutateCloudMeta(trackId, (meta) => {
      meta.chapterMeta[chapter.id] = {
        ...meta.chapterMeta[chapter.id],
        ...(isConcours ? { concoursVideoOrder: orderSnapshot } : { videoOrder: orderSnapshot }),
      };
    });
  });

  return true;
}

// ── 6a quater. Restauration des vidéos retirées du catalogue pour un chapitre ──
export function restoreChapterVideos(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  isConcours: boolean = false
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter) return false;

  if (isConcours) {
    chapter.hiddenConcoursVideoIds = [];
    chapter.concoursVideoOrder = undefined;
  } else {
    chapter.hiddenVideoIds = [];
    chapter.videoOrder = undefined;
  }

  saveCoursesDB(trackId, data);

  enqueueCloudWrite(trackId, "Restauration vidéos", async () => {
    await mutateCloudMeta(trackId, (meta) => {
      const prev = meta.chapterMeta[chapter.id] || {};
      meta.chapterMeta[chapter.id] = isConcours
        ? { ...prev, hiddenConcoursVideoIds: [], concoursVideoOrder: undefined }
        : { ...prev, hiddenVideoIds: [], videoOrder: undefined };
    });
  });

  return true;
}

// ── 6a quinquies. Transfert d'une vidéo vers un autre module ou chapitre ──
export function transferVideoBetweenChapters(
  trackId: TrackId,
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
  insertAt: "start" | "end" | number = "end",
  targetIsConcours: boolean = false,
  sourceIsConcours: boolean = false
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter: sourceChap } = findModuleAndChapter(data, sourceModuleId, sourceChapterId);
  const { moduleItem: targetMod, chapter: targetChap } = findModuleAndChapter(
    data,
    targetModuleId,
    targetChapterId
  );

  if (!targetMod || !targetChap) return false;

  if (sourceChap) {
    if (sourceIsConcours) {
      if (!sourceChap.hiddenConcoursVideoIds) sourceChap.hiddenConcoursVideoIds = [];
      if (!sourceChap.hiddenConcoursVideoIds.includes(videoData.id)) {
        sourceChap.hiddenConcoursVideoIds.push(videoData.id);
      }
      if (sourceChap.concoursVideoOrder) {
        sourceChap.concoursVideoOrder = sourceChap.concoursVideoOrder.filter(
          (id) => id !== videoData.id
        );
      }
    } else {
      if (!sourceChap.hiddenVideoIds) sourceChap.hiddenVideoIds = [];
      if (!sourceChap.hiddenVideoIds.includes(videoData.id)) {
        sourceChap.hiddenVideoIds.push(videoData.id);
      }
      if (sourceChap.videoOrder) {
        sourceChap.videoOrder = sourceChap.videoOrder.filter((id) => id !== videoData.id);
      }
    }

    if (sourceChap.cours) {
      sourceChap.cours = sourceChap.cours.filter((s) => s.id !== videoData.id);
    }
  }

  const newSessionId = `transferred-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const newSession: CourseSession = {
    id: newSessionId,
    titre: videoData.titre.trim(),
    sous:
      videoData.sous?.trim() ||
      (targetIsConcours ? "Extrait de Concours CPGE" : "Séance de cours transférée"),
    video: videoData.video.trim(),
    support: videoData.support?.trim() || undefined,
    supports: videoData.supports,
    thumbnail: resolveSessionThumbnail(videoData.video, videoData.support, videoData.thumbnail),
    isConcours: targetIsConcours,
    badge: videoData.badge || (targetIsConcours ? "Concours CPGE" : "Séance transférée"),
  };

  if (!targetChap.cours) targetChap.cours = [];

  if (targetChap.hiddenVideoIds) {
    targetChap.hiddenVideoIds = targetChap.hiddenVideoIds.filter(
      (id) => id !== videoData.id && id !== newSessionId
    );
  }
  if (targetChap.hiddenConcoursVideoIds) {
    targetChap.hiddenConcoursVideoIds = targetChap.hiddenConcoursVideoIds.filter(
      (id) => id !== videoData.id && id !== newSessionId
    );
  }

  if (insertAt === "start" || insertAt === 0) {
    targetChap.cours = [newSession, ...targetChap.cours];
  } else if (typeof insertAt === "number" && insertAt > 0 && insertAt < targetChap.cours.length) {
    targetChap.cours.splice(insertAt, 0, newSession);
  } else {
    targetChap.cours.push(newSession);
  }

  if (targetIsConcours) {
    if (targetChap.concoursVideoOrder) {
      if (insertAt === "start" || insertAt === 0) {
        targetChap.concoursVideoOrder.unshift(newSessionId);
      } else if (typeof insertAt === "number") {
        targetChap.concoursVideoOrder.splice(insertAt, 0, newSessionId);
      } else {
        targetChap.concoursVideoOrder.push(newSessionId);
      }
    }
  } else if (targetChap.videoOrder) {
    if (insertAt === "start" || insertAt === 0) {
      targetChap.videoOrder.unshift(newSessionId);
    } else if (typeof insertAt === "number") {
      targetChap.videoOrder.splice(insertAt, 0, newSessionId);
    } else {
      targetChap.videoOrder.push(newSessionId);
    }
  }

  saveCoursesDB(trackId, data);

  const targetChapterSnap = { ...targetChap };
  const sourceChapterSnap = sourceChap ? { ...sourceChap } : null;

  enqueueCloudWrite(trackId, `Transfert vidéo « ${newSession.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, targetMod.id, targetChapterSnap);

    if (videoData.isCustom) {
      await secureDelete(trackId, "sessions", "id", [videoData.id]);
    }

    const { error } = await secureWrite(trackId, "sessions", 
      [
        {
          id: newSession.id,
          chapter_id: targetChapterSnap.id,
          titre: newSession.titre,
          sous: newSession.sous || null,
          support_url: newSession.support || null,
          video_url: newSession.video || null,
        },
      ],
      { onConflict: "track_id,id" }
    );
    if (error) throw new Error(error.message);

    await mutateCloudMeta(trackId, (meta) => {
      if (videoData.isCustom) {
        meta.deletedSessionIds = addUnique(meta.deletedSessionIds, videoData.id);
        delete meta.sessionMeta[videoData.id];
      }
      meta.sessionMeta[newSessionId] = {
        supports: newSession.supports,
        isConcours: newSession.isConcours,
        badge: newSession.badge,
        thumbnail: newSession.thumbnail,
      };
      if (sourceChapterSnap) {
        meta.chapterMeta[sourceChapterSnap.id] = {
          ...meta.chapterMeta[sourceChapterSnap.id],
          hiddenVideoIds: sourceChapterSnap.hiddenVideoIds,
          hiddenConcoursVideoIds: sourceChapterSnap.hiddenConcoursVideoIds,
          videoOrder: sourceChapterSnap.videoOrder,
          concoursVideoOrder: sourceChapterSnap.concoursVideoOrder,
        };
      }
      meta.chapterMeta[targetChapterSnap.id] = {
        ...meta.chapterMeta[targetChapterSnap.id],
        hiddenVideoIds: targetChapterSnap.hiddenVideoIds,
        hiddenConcoursVideoIds: targetChapterSnap.hiddenConcoursVideoIds,
        videoOrder: targetChapterSnap.videoOrder,
        concoursVideoOrder: targetChapterSnap.concoursVideoOrder,
      };
    });
  });

  return true;
}

// ── 6b. Modification d'une vidéo / séance (titre, sous-titre, lien vidéo, fichiers Drive PDF) ──
export function updateSessionInChapter(
  trackId: TrackId,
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
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter) return false;
  if (!chapter.cours) chapter.cours = [];

  const actualModuleId = moduleItem.id;
  const cleanSupports: SessionSupportItem[] = (updates.supports || [])
    .filter((s) => s.url && s.url.trim() !== "")
    .map((s, idx) => ({
      id: s.id || `supp-${Date.now()}-${idx}`,
      titre: s.titre?.trim() || `Support PDF ${idx + 1}`,
      url: s.url.trim(),
    }));

  const primarySupport =
    cleanSupports.length > 0 ? cleanSupports[0].url : updates.supportUrl?.trim() || undefined;

  const session = chapter.cours.find((s) => s.id === sessionId);

  if (session) {
    if (updates.titre !== undefined) session.titre = updates.titre.trim();
    if (updates.sous !== undefined) session.sous = updates.sous.trim();
    if (updates.videoUrl !== undefined) {
      session.video = updates.videoUrl.trim() || undefined;
      session.thumbnail = resolveSessionThumbnail(session.video, session.support, session.thumbnail);
    }
    if (updates.supportUrl !== undefined || updates.supports !== undefined) {
      session.support = primarySupport;
    }
    if (updates.supports !== undefined) {
      session.supports = cleanSupports;
    }
    if (updates.isConcours !== undefined) {
      session.isConcours = updates.isConcours;
    }

    saveCoursesDB(trackId, data);

    const chapterSnap = { ...chapter };
    const sessionSnap = { ...session };

    // UPSERT (et non update) pour garantir la synchronisation même si la séance était statique ou locale !
    enqueueCloudWrite(trackId, `Modification séance « ${sessionSnap.titre} »`, async () => {
      if (!supabase) return;
      await ensureChapterInSupabase(trackId, actualModuleId, chapterSnap);
      const { error } = await secureWrite(trackId, "sessions", 
        [
          {
            id: sessionId,
            chapter_id: chapterSnap.id,
            titre: sessionSnap.titre,
            sous: sessionSnap.sous || null,
            video_url: sessionSnap.video || null,
            support_url: sessionSnap.support || null,
          },
        ],
        { onConflict: "track_id,id" }
      );
      if (error) throw new Error(error.message);

      await mutateCloudMeta(trackId, (meta) => {
        meta.sessionMeta[sessionId] = {
          supports: sessionSnap.supports && sessionSnap.supports.length > 0 ? sessionSnap.supports : undefined,
          isConcours: sessionSnap.isConcours || undefined,
          badge: sessionSnap.badge || undefined,
          thumbnail: sessionSnap.thumbnail || undefined,
        };
      });
    });
  } else {
    const isConcours = Boolean(updates.isConcours);
    if (isConcours) {
      if (!chapter.hiddenConcoursVideoIds) chapter.hiddenConcoursVideoIds = [];
      if (!chapter.hiddenConcoursVideoIds.includes(sessionId)) {
        chapter.hiddenConcoursVideoIds.push(sessionId);
      }
    } else {
      if (!chapter.hiddenVideoIds) chapter.hiddenVideoIds = [];
      if (!chapter.hiddenVideoIds.includes(sessionId)) {
        chapter.hiddenVideoIds.push(sessionId);
      }
    }

    const newSessionId = `custom-vid-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const videoVal = updates.videoUrl?.trim() || undefined;
    const thumbnailVal = resolveSessionThumbnail(videoVal, primarySupport);

    const newSession: CourseSession = {
      id: newSessionId,
      titre: updates.titre?.trim() || "Vidéo sans titre",
      sous: updates.sous?.trim() || "",
      video: videoVal,
      support: primarySupport,
      supports: cleanSupports,
      thumbnail: thumbnailVal,
      isConcours,
    };

    chapter.cours = [newSession, ...chapter.cours];

    if (isConcours && chapter.concoursVideoOrder) {
      chapter.concoursVideoOrder = chapter.concoursVideoOrder.map((id) =>
        id === sessionId ? newSessionId : id
      );
    } else if (chapter.videoOrder) {
      chapter.videoOrder = chapter.videoOrder.map((id) =>
        id === sessionId ? newSessionId : id
      );
    }

    saveCoursesDB(trackId, data);

    const chapterSnap = { ...chapter };
    const newSessionSnap = { ...newSession };

    enqueueCloudWrite(trackId, `Personnalisation vidéo « ${newSessionSnap.titre} »`, async () => {
      if (!supabase) return;
      await ensureChapterInSupabase(trackId, actualModuleId, chapterSnap);
      const { error } = await secureWrite(trackId, "sessions", 
        [
          {
            id: newSessionSnap.id,
            chapter_id: chapterSnap.id,
            titre: newSessionSnap.titre,
            sous: newSessionSnap.sous || null,
            video_url: newSessionSnap.video || null,
            support_url: newSessionSnap.support || null,
          },
        ],
        { onConflict: "track_id,id" }
      );
      if (error) throw new Error(error.message);

      await mutateCloudMeta(trackId, (meta) => {
        meta.sessionMeta[newSessionId] = {
          supports: newSessionSnap.supports && newSessionSnap.supports.length > 0 ? newSessionSnap.supports : undefined,
          isConcours: newSessionSnap.isConcours || undefined,
          thumbnail: newSessionSnap.thumbnail || undefined,
        };
        meta.chapterMeta[chapterSnap.id] = {
          ...meta.chapterMeta[chapterSnap.id],
          hiddenVideoIds: chapterSnap.hiddenVideoIds,
          hiddenConcoursVideoIds: chapterSnap.hiddenConcoursVideoIds,
          videoOrder: chapterSnap.videoOrder,
          concoursVideoOrder: chapterSnap.concoursVideoOrder,
        };
      });
    });
  }

  return true;
}

// ── 6c. Modification d'une fiche de synthèse ──
export function updateFicheInChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  ficheId: string,
  updates: {
    titre?: string;
    sous?: string;
    url?: string;
  }
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter || !chapter.fiches) return false;

  const fiche = chapter.fiches.find((f) => f.id === ficheId || f.titre === ficheId);
  if (!fiche) return false;

  if (!fiche.id) {
    fiche.id = `fiche-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
  }
  if (updates.titre !== undefined) fiche.titre = updates.titre.trim();
  if (updates.sous !== undefined) fiche.sous = updates.sous.trim();
  if (updates.url !== undefined) {
    fiche.url = updates.url.trim();
    fiche.thumbnail = getDriveImageUrls(fiche.url)[0];
  }

  saveCoursesDB(trackId, data);

  const chapterSnap = { ...chapter };
  const ficheSnap = { ...fiche };

  enqueueCloudWrite(trackId, `Modification fiche « ${ficheSnap.titre} »`, async () => {
    if (!supabase) return;
    await ensureChapterInSupabase(trackId, moduleItem.id, chapterSnap);
    const { error } = await secureWrite(trackId, "fiches", 
      [
        {
          id: ficheSnap.id!,
          chapter_id: chapterSnap.id,
          titre: ficheSnap.titre,
          sous: ficheSnap.sous || null,
          url: ficheSnap.url,
        },
      ],
      { onConflict: "track_id,id" }
    );
    if (error) throw new Error(error.message);
  });

  return true;
}

// ── 7. Suppression d'une fiche de synthèse ──
export function deleteFicheFromChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  ficheTitleOrId: string
): boolean {
  const data = getCoursesDB(trackId);
  const { chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!chapter || !chapter.fiches) return false;

  const matched = chapter.fiches.find(
    (f) => f.id === ficheTitleOrId || f.titre === ficheTitleOrId
  );
  chapter.fiches = chapter.fiches.filter(
    (f) => f.id !== ficheTitleOrId && f.titre !== ficheTitleOrId
  );
  saveCoursesDB(trackId, data);
  const targetId = matched?.id || ficheTitleOrId;
  recordLocalTombstone(trackId, "fiches", targetId);
  if (matched?.titre) recordLocalTombstone(trackId, "fiches", matched.titre);

  enqueueCloudWrite(trackId, "Suppression fiche", async () => {
    if (!supabase) return;
    if (matched?.id) {
      const { error } = await secureDelete(trackId, "fiches", "id", [matched.id]);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await secureDelete(trackId, "fiches", "titre", [ficheTitleOrId]);
      if (error) throw new Error(error.message);
    }
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedFicheIds = addUnique(meta.deletedFicheIds, targetId);
      if (matched?.titre) {
        meta.deletedFicheIds = addUnique(meta.deletedFicheIds, matched.titre);
      }
    });
  });

  return true;
}

// ── 8. Gestion des Modules : Ajouter, Rectifier, Supprimer ──
export function addModule(
  trackId: TrackId,moduleData: {
  id?: string;
  titre: string;
  icon?: string;
  description?: string;
  niveau?: "sup" | "spe";
}): ModuleCoursBlock {
  const data = getCoursesDB(trackId);
  const safeId = moduleData.id?.trim() || `mod-${Date.now()}`;
  const newMod: ModuleCoursBlock = {
    id: safeId,
    titre: moduleData.titre.trim(),
    icon: moduleData.icon?.trim() || "📚",
    description: moduleData.description?.trim() || "Module de cours CPGE",
    niveau: moduleData.niveau || "spe",
    chapitres: [],
  };
  data.push(newMod);
  saveCoursesDB(trackId, data);
  clearLocalTombstone(trackId, "modules", newMod.id);

  enqueueCloudWrite(trackId, `Création module « ${newMod.titre} »`, async () => {
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedModuleIds = removeItem(meta.deletedModuleIds, newMod.id);
      meta.customModules[newMod.id] = {
        id: newMod.id,
        titre: newMod.titre,
        icon: newMod.icon,
        description: newMod.description,
        niveau: newMod.niveau,
      };
    });
  });

  return newMod;
}

export function updateModule(
  trackId: TrackId,
  moduleId: string,
  updates: { titre?: string; icon?: string; description?: string }
): boolean {
  const data = getCoursesDB(trackId);
  const index = data.findIndex((m) => m.id === moduleId);
  if (index === -1) return false;

  if (updates.titre !== undefined) data[index].titre = updates.titre.trim();
  if (updates.icon !== undefined) data[index].icon = updates.icon.trim();
  if (updates.description !== undefined) data[index].description = updates.description.trim();

  saveCoursesDB(trackId, data);

  const modSnap = { ...data[index] };
  enqueueCloudWrite(trackId, `Modification module « ${modSnap.titre} »`, async () => {
    await mutateCloudMeta(trackId, (meta) => {
      meta.customModules[modSnap.id] = {
        id: modSnap.id,
        titre: modSnap.titre,
        icon: modSnap.icon,
        description: modSnap.description,
        niveau: modSnap.niveau,
      };
    });
  });

  return true;
}

export function deleteModule(
  trackId: TrackId,moduleId: string): boolean {
  const data = getCoursesDB(trackId);
  const filtered = data.filter((m) => m.id !== moduleId);
  if (filtered.length === data.length) return false;

  saveCoursesDB(trackId, filtered);
  recordLocalTombstone(trackId, "modules", moduleId);

  enqueueCloudWrite(trackId, "Suppression module", async () => {
    if (!supabase) return;
    const { error } = await secureDelete(trackId, "chapters", "module_id", [moduleId]);
    if (error) throw new Error(error.message);
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedModuleIds = addUnique(meta.deletedModuleIds, moduleId);
      delete meta.customModules[moduleId];
    });
  });

  return true;
}

// ── 9. Gestion des Sous-Chapitres : Ajouter, Rectifier, Supprimer ──
export function addChapterToModule(
  trackId: TrackId,
  moduleId: string,
  chapterData: {
    id?: string;
    num?: number;
    titre: string;
    description: string;
    badge?: string;
  }
): ChapitreItem | null {
  const data = getCoursesDB(trackId);
  const moduleItem = data.find((m) => m.id === moduleId);
  if (!moduleItem) return null;

  const chapterId = chapterData.id || `${moduleId}-ch${Date.now()}`;
  const maxNum = moduleItem.chapitres.reduce((max, c) => Math.max(max, c.num || 0), 0);
  const num = chapterData.num || maxNum + 1;

  const newChapter: ChapitreItem = {
    id: chapterId,
    moduleId,
    num,
    titre: chapterData.titre.trim(),
    description: chapterData.description.trim(),
    badge: chapterData.badge?.trim() || "Spé MP / PSI / TSI",
    niveau: moduleItem.niveau,
    moduleName: moduleItem.titre,
    cours: [],
    tds: [],
    fiches: [],
  };

  moduleItem.chapitres.push(newChapter);
  saveCoursesDB(trackId, data);
  clearLocalTombstone(trackId, "chapters", chapterId);

  enqueueCloudWrite(trackId, `Création chapitre « ${newChapter.titre} »`, async () => {
    await ensureChapterInSupabase(trackId, moduleId, newChapter);
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedChapterIds = removeItem(meta.deletedChapterIds, chapterId);
      meta.chapterMeta[chapterId] = {
        ...meta.chapterMeta[chapterId],
        niveau: newChapter.niveau,
      };
    });
  });

  return newChapter;
}

export function updateChapter(
  trackId: TrackId,
  moduleId: string,
  chapterId: string,
  updates: {
    num?: number;
    titre?: string;
    description?: string;
    badge?: string;
  }
): boolean {
  const data = getCoursesDB(trackId);
  const { moduleItem, chapter } = findModuleAndChapter(data, moduleId, chapterId);
  if (!moduleItem || !chapter) return false;

  if (updates.num !== undefined) chapter.num = updates.num;
  if (updates.titre !== undefined) chapter.titre = updates.titre.trim();
  if (updates.description !== undefined) chapter.description = updates.description.trim();
  if (updates.badge !== undefined) chapter.badge = updates.badge.trim();

  saveCoursesDB(trackId, data);

  const chapterSnap = { ...chapter };
  enqueueCloudWrite(trackId, `Modification chapitre « ${chapterSnap.titre} »`, async () => {
    await ensureChapterInSupabase(trackId, moduleItem.id, chapterSnap);
  });

  return true;
}

export function deleteChapter(
  trackId: TrackId,moduleId: string, chapterId: string): boolean {
  const data = getCoursesDB(trackId);
  const moduleItem = data.find((m) => m.id === moduleId);
  if (!moduleItem) return false;

  const initialLen = moduleItem.chapitres.length;
  moduleItem.chapitres = moduleItem.chapitres.filter((c) => c.id !== chapterId);
  if (moduleItem.chapitres.length === initialLen) return false;

  saveCoursesDB(trackId, data);
  recordLocalTombstone(trackId, "chapters", chapterId);

  enqueueCloudWrite(trackId, "Suppression chapitre", async () => {
    if (!supabase) return;
    const { error } = await secureDelete(trackId, "chapters", "id", [chapterId]);
    if (error) throw new Error(error.message);
    await mutateCloudMeta(trackId, (meta) => {
      meta.deletedChapterIds = addUnique(meta.deletedChapterIds, chapterId);
      delete meta.chapterMeta[chapterId];
    });
  });

  return true;
}

export function getChapterOrderByLevel(trackId: TrackId): ChapterOrderByLevel {
  if (typeof window === "undefined") return {};
  try {
    const raw =
      localStorage.getItem(chapterOrderStorageKey(trackId)) ||
      // héritage : ancienne clé globale, lue une seule fois par filière
      localStorage.getItem(LEGACY_CHAPTER_ORDER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: ChapterOrderByLevel = {};
    if (Array.isArray(parsed.sup)) out.sup = parsed.sup.filter((x: unknown) => typeof x === "string");
    if (Array.isArray(parsed.spe)) out.spe = parsed.spe.filter((x: unknown) => typeof x === "string");
    return out;
  } catch {
    return {};
  }
}

export function saveChapterOrderByLevel(trackId: TrackId, order: ChapterOrderByLevel): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(chapterOrderStorageKey(trackId), JSON.stringify(order));
  } catch {
    // Ignore storage quota errors
  }
}

export function reorderChaptersForLevel(
  trackId: TrackId,
  niveau: "sup" | "spe",
  orderedChapterIds: string[]
): boolean {
  if (!orderedChapterIds || orderedChapterIds.length === 0) return false;

  const uniqueOrder = Array.from(new Set(orderedChapterIds));
  const currentOrder = getChapterOrderByLevel(trackId);
  const nextOrder: ChapterOrderByLevel = {
    ...currentOrder,
    [niveau]: uniqueOrder,
  };
  saveChapterOrderByLevel(trackId, nextOrder);

  const data = getCoursesDB(trackId);
  const posMap = new Map(uniqueOrder.map((id, idx) => [id, idx]));
  const updatedSnapshots: { moduleId: string; chapter: ChapitreItem }[] = [];

  data.forEach((mod) => {
    if (mod.niveau !== niveau) return;
    if (!mod.chapitres || mod.chapitres.length === 0) return;

    const sorted = [...mod.chapitres].sort((a, b) => {
      const pa = posMap.has(a.id) ? posMap.get(a.id)! : 9999;
      const pb = posMap.has(b.id) ? posMap.get(b.id)! : 9999;
      if (pa !== pb) return pa - pb;
      return (a.num || 0) - (b.num || 0);
    });

    sorted.forEach((ch, idx) => {
      const nextNum = idx + 1;
      if (ch.num !== nextNum) {
        ch.num = nextNum;
        updatedSnapshots.push({ moduleId: mod.id, chapter: { ...ch } });
      }
    });
    mod.chapitres = sorted;
  });

  saveCoursesDB(trackId, data);

  enqueueCloudWrite(trackId, "Réorganisation de l'ordre des chapitres", async () => {
    await mutateCloudMeta(trackId, (meta) => {
      meta.chapterOrderByLevel = {
        ...(meta.chapterOrderByLevel || {}),
        [niveau]: uniqueOrder,
      };
    });
    for (const item of updatedSnapshots) {
      await ensureChapterInSupabase(trackId, item.moduleId, item.chapter);
    }
  });

  return true;
}

// ── 10. PUBLICATION AUTOMATIQUE DES DONNÉES LOCALES NON SYNCHRONISÉES (RÉCUPÉRATION PR. EDDAMS) ──
// Détecte tout chapitre, séance, TD, fiche, module ou ordre vidéo créé dans le localStorage d'un
// professeur/admin avant la correction Cloud et les pousse dans Supabase sans jamais ressusciter
// ce qui a été supprimé (tombstones deleted*Ids).
export async function pushLocalCoursesToSupabase(
  trackId: TrackId = activeSyncTrack
): Promise<{
  pushedChapters: number;
  pushedSessions: number;
  pushedExercises: number;
  pushedFiches: number;
  error?: string;
}> {
  if (!supabase || typeof window === "undefined") {
    return { pushedChapters: 0, pushedSessions: 0, pushedExercises: 0, pushedFiches: 0 };
  }

  let pushedChapters = 0;
  let pushedSessions = 0;
  let pushedExercises = 0;
  let pushedFiches = 0;

  try {
    await writeQueue;
    await loadStaticTrackModules(trackId);
    emitSyncState({ status: "syncing", lastError: null });

    const localData = getCoursesDB(trackId);

    // Indexation du catalogue statique de référence
    const staticModuleMap = new Map<string, ModuleCoursBlock>();
    const staticChapterMap = new Map<string, ChapitreItem>();
    const staticSessionMap = new Map<string, CourseSession>();
    const staticExerciseMap = new Map<string, CourseExercise>();
    const staticFicheMap = new Map<string, CourseFiche>();

    getLoadedStaticModules(trackId).forEach((m) => {
      staticModuleMap.set(m.id, m);
      (m.chapitres || []).forEach((c) => {
        staticChapterMap.set(c.id, c);
        (c.cours || []).forEach((s) => {
          if (s.id) staticSessionMap.set(s.id, s);
        });
        (c.tds || []).forEach((td) => {
          if (td.id) staticExerciseMap.set(td.id, td);
        });
        (c.fiches || []).forEach((f) => {
          if (f.id) staticFicheMap.set(f.id, f);
          staticFicheMap.set(f.titre, f);
        });
      });
    });

    // Lecture de l'état Cloud actuel
    const [chRes, sessRes, exRes, fichesRes] = await Promise.all([
      trackTable("chapters", trackId).select("*"),
      trackTable("sessions", trackId).select("*"),
      trackTable("exercises", trackId).select("*"),
      trackTable("fiches", trackId).select("*"),
    ]);

    if (chRes.error) throw new Error(chRes.error.message);

    const metaRow = (chRes.data || []).find((r: CloudRow) => r.id === syncMetaChapterId(trackId));
    const cloudMeta = parseCloudMeta(metaRow?.description);

    const cloudChapterIds = new Set(
      (chRes.data || []).filter((c: CloudRow) => c.id !== syncMetaChapterId(trackId)).map((c: CloudRow) => c.id)
    );
    const cloudSessionIds = new Set((sessRes.data || []).map((s: CloudRow) => s.id));
    const cloudExerciseIds = new Set((exRes.data || []).map((e: CloudRow) => e.id));
    const cloudFicheIds = new Set((fichesRes.data || []).map((f: CloudRow) => f.id));

    const deletedModules = new Set(cloudMeta.deletedModuleIds);
    const deletedChapters = new Set(cloudMeta.deletedChapterIds);
    const deletedSessions = new Set(cloudMeta.deletedSessionIds);
    const deletedExercises = new Set(cloudMeta.deletedExerciseIds);
    const deletedFiches = new Set(cloudMeta.deletedFicheIds);

    let metaChanged = false;

    for (const mod of localData) {
      if (deletedModules.has(mod.id)) continue;

      const staticMod = staticModuleMap.get(mod.id);
      if (
        !staticMod ||
        staticMod.titre !== mod.titre ||
        staticMod.icon !== mod.icon ||
        staticMod.description !== mod.description
      ) {
        if (!cloudMeta.customModules[mod.id]) {
          cloudMeta.customModules[mod.id] = {
            id: mod.id,
            titre: mod.titre,
            icon: mod.icon,
            description: mod.description,
            niveau: mod.niveau,
          };
          metaChanged = true;
        }
      }

      for (const chap of mod.chapitres || []) {
        if (deletedChapters.has(chap.id)) continue;

        const staticChap = staticChapterMap.get(chap.id);
        const chapterModified =
          !staticChap ||
          staticChap.titre !== chap.titre ||
          staticChap.description !== chap.description ||
          staticChap.badge !== chap.badge ||
          staticChap.num !== chap.num;

        const unsyncedSessions = (chap.cours || [])
          .map((s, idx) => ({
            ...s,
            id: s.id || `rec-sess-${chap.id}-${idx}`,
          }))
          .filter((s) => {
            const sid = s.id;
            if (!sid || deletedSessions.has(sid) || cloudSessionIds.has(sid)) return false;
            const staticSess = staticSessionMap.get(sid);
            if (!staticSess) return true;
            return (
              staticSess.titre !== s.titre ||
              (staticSess.sous || "") !== (s.sous || "") ||
              (staticSess.video || "") !== (s.video || "") ||
              (staticSess.support || "") !== (s.support || "")
            );
          });

        const unsyncedExercises = (chap.tds || []).filter((td) => {
          const tid = td.id || "";
          if (!tid || deletedExercises.has(tid) || cloudExerciseIds.has(tid)) return false;
          return !staticExerciseMap.has(tid);
        });

        const unsyncedFiches = (chap.fiches || []).filter((f) => {
          const fid = f.id || "";
          if (deletedFiches.has(fid) || deletedFiches.has(f.titre)) return false;
          if (fid && cloudFicheIds.has(fid)) return false;
          return !staticFicheMap.has(fid || f.titre);
        });

        const hasLocalChapterMeta =
          (chap.videoOrder && chap.videoOrder.length > 0 && !cloudMeta.chapterMeta[chap.id]?.videoOrder) ||
          (chap.concoursVideoOrder &&
            chap.concoursVideoOrder.length > 0 &&
            !cloudMeta.chapterMeta[chap.id]?.concoursVideoOrder) ||
          (chap.hiddenVideoIds &&
            chap.hiddenVideoIds.length > 0 &&
            !cloudMeta.chapterMeta[chap.id]?.hiddenVideoIds) ||
          (chap.hiddenConcoursVideoIds &&
            chap.hiddenConcoursVideoIds.length > 0 &&
            !cloudMeta.chapterMeta[chap.id]?.hiddenConcoursVideoIds);

        const needsChapterUpsert =
          (!cloudChapterIds.has(chap.id) &&
            (chapterModified ||
              unsyncedSessions.length > 0 ||
              unsyncedExercises.length > 0 ||
              unsyncedFiches.length > 0)) ||
          (!staticChap && !cloudChapterIds.has(chap.id));

        if (needsChapterUpsert) {
          await ensureChapterInSupabase(trackId, mod.id, chap);
          cloudChapterIds.add(chap.id);
          if (!staticChap) pushedChapters++;
        }

        if (unsyncedSessions.length > 0) {
          const sRows = unsyncedSessions.map((s) => ({
            id: s.id!,
            chapter_id: chap.id,
            titre: s.titre,
            sous: s.sous || null,
            support_url: s.support || null,
            video_url: s.video || null,
          }));
          const { error } = await secureWrite(trackId, "sessions", sRows, { onConflict: "track_id,id" });
          if (error) throw new Error(error.message);
          unsyncedSessions.forEach((s, idx) => {
            cloudSessionIds.add(s.id!);
            cloudMeta.sessionMeta[s.id!] = {
              supports: s.supports && s.supports.length > 0 ? s.supports : undefined,
              isConcours: s.isConcours || undefined,
              badge: s.badge || undefined,
              thumbnail: s.thumbnail || resolveSessionThumbnail(s.video, s.support),
              orderIndex: idx,
            };
          });
          // Conserver l'ordre exact des séances personnalisées du chapitre
          if (!cloudMeta.chapterMeta[chap.id]?.videoOrder) {
            cloudMeta.chapterMeta[chap.id] = {
              ...cloudMeta.chapterMeta[chap.id],
              niveau: chap.niveau || mod.niveau,
              videoOrder:
                chap.videoOrder && chap.videoOrder.length > 0
                  ? chap.videoOrder
                  : (chap.cours || []).map((s) => s.id!).filter(Boolean),
            };
          }
          pushedSessions += unsyncedSessions.length;
          metaChanged = true;
        }

        if (unsyncedExercises.length > 0) {
          const exRows = unsyncedExercises.map((td) => ({
            id: td.id!,
            chapter_id: chap.id,
            titre: td.titre,
            sous: td.sous || null,
            enonce_url: td.enonce || null,
            video_url: td.video || null,
          }));
          const { error: exErr } = await secureWrite(
            trackId,
            "exercises",
            exRows,
            { onConflict: "track_id,id" }
          );
          if (exErr) throw new Error(exErr.message);

          const allCorrs: { id: string; exercise_id: string; titre: string; url: string; type: string }[] = [];
          unsyncedExercises.forEach((td) => {
            (td.corriges || []).forEach((c) => {
              allCorrs.push({
                id: c.id,
                exercise_id: td.id!,
                titre: c.titre,
                url: c.url,
                type: c.type || "pdf",
              });
            });
          });
          if (allCorrs.length > 0) {
            const { error: cErr } = await secureWrite(
              trackId,
              "exercise_corrections",
              allCorrs,
              { onConflict: "track_id,id" }
            );
            if (cErr) throw new Error(cErr.message);
          }
          pushedExercises += unsyncedExercises.length;
        }

        if (unsyncedFiches.length > 0) {
          const fRows = unsyncedFiches.map((f, idx) => ({
            id: f.id || `fiche-rec-${Date.now()}-${idx}`,
            chapter_id: chap.id,
            titre: f.titre,
            sous: f.sous || null,
            url: f.url,
          }));
          const { error: fErr } = await secureWrite(trackId, "fiches", fRows, { onConflict: "track_id,id" });
          if (fErr) throw new Error(fErr.message);
          pushedFiches += unsyncedFiches.length;
        }

        if (hasLocalChapterMeta) {
          cloudMeta.chapterMeta[chap.id] = {
            ...cloudMeta.chapterMeta[chap.id],
            niveau: chap.niveau || mod.niveau,
            ...(chap.videoOrder ? { videoOrder: chap.videoOrder } : {}),
            ...(chap.concoursVideoOrder ? { concoursVideoOrder: chap.concoursVideoOrder } : {}),
            ...(chap.hiddenVideoIds ? { hiddenVideoIds: chap.hiddenVideoIds } : {}),
            ...(chap.hiddenConcoursVideoIds
              ? { hiddenConcoursVideoIds: chap.hiddenConcoursVideoIds }
              : {}),
          };
          metaChanged = true;
        }
      }
    }

    const localChapterOrder = getChapterOrderByLevel(trackId);
    if (
      (localChapterOrder.sup && localChapterOrder.sup.length > 0) ||
      (localChapterOrder.spe && localChapterOrder.spe.length > 0)
    ) {
      cloudMeta.chapterOrderByLevel = {
        ...(cloudMeta.chapterOrderByLevel || {}),
        ...(localChapterOrder.sup ? { sup: localChapterOrder.sup } : {}),
        ...(localChapterOrder.spe ? { spe: localChapterOrder.spe } : {}),
      };
      metaChanged = true;
    }

    if (metaChanged) {
      cloudMeta.updatedAt = new Date().toISOString();
      const { error: metaErr } = await secureWrite(trackId, "chapters", 
        [
          {
            id: syncMetaChapterId(trackId),
            module_id: SYNC_META_MODULE_ID,
            num: -1,
            titre: "__sync_meta__",
            description: JSON.stringify(cloudMeta),
            badge: "system",
          },
        ],
        { onConflict: "track_id,id" }
      );
      if (metaErr) throw new Error(metaErr.message);
    }

    const totalRecovered = pushedChapters + pushedSessions + pushedExercises + pushedFiches;
    emitSyncState({
      status: "synced",
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
      lastRecoveredCount: totalRecovered,
    });

    return { pushedChapters, pushedSessions, pushedExercises, pushedFiches };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("pushLocalCoursesToSupabase error:", err);
    emitSyncState({
      status: "error",
      lastError: `Publication Cloud échouée : ${msg}`,
    });
    return {
      pushedChapters,
      pushedSessions,
      pushedExercises,
      pushedFiches,
      error: msg,
    };
  }
}

// ── 11. SYNCHRONISATION DESCENDANTE DEPUIS SUPABASE (SOURCE DE VÉRITÉ PARTAGÉE) ──
export async function syncCoursesFromSupabase(
  trackId: TrackId = activeSyncTrack
): Promise<ModuleCoursBlock[]> {
  if (!supabase) {
    emitSyncState({
      status: "offline",
      lastError: "Supabase non configuré sur cet environnement.",
    });
    return getCoursesDB(trackId);
  }

  try {
    await writeQueue;
    const [chRes, sessRes, exRes, corrRes, fichesRes] = await Promise.all([
      trackTable("chapters", trackId).select("*").order("num", { ascending: true }),
      trackTable("sessions", trackId).select("*").order("created_at", { ascending: true }),
      trackTable("exercises", trackId).select("*").order("created_at", { ascending: true }),
      trackTable("exercise_corrections", trackId).select("*").order("created_at", { ascending: true }),
      trackTable("fiches", trackId).select("*").order("created_at", { ascending: true }),
    ]);

    if (chRes.error) {
      throw new Error(chRes.error.message);
    }

    const rawChapters = chRes.data || [];
    const sessionsData = sessRes.data || [];
    const exercisesData = exRes.data || [];
    const correctionsData = corrRes.data || [];
    const fichesData = fichesRes.data || [];

    const metaRow = rawChapters.find((c: CloudRow) => c.id === syncMetaChapterId(trackId));
    const cloudMeta = parseCloudMeta(metaRow?.description);

    const chaptersData = rawChapters.filter(
      (c: CloudRow) =>
        c.id !== syncMetaChapterId(trackId) &&
        c.module_id !== "__ps_inbox__" &&
        c.module_id !== "__ps_threads__"
    );

    const deletedModuleSet = new Set(cloudMeta.deletedModuleIds);
    const deletedChapterSet = new Set(cloudMeta.deletedChapterIds);
    const deletedSessionSet = new Set(cloudMeta.deletedSessionIds);
    const deletedExerciseSet = new Set(cloudMeta.deletedExerciseIds);
    const deletedFicheSet = new Set(cloudMeta.deletedFicheIds);

    // 1. Partir du syllabus statique officiel (jamais du localStorage périmé !)
    await loadStaticTrackModules(trackId);
    const mergedModules: ModuleCoursBlock[] = cloneStaticCourses(trackId)
      .filter((m) => !deletedModuleSet.has(m.id))
      .map((m) => {
        const override = cloudMeta.customModules[m.id];
        return {
          ...m,
          ...(override
            ? {
                titre: override.titre,
                icon: override.icon,
                description: override.description,
                niveau: override.niveau || m.niveau,
              }
            : {}),
          chapitres: (m.chapitres || [])
            .filter((ch) => !deletedChapterSet.has(ch.id))
            .map((ch) => ({
              ...ch,
              moduleId: m.id,
              moduleName: override?.titre || m.titre,
              niveau: ch.niveau || m.niveau,
              cours: (ch.cours || []).filter((s) => !s.id || !deletedSessionSet.has(s.id)),
              tds: (ch.tds || []).filter((td) => !td.id || !deletedExerciseSet.has(td.id)),
              fiches: (ch.fiches || []).filter(
                (f) => !deletedFicheSet.has(f.id || "") && !deletedFicheSet.has(f.titre)
              ),
            })),
        };
      });

    // 2. Ajouter les modules personnalisés créés dans le Cloud
    Object.values(cloudMeta.customModules).forEach((cm) => {
      if (deletedModuleSet.has(cm.id)) return;
      if (!mergedModules.some((m) => m.id === cm.id)) {
        mergedModules.push({
          id: cm.id,
          titre: cm.titre,
          icon: cm.icon || "📚",
          description: cm.description || "Module de cours CPGE",
          niveau: cm.niveau || "spe",
          chapitres: [],
        });
      }
    });

    // 3. Regrouper les ressources Cloud par chapter_id
    const sessionsByChapter = new Map<string, CourseSession[]>();
    sessionsData.forEach((s: CloudRow) => {
      if (deletedSessionSet.has(s.id)) return;
      const sm = cloudMeta.sessionMeta[s.id] || {};
      const item: CourseSession = {
        id: s.id,
        titre: s.titre,
        sous: s.sous || "Séance de cours & Replay",
        support: s.support_url || undefined,
        supports: sm.supports,
        video: s.video_url || undefined,
        thumbnail: resolveSessionThumbnail(s.video_url, s.support_url, sm.thumbnail),
        isConcours: sm.isConcours,
        badge: sm.badge,
      };
      const arr = sessionsByChapter.get(s.chapter_id) || [];
      arr.push(item);
      sessionsByChapter.set(s.chapter_id, arr);
    });

    const exercisesByChapter = new Map<string, CourseExercise[]>();
    exercisesData.forEach((e: CloudRow) => {
      if (deletedExerciseSet.has(e.id)) return;
      const corrs: CorrigeItem[] = correctionsData
        .filter((c: CloudRow) => c.exercise_id === e.id)
        .map((c: CloudRow) => ({
          id: c.id,
          titre: c.titre,
          url: c.url,
          type: (c.type as "pdf" | "video") || "pdf",
        }));
      const item: CourseExercise = {
        id: e.id,
        titre: e.titre,
        sous: e.sous || "",
        enonce: e.enonce_url || undefined,
        correction: corrs.length > 0 ? corrs[0].url : undefined,
        corriges: corrs,
        video: e.video_url || undefined,
      };
      const arr = exercisesByChapter.get(e.chapter_id) || [];
      arr.push(item);
      exercisesByChapter.set(e.chapter_id, arr);
    });

    const fichesByChapter = new Map<string, CourseFiche[]>();
    fichesData.forEach((f: CloudRow) => {
      if (deletedFicheSet.has(f.id) || deletedFicheSet.has(f.titre)) return;
      const item: CourseFiche = {
        id: f.id,
        titre: f.titre,
        sous: f.sous || "Fiche de méthode & formulaire",
        url: f.url || "",
        thumbnail: f.url ? getDriveImageUrls(f.url)[0] : undefined,
      };
      const arr = fichesByChapter.get(f.chapter_id) || [];
      arr.push(item);
      fichesByChapter.set(f.chapter_id, arr);
    });

    // Helper de fusion sans écraser les éléments statiques existants
    const mergeById = <T extends { id?: string }>(baseList: T[], cloudList: T[]): T[] => {
      const result = [...baseList];
      cloudList.forEach((cloudItem) => {
        const idx = cloudItem.id ? result.findIndex((b) => b.id === cloudItem.id) : -1;
        if (idx >= 0) {
          result[idx] = { ...result[idx], ...cloudItem };
        } else {
          result.push(cloudItem);
        }
      });
      return result;
    };

    // 4. Fusionner les chapitres Supabase dans leurs modules cibles
    const dbChaptersByModule = new Map<string, typeof chaptersData>();
    chaptersData.forEach((ch: CloudRow) => {
      if (deletedChapterSet.has(ch.id)) return;
      const list = dbChaptersByModule.get(ch.module_id) || [];
      list.push(ch);
      dbChaptersByModule.set(ch.module_id, list);
    });

    const updated = mergedModules.map((block) => {
      const mergedChapitres = [...block.chapitres];
      const cloudChaps = dbChaptersByModule.get(block.id) || [];

      cloudChaps.forEach((ch: CloudRow) => {
        const cSessions = sessionsByChapter.get(ch.id) || [];
        const cExercises = exercisesByChapter.get(ch.id) || [];
        const cFiches = fichesByChapter.get(ch.id) || [];
        const chMeta = cloudMeta.chapterMeta[ch.id] || {};

        const idx = mergedChapitres.findIndex((c) => c.id === ch.id);
        if (idx >= 0) {
          const baseCh = mergedChapitres[idx];
          mergedChapitres[idx] = {
            ...baseCh,
            num: ch.num ?? baseCh.num,
            titre: ch.titre || baseCh.titre,
            description: ch.description !== null && ch.description !== undefined ? ch.description : baseCh.description,
            badge: ch.badge || baseCh.badge,
            moduleId: block.id,
            moduleName: block.titre,
            niveau: chMeta.niveau || baseCh.niveau || block.niveau,
            cours: mergeById(baseCh.cours || [], cSessions),
            tds: mergeById(baseCh.tds || [], cExercises),
            fiches: mergeById(baseCh.fiches || [], cFiches),
            ...(chMeta.videoOrder ? { videoOrder: chMeta.videoOrder } : {}),
            ...(chMeta.concoursVideoOrder ? { concoursVideoOrder: chMeta.concoursVideoOrder } : {}),
            ...(chMeta.hiddenVideoIds ? { hiddenVideoIds: chMeta.hiddenVideoIds } : {}),
            ...(chMeta.hiddenConcoursVideoIds
              ? { hiddenConcoursVideoIds: chMeta.hiddenConcoursVideoIds }
              : {}),
          };
        } else {
          mergedChapitres.push({
            id: ch.id,
            moduleId: block.id,
            moduleName: block.titre,
            niveau: chMeta.niveau || block.niveau,
            num: ch.num,
            titre: ch.titre,
            badge: ch.badge || "Spé MP / PSI / TSI",
            description: ch.description || "",
            cours: cSessions,
            tds: cExercises,
            fiches: cFiches,
            ...(chMeta.videoOrder ? { videoOrder: chMeta.videoOrder } : {}),
            ...(chMeta.concoursVideoOrder ? { concoursVideoOrder: chMeta.concoursVideoOrder } : {}),
            ...(chMeta.hiddenVideoIds ? { hiddenVideoIds: chMeta.hiddenVideoIds } : {}),
            ...(chMeta.hiddenConcoursVideoIds
              ? { hiddenConcoursVideoIds: chMeta.hiddenConcoursVideoIds }
              : {}),
          });
        }
      });

      // Appliquer aussi les métadonnées Cloud (videoOrder, hiddenVideoIds) aux chapitres statiques
      // qui n'ont pas encore de ligne dédiée dans `chapters`
      mergedChapitres.forEach((chap, i) => {
        const chMeta = cloudMeta.chapterMeta[chap.id];
        if (!chMeta) return;
        const nextChap = {
          ...chap,
          ...(chMeta.videoOrder ? { videoOrder: chMeta.videoOrder } : {}),
          ...(chMeta.concoursVideoOrder ? { concoursVideoOrder: chMeta.concoursVideoOrder } : {}),
          ...(chMeta.hiddenVideoIds ? { hiddenVideoIds: chMeta.hiddenVideoIds } : {}),
          ...(chMeta.hiddenConcoursVideoIds
            ? { hiddenConcoursVideoIds: chMeta.hiddenConcoursVideoIds }
            : {}),
        };
        if (nextChap.videoOrder && nextChap.cours && nextChap.cours.length > 1) {
          const orderIdx = new Map(nextChap.videoOrder.map((id, pos) => [id, pos]));
          nextChap.cours = [...nextChap.cours].sort((a, b) => {
            const pa = a.id && orderIdx.has(a.id) ? orderIdx.get(a.id)! : 9999;
            const pb = b.id && orderIdx.has(b.id) ? orderIdx.get(b.id)! : 9999;
            return pa - pb;
          });
        }
        mergedChapitres[i] = nextChap;
      });

      mergedChapitres.sort((a, b) => (a.num || 0) - (b.num || 0));
      return { ...block, chapitres: mergedChapitres };
    });

    const { data: healedUrls } = migrateCoursesDriveUrls(updated);
    const { data: healedUpdated } = mergeStaticCatalogAdditions(trackId, healedUrls, {
      modules: deletedModuleSet,
      chapters: deletedChapterSet,
      sessions: deletedSessionSet,
      exercises: deletedExerciseSet,
      fiches: deletedFicheSet,
    });
    saveLocalTombstones(trackId, {
      modules: [...deletedModuleSet],
      chapters: [...deletedChapterSet],
      sessions: [...deletedSessionSet],
      exercises: [...deletedExerciseSet],
      fiches: [...deletedFicheSet],
    });
    saveCoursesDB(trackId, healedUpdated);
    if (
      cloudMeta.chapterOrderByLevel &&
      ((cloudMeta.chapterOrderByLevel.sup && cloudMeta.chapterOrderByLevel.sup.length > 0) ||
        (cloudMeta.chapterOrderByLevel.spe && cloudMeta.chapterOrderByLevel.spe.length > 0))
    ) {
      saveChapterOrderByLevel(trackId, {
        ...getChapterOrderByLevel(trackId),
        ...cloudMeta.chapterOrderByLevel,
      });
    }
    emitSyncState({
      status: syncSnapshot.pendingWrites > 0 ? "syncing" : "synced",
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
    });
    return healedUpdated;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Error syncing courses from Supabase:", err);
    emitSyncState({
      status: "error",
      lastError: `Actualisation impossible pour le moment : ${msg}`,
    });
    return getCoursesDB(trackId);
  }
}

// ── 12. OPÉRATIONS MULTI-FILIÈRES (COPIER / DÉPLACER ENTRE BRANCHES) ──
// Chaque opération lit et écrit STRICTEMENT dans la filière concernée :
// aucune référence partagée entre filières, isolation garantie.

/**
 * Charge le catalogue complet (statique + ajouts enregistrés) d'une filière cible
 * pour les sélecteurs multi-filières et la fenêtre « Copier / Déplacer ».
 */
export async function loadTrackModulesForEditor(
  trackId: TrackId
): Promise<ModuleCoursBlock[]> {
  await ensureTrackCatalogLoaded(trackId);
  if (supabase) {
    try {
      return await syncCoursesFromSupabase(trackId);
    } catch {
      return getCoursesDB(trackId);
    }
  }
  return getCoursesDB(trackId);
}

/**
 * S'assure qu'un module existe dans `targetTrackId` (ex: « Physique des ondes »)
 * avant d'y copier un chapitre ou un document depuis une autre branche.
 */
export function ensureModuleExistsInTrack(
  targetTrackId: TrackId,
  moduleInfo: {
    id: string;
    titre: string;
    icon?: string;
    description?: string;
    niveau?: "sup" | "spe";
  }
): ModuleCoursBlock {
  const data = getCoursesDB(targetTrackId);
  const existing = data.find((m) => m.id === moduleInfo.id);
  if (existing) return existing;

  const newMod: ModuleCoursBlock = {
    id: moduleInfo.id,
    titre: moduleInfo.titre.trim(),
    icon: moduleInfo.icon || "📚",
    description: moduleInfo.description || "Module de cours CPGE",
    niveau: moduleInfo.niveau || "spe",
    chapitres: [],
  };
  data.push(newMod);
  clearLocalTombstone(targetTrackId, "modules", newMod.id);
  saveCoursesDB(targetTrackId, data);

  enqueueCloudWrite(targetTrackId, `Création module « ${newMod.titre} »`, async () => {
    if (!supabase) return;
    await mutateCloudMeta(targetTrackId, (meta) => {
      meta.deletedModuleIds = meta.deletedModuleIds.filter((x) => x !== newMod.id);
      meta.customModules[newMod.id] = {
        id: newMod.id,
        titre: newMod.titre,
        icon: newMod.icon || "📚",
        description: newMod.description || "",
        niveau: newMod.niveau,
      };
    });
  });

  return newMod;
}

/**
 * Copie ou déplace une vidéo, un extrait de concours (vidéo) ou un polycopié PDF
 * vers n'importe quelle filière / module / chapitre.
 */
export function copyOrMoveSessionAcrossTracks(params: {
  sourceTrackId: TrackId;
  sourceModuleId: string;
  sourceChapterId: string;
  targetTrackId: TrackId;
  targetModuleId: string;
  targetChapterId: string;
  mode: "copy" | "move";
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
  };
  insertAt?: "start" | "end" | number;
  targetIsConcours?: boolean;
  sourceIsConcours?: boolean;
}): boolean {
  const {
    sourceTrackId,
    sourceModuleId,
    sourceChapterId,
    targetTrackId,
    targetModuleId,
    targetChapterId,
    mode,
    videoData,
    insertAt = "end",
    targetIsConcours = false,
    sourceIsConcours = false,
  } = params;

  // Même filière + déplacement : réutilise la logique native atomique
  if (mode === "move" && sourceTrackId === targetTrackId) {
    return transferVideoBetweenChapters(
      sourceTrackId,
      sourceModuleId,
      sourceChapterId,
      targetModuleId,
      targetChapterId,
      videoData,
      insertAt,
      targetIsConcours,
      sourceIsConcours
    );
  }

  // 1. Ajouter dans la filière / chapitre de destination
  const targetData = getCoursesDB(targetTrackId);
  const { moduleItem: targetMod, chapter: targetChap } = findModuleAndChapter(
    targetData,
    targetModuleId,
    targetChapterId
  );
  if (!targetMod || !targetChap) return false;

  const newSessionId = `${mode === "copy" ? "copied" : "transferred"}-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 6)}`;

  const newSession: CourseSession = {
    id: newSessionId,
    titre: videoData.titre.trim(),
    sous:
      videoData.sous?.trim() ||
      (targetIsConcours
        ? "Extrait de Concours CPGE"
        : videoData.video?.trim()
        ? "Séance de cours"
        : "Support officiel rédigé par Pr. Hassan EDDAMS"),
    video: (videoData.video || "").trim(),
    support: videoData.support?.trim() || undefined,
    supports: videoData.supports ? videoData.supports.map((s) => ({ ...s })) : undefined,
    thumbnail: resolveSessionThumbnail(videoData.video, videoData.support, videoData.thumbnail),
    isConcours: targetIsConcours,
    badge:
      videoData.badge ||
      (targetIsConcours ? "Concours CPGE" : mode === "copy" ? "Séance copiée" : "Séance déplacée"),
  };

  if (!targetChap.cours) targetChap.cours = [];
  if (insertAt === "start" || insertAt === 0) {
    targetChap.cours = [newSession, ...targetChap.cours];
  } else if (typeof insertAt === "number" && insertAt > 0 && insertAt < targetChap.cours.length) {
    targetChap.cours.splice(insertAt, 0, newSession);
  } else {
    targetChap.cours.push(newSession);
  }

  if (targetIsConcours) {
    if (targetChap.concoursVideoOrder) {
      if (insertAt === "start" || insertAt === 0) targetChap.concoursVideoOrder.unshift(newSessionId);
      else targetChap.concoursVideoOrder.push(newSessionId);
    }
  } else if (targetChap.videoOrder) {
    if (insertAt === "start" || insertAt === 0) targetChap.videoOrder.unshift(newSessionId);
    else targetChap.videoOrder.push(newSessionId);
  }

  saveCoursesDB(targetTrackId, targetData);
  const targetChapterSnap = { ...targetChap };

  enqueueCloudWrite(
    targetTrackId,
    `${mode === "copy" ? "Copie" : "Déplacement"} « ${newSession.titre} »`,
    async () => {
      if (!supabase) return;
      await ensureChapterInSupabase(targetTrackId, targetMod.id, targetChapterSnap);
      const { error } = await secureWrite(
        targetTrackId,
        "sessions",
        [
          {
            id: newSession.id,
            chapter_id: targetChapterSnap.id,
            titre: newSession.titre,
            sous: newSession.sous || null,
            support_url: newSession.support || null,
            video_url: newSession.video || null,
          },
        ],
        { onConflict: "track_id,id" }
      );
      if (error) throw new Error(error.message);

      await mutateCloudMeta(targetTrackId, (meta) => {
        meta.sessionMeta[newSessionId] = {
          supports: newSession.supports,
          isConcours: newSession.isConcours,
          badge: newSession.badge,
          thumbnail: newSession.thumbnail,
        };
        meta.chapterMeta[targetChapterSnap.id] = {
          ...meta.chapterMeta[targetChapterSnap.id],
          videoOrder: targetChapterSnap.videoOrder,
          concoursVideoOrder: targetChapterSnap.concoursVideoOrder,
        };
      });
    }
  );

  // 2. Si déplacement inter-filières : retirer de la source uniquement
  if (mode === "move") {
    if (videoData.isCustom) {
      deleteSessionFromChapter(sourceTrackId, sourceModuleId, sourceChapterId, videoData.id);
    } else {
      removeVideoFromChapter(
        sourceTrackId,
        sourceModuleId,
        sourceChapterId,
        videoData.id,
        sourceIsConcours
      );
    }
  }

  return true;
}

/**
 * Copie ou déplace une fiche de résumé / synthèse PDF vers une autre filière / module / chapitre.
 */
export function copyOrMoveFicheAcrossTracks(params: {
  sourceTrackId: TrackId;
  sourceModuleId: string;
  sourceChapterId: string;
  targetTrackId: TrackId;
  targetModuleId: string;
  targetChapterId: string;
  mode: "copy" | "move";
  fiche: { id?: string; titre: string; sous?: string; url: string };
}): boolean {
  const {
    sourceTrackId,
    sourceModuleId,
    sourceChapterId,
    targetTrackId,
    targetModuleId,
    targetChapterId,
    mode,
    fiche,
  } = params;

  const created = addFicheToChapter(targetTrackId, targetModuleId, targetChapterId, {
    titre: fiche.titre.trim(),
    sous: fiche.sous?.trim(),
    drivePdfUrl: fiche.url.trim(),
  });
  if (!created) return false;

  if (mode === "move") {
    deleteFicheFromChapter(
      sourceTrackId,
      sourceModuleId,
      sourceChapterId,
      fiche.id || fiche.titre
    );
  }
  return true;
}

/**
 * Copie ou déplace un TD / exercice (+ tous ses corrigés + vidéo) vers une autre filière / module / chapitre.
 */
export function copyOrMoveExerciseAcrossTracks(params: {
  sourceTrackId: TrackId;
  sourceModuleId: string;
  sourceChapterId: string;
  targetTrackId: TrackId;
  targetModuleId: string;
  targetChapterId: string;
  mode: "copy" | "move";
  exercise: CourseExercise;
}): boolean {
  const {
    sourceTrackId,
    sourceModuleId,
    sourceChapterId,
    targetTrackId,
    targetModuleId,
    targetChapterId,
    mode,
    exercise,
  } = params;

  const corriges: { titre: string; url: string; type?: "pdf" | "video" }[] = [];
  if (Array.isArray(exercise.corriges) && exercise.corriges.length > 0) {
    for (const c of exercise.corriges) {
      if (c.url && c.url.trim()) {
        corriges.push({
          titre: c.titre || "Corrigé rédigé",
          url: c.url.trim(),
          type: c.type || "pdf",
        });
      }
    }
  } else if (exercise.correction && exercise.correction.trim()) {
    corriges.push({
      titre: "Corrigé officiel rédigé",
      url: exercise.correction.trim(),
      type: "pdf",
    });
  }

  const created = addExerciseToChapter(targetTrackId, targetModuleId, targetChapterId, {
    titre: exercise.titre.trim(),
    sous: exercise.sous?.trim(),
    enonceUrl: exercise.enonce?.trim() || undefined,
    corriges,
    videoUrl: exercise.video?.trim() || undefined,
  });
  if (!created) return false;

  if (mode === "move" && exercise.id) {
    deleteExerciseFromChapter(sourceTrackId, sourceModuleId, sourceChapterId, exercise.id);
  }
  return true;
}

/**
 * Copie un chapitre entier (métadonnées + séances + TD + corrigés + fiches)
 * vers une ou plusieurs autres filières, en créant automatiquement le module
 * parent s'il n'existe pas encore dans la branche cible.
 */
export function copyChapterToTracks(
  sourceTrackId: TrackId,
  sourceModuleId: string,
  sourceChapterId: string,
  targetTrackIds: TrackId[]
): { succeeded: TrackId[]; skipped: TrackId[] } {
  const sourceData = getCoursesDB(sourceTrackId);
  const { moduleItem: srcMod, chapter: srcChap } = findModuleAndChapter(
    sourceData,
    sourceModuleId,
    sourceChapterId
  );
  const succeeded: TrackId[] = [];
  const skipped: TrackId[] = [];
  if (!srcMod || !srcChap) return { succeeded, skipped };

  for (const targetTrackId of targetTrackIds) {
    if (targetTrackId === sourceTrackId) {
      skipped.push(targetTrackId);
      continue;
    }

    ensureModuleExistsInTrack(targetTrackId, {
      id: srcMod.id,
      titre: srcMod.titre,
      icon: srcMod.icon,
      description: srcMod.description,
      niveau: srcMod.niveau,
    });

    const targetData = getCoursesDB(targetTrackId);
    const targetMod = targetData.find((m) => m.id === srcMod.id);
    if (!targetMod) {
      skipped.push(targetTrackId);
      continue;
    }

    const exists = targetMod.chapitres.some((c) => c.id === srcChap.id);
    const destChapId = exists ? `${srcChap.id}-${targetTrackId.toLowerCase()}` : srcChap.id;
    const alreadyExact = targetMod.chapitres.some((c) => c.id === destChapId);
    if (alreadyExact) {
      skipped.push(targetTrackId);
      continue;
    }

    const createdChap = addChapterToModule(targetTrackId, targetMod.id, {
      id: destChapId,
      num: srcChap.num,
      titre: srcChap.titre,
      description: srcChap.description || "",
      badge: srcChap.badge || `Spé ${targetTrackId}`,
    });
    if (!createdChap) {
      skipped.push(targetTrackId);
      continue;
    }

    for (const s of srcChap.cours || []) {
      addSessionToChapter(targetTrackId, targetMod.id, createdChap.id, {
        titre: s.titre,
        sous: s.sous,
        videoUrl: s.video,
        supportUrl: s.support,
        supports: s.supports ? s.supports.map((x) => ({ ...x })) : undefined,
        isConcours: s.isConcours,
      });
    }

    for (const td of srcChap.tds || []) {
      const corriges = Array.isArray(td.corriges)
        ? td.corriges
            .filter((c) => c.url && c.url.trim())
            .map((c) => ({ titre: c.titre, url: c.url.trim(), type: c.type || "pdf" }))
        : td.correction
        ? [{ titre: "Corrigé officiel rédigé", url: td.correction.trim(), type: "pdf" as const }]
        : [];
      addExerciseToChapter(targetTrackId, targetMod.id, createdChap.id, {
        titre: td.titre,
        sous: td.sous,
        enonceUrl: td.enonce,
        corriges,
        videoUrl: td.video,
      });
    }

    for (const f of srcChap.fiches || []) {
      addFicheToChapter(targetTrackId, targetMod.id, createdChap.id, {
        titre: f.titre,
        sous: f.sous,
        drivePdfUrl: f.url,
      });
    }

    succeeded.push(targetTrackId);
  }

  return { succeeded, skipped };
}
