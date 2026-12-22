import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import { DEFAULT_TRACK, normalizeTrack, type TrackId } from "@/lib/tracks";
import type {
  MasteryLevel,
  StudentChapterWorkspace,
  StudentWorkspaceItem,
  WorkspaceItemCategory,
  WorkspaceItemPriority,
  WorkspaceItemStatus,
  WorkspaceSchemaMode,
  WorkspaceStorageBackend,
} from "@/types/studentWorkspace";

const WORKSPACE_TABLE = "student_chapter_workspace";
const CHECKLIST_META_ID = "__ps_checklist_meta__";

// Repli mémoire borné (dev local sans Supabase ou avant exécution de la migration SQL)
const memoryStoreByKey = new Map<string, StudentChapterWorkspace>();

// Détection mémorisée de la présence des colonnes dédiées de checklist
let cachedChecklistColumnsAvailable: boolean | null = null;

const VALID_CATEGORIES = new Set<WorkspaceItemCategory>([
  "exercice",
  "notion",
  "methode",
  "objectif",
]);
const VALID_STATUSES = new Set<WorkspaceItemStatus>(["todo", "in_progress", "done"]);
const VALID_PRIORITIES = new Set<WorkspaceItemPriority>(["basse", "normale", "haute"]);

function isMissingTableError(
  err: { code?: string; message?: string } | null | undefined
): boolean {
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

function isMissingColumnError(
  err: { code?: string; message?: string } | null | undefined
): boolean {
  if (!err) return false;
  const code = (err.code || "").toUpperCase();
  const msg = (err.message || "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    (msg.includes("column") &&
      (msg.includes("is_completed") ||
        msg.includes("checked_notions") ||
        msg.includes("completed_at")))
  );
}

export function sanitizeMasteryLevel(raw: unknown): MasteryLevel {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(5, Math.round(n))) as MasteryLevel;
}

export function sanitizeCheckedNotions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    const clean = entry.trim().slice(0, 64);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 200) break;
  }
  return out;
}

function sanitizeCompletedAt(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 40);
  if (!trimmed) return null;
  const parsed = Date.parse(trimmed);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

interface RawChecklistMeta {
  id?: string;
  __psMeta?: string;
  isCompleted?: unknown;
  checkedNotions?: unknown;
  completedAt?: unknown;
}

function extractChecklistMetaAndItems(raw: unknown): {
  items: StudentWorkspaceItem[];
  meta: { isCompleted: boolean; checkedNotions: string[]; completedAt: string | null } | null;
} {
  if (!Array.isArray(raw)) return { items: [], meta: null };
  let meta: { isCompleted: boolean; checkedNotions: string[]; completedAt: string | null } | null =
    null;
  const regularRaw: unknown[] = [];

  for (const entry of raw) {
    if (
      entry &&
      typeof entry === "object" &&
      ((entry as RawChecklistMeta).id === CHECKLIST_META_ID ||
        (entry as RawChecklistMeta).__psMeta === "checklist_v1")
    ) {
      const m = entry as RawChecklistMeta;
      meta = {
        isCompleted: Boolean(m.isCompleted),
        checkedNotions: sanitizeCheckedNotions(m.checkedNotions),
        completedAt: sanitizeCompletedAt(m.completedAt),
      };
      continue;
    }
    regularRaw.push(entry);
  }

  return { items: sanitizeWorkspaceItems(regularRaw), meta };
}

function packItemsWithChecklistMeta(
  items: StudentWorkspaceItem[],
  checklist: { isCompleted: boolean; checkedNotions: string[]; completedAt: string | null }
): unknown[] {
  const cleanItems = sanitizeWorkspaceItems(items);
  const hasChecklistData =
    checklist.isCompleted || checklist.checkedNotions.length > 0 || Boolean(checklist.completedAt);
  if (!hasChecklistData) return cleanItems;
  return [
    ...cleanItems,
    {
      id: CHECKLIST_META_ID,
      __psMeta: "checklist_v1",
      isCompleted: checklist.isCompleted,
      checkedNotions: checklist.checkedNotions,
      completedAt: checklist.completedAt,
    },
  ];
}

export function sanitizeWorkspaceItems(raw: unknown): StudentWorkspaceItem[] {
  if (!Array.isArray(raw)) return [];
  const nowIso = new Date().toISOString();
  const seen = new Set<string>();
  const cleaned: StudentWorkspaceItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    if (obj.id === CHECKLIST_META_ID || obj.__psMeta === "checklist_v1") continue;

    const rawId = typeof obj.id === "string" ? obj.id.trim().slice(0, 80) : "";
    const id = rawId || `item_${cleaned.length + 1}_${Date.now().toString(36)}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const title = typeof obj.title === "string" ? obj.title.trim().slice(0, 180) : "";
    const content = typeof obj.content === "string" ? obj.content.trim().slice(0, 4000) : "";
    if (!title && !content) continue;

    const category = VALID_CATEGORIES.has(obj.category as WorkspaceItemCategory)
      ? (obj.category as WorkspaceItemCategory)
      : "exercice";
    const status = VALID_STATUSES.has(obj.status as WorkspaceItemStatus)
      ? (obj.status as WorkspaceItemStatus)
      : "todo";
    const priority = VALID_PRIORITIES.has(obj.priority as WorkspaceItemPriority)
      ? (obj.priority as WorkspaceItemPriority)
      : "normale";

    cleaned.push({
      id,
      category,
      title: title || "Note personnelle",
      content,
      priority,
      status,
      createdAt:
        typeof obj.createdAt === "string" && obj.createdAt.trim()
          ? obj.createdAt.trim().slice(0, 40)
          : nowIso,
      updatedAt:
        typeof obj.updatedAt === "string" && obj.updatedAt.trim()
          ? obj.updatedAt.trim().slice(0, 40)
          : nowIso,
    });

    if (cleaned.length >= 80) break;
  }

  return cleaned;
}

export function sanitizeFreeNotes(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.slice(0, 8000);
}

export function sanitizeChapterId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/[^a-zA-Z0-9._:-]/g, "").slice(0, 120);
}

interface WorkspaceDbRow {
  id: string;
  user_id?: string | null;
  user_email: string;
  track_id: string;
  chapter_id: string;
  mastery_level: number;
  items: unknown;
  free_notes?: string | null;
  is_completed?: boolean | null;
  checked_notions?: unknown;
  completed_at?: string | null;
  updated_at?: string | null;
}

function makeCompositeKey(userEmail: string, trackId: TrackId, chapterId: string): string {
  return `${userEmail}::${trackId}::${chapterId}`;
}

function rowToWorkspace(row: WorkspaceDbRow, upgraded: boolean): StudentChapterWorkspace {
  const trackId = normalizeTrack(row.track_id) ?? DEFAULT_TRACK;
  const { items, meta } = extractChecklistMetaAndItems(row.items);

  const upgradedNotions = upgraded ? sanitizeCheckedNotions(row.checked_notions) : [];
  const isCompleted = upgraded
    ? Boolean(row.is_completed) || Boolean(meta?.isCompleted)
    : Boolean(meta?.isCompleted ?? false);
  const checkedNotions = upgraded
    ? upgradedNotions.length > 0
      ? upgradedNotions
      : meta?.checkedNotions ?? []
    : meta?.checkedNotions ?? [];
  const completedAt = upgraded
    ? sanitizeCompletedAt(row.completed_at) ?? meta?.completedAt ?? null
    : meta?.completedAt ?? null;

  return {
    trackId,
    chapterId: row.chapter_id,
    masteryLevel: sanitizeMasteryLevel(row.mastery_level),
    items,
    freeNotes: sanitizeFreeNotes(row.free_notes),
    isCompleted,
    checkedNotions,
    completedAt,
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function listFromMemory(
  cleanEmail: string,
  trackId?: TrackId
): Record<string, StudentChapterWorkspace> {
  const prefix = trackId ? `${cleanEmail}::${trackId}::` : `${cleanEmail}::`;
  const result: Record<string, StudentChapterWorkspace> = {};
  for (const [key, ws] of memoryStoreByKey.entries()) {
    if (key.startsWith(prefix)) {
      result[ws.chapterId] = ws;
    }
  }
  return result;
}

export async function listStudentWorkspacesCloud(
  userEmail: string,
  trackId?: TrackId
): Promise<{
  workspaces: Record<string, StudentChapterWorkspace>;
  storage: WorkspaceStorageBackend;
  schemaMode: WorkspaceSchemaMode;
}> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail) {
    return { workspaces: {}, storage: "memory", schemaMode: "legacy_jsonb" };
  }

  const { client } = getServerSupabase();
  if (!client) {
    return {
      workspaces: listFromMemory(cleanEmail, trackId),
      storage: "memory",
      schemaMode: "upgraded",
    };
  }

  // Tentative avec les colonnes dédiées si elles ne sont pas déjà connues absentes
  if (cachedChecklistColumnsAvailable !== false) {
    let query = client
      .from(WORKSPACE_TABLE)
      .select(
        "id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, is_completed, checked_notions, completed_at, updated_at"
      )
      .eq("user_email", cleanEmail)
      .neq("chapter_id", "__ps_video_progress__");

    if (trackId) query = query.eq("track_id", trackId);

    const { data, error } = await query.order("updated_at", { ascending: false }).limit(500);

    if (!error && Array.isArray(data)) {
      cachedChecklistColumnsAvailable = true;
      const map: Record<string, StudentChapterWorkspace> = {};
      for (const row of data as WorkspaceDbRow[]) {
        const ws = rowToWorkspace(row, true);
        map[ws.chapterId] = ws;
      }
      return { workspaces: map, storage: "supabase", schemaMode: "upgraded" };
    }

    if (isMissingColumnError(error)) {
      cachedChecklistColumnsAvailable = false;
    } else if (isMissingTableError(error)) {
      return {
        workspaces: listFromMemory(cleanEmail, trackId),
        storage: "table_missing",
        schemaMode: "legacy_jsonb",
      };
    } else {
      console.warn("[StudentWorkspaceStore] list (upgraded) failed:", error?.message);
    }
  }

  // Mode rétro-compatible : lit les colonnes historiques + métadonnée JSONB `__ps_checklist_meta__`
  let legacyQuery = client
    .from(WORKSPACE_TABLE)
    .select("id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, updated_at")
    .eq("user_email", cleanEmail)
    .neq("chapter_id", "__ps_video_progress__");

  if (trackId) legacyQuery = legacyQuery.eq("track_id", trackId);

  const { data: legacyData, error: legacyErr } = await legacyQuery
    .order("updated_at", { ascending: false })
    .limit(500);

  if (!legacyErr && Array.isArray(legacyData)) {
    const map: Record<string, StudentChapterWorkspace> = {};
    for (const row of legacyData as WorkspaceDbRow[]) {
      const ws = rowToWorkspace(row, false);
      map[ws.chapterId] = ws;
    }
    return { workspaces: map, storage: "supabase", schemaMode: "legacy_jsonb" };
  }

  if (isMissingTableError(legacyErr)) {
    return {
      workspaces: listFromMemory(cleanEmail, trackId),
      storage: "table_missing",
      schemaMode: "legacy_jsonb",
    };
  }

  console.warn("[StudentWorkspaceStore] list failed:", legacyErr?.message);
  return {
    workspaces: listFromMemory(cleanEmail, trackId),
    storage: "memory",
    schemaMode: "legacy_jsonb",
  };
}

async function getSingleWorkspaceCloud(
  userEmail: string,
  trackId: TrackId,
  chapterId: string
): Promise<StudentChapterWorkspace | null> {
  const compositeId = makeCompositeKey(userEmail, trackId, chapterId);
  const { client } = getServerSupabase();
  if (!client) {
    return memoryStoreByKey.get(compositeId) ?? null;
  }

  const cols =
    cachedChecklistColumnsAvailable !== false
      ? "id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, is_completed, checked_notions, completed_at, updated_at"
      : "id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, updated_at";

  const { data, error } = await client
    .from(WORKSPACE_TABLE)
    .select(cols)
    .eq("id", compositeId)
    .maybeSingle();

  if (error && isMissingColumnError(error)) {
    cachedChecklistColumnsAvailable = false;
    const retry = await client
      .from(WORKSPACE_TABLE)
      .select("id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, updated_at")
      .eq("id", compositeId)
      .maybeSingle();
    if (!retry.error && retry.data) {
      return rowToWorkspace(retry.data as unknown as WorkspaceDbRow, false);
    }
    return null;
  }

  if (!error && data) {
    return rowToWorkspace(
      data as unknown as WorkspaceDbRow,
      cachedChecklistColumnsAvailable !== false
    );
  }
  return memoryStoreByKey.get(compositeId) ?? null;
}

export interface UpsertWorkspaceParams {
  userEmail: string;
  userId?: string | null;
  trackId: TrackId;
  chapterId: string;
  masteryLevel?: unknown;
  items?: unknown;
  freeNotes?: unknown;
  isCompleted?: unknown;
  checkedNotions?: unknown;
  completedAt?: unknown;
}

export async function upsertStudentWorkspaceCloud(params: UpsertWorkspaceParams): Promise<{
  ok: boolean;
  storage: WorkspaceStorageBackend;
  schemaMode: WorkspaceSchemaMode;
  workspace: StudentChapterWorkspace;
}> {
  const cleanEmail = params.userEmail.trim().toLowerCase();
  const cleanChapterId = sanitizeChapterId(params.chapterId);
  const trackId = normalizeTrack(params.trackId) ?? DEFAULT_TRACK;
  const nowIso = new Date().toISOString();

  // Fusion sûre : si certains champs sont omis, on préserve la valeur existante en base
  const needsMerge =
    params.masteryLevel === undefined ||
    params.items === undefined ||
    params.freeNotes === undefined ||
    params.isCompleted === undefined ||
    params.checkedNotions === undefined;

  const existing =
    needsMerge && cleanEmail && cleanChapterId
      ? await getSingleWorkspaceCloud(cleanEmail, trackId, cleanChapterId)
      : null;

  const nextMastery =
    params.masteryLevel !== undefined
      ? sanitizeMasteryLevel(params.masteryLevel)
      : existing?.masteryLevel ?? 0;

  const nextItems =
    params.items !== undefined
      ? sanitizeWorkspaceItems(params.items)
      : existing?.items ?? [];

  const nextFreeNotes =
    params.freeNotes !== undefined
      ? sanitizeFreeNotes(params.freeNotes)
      : existing?.freeNotes ?? "";

  const nextCompleted =
    params.isCompleted !== undefined
      ? Boolean(params.isCompleted)
      : Boolean(existing?.isCompleted);

  const nextCheckedNotions =
    params.checkedNotions !== undefined
      ? sanitizeCheckedNotions(params.checkedNotions)
      : existing?.checkedNotions ?? [];

  let nextCompletedAt: string | null = existing?.completedAt ?? null;
  if (params.completedAt !== undefined) {
    nextCompletedAt = sanitizeCompletedAt(params.completedAt);
  } else if (params.isCompleted !== undefined) {
    nextCompletedAt = nextCompleted ? existing?.completedAt || nowIso : null;
  }

  const workspace: StudentChapterWorkspace = {
    trackId,
    chapterId: cleanChapterId,
    masteryLevel: nextMastery,
    items: nextItems,
    freeNotes: nextFreeNotes,
    isCompleted: nextCompleted,
    checkedNotions: nextCheckedNotions,
    completedAt: nextCompletedAt,
    updatedAt: nowIso,
  };

  if (!cleanEmail || !cleanChapterId) {
    return { ok: false, storage: "memory", schemaMode: "legacy_jsonb", workspace };
  }

  const compositeId = makeCompositeKey(cleanEmail, trackId, cleanChapterId);

  const { client } = getServerSupabase();
  if (!client) {
    memoryStoreByKey.set(compositeId, workspace);
    return { ok: true, storage: "memory", schemaMode: "upgraded", workspace };
  }

  // 1. Écriture directe dans les colonnes dédiées (après migration SQL)
  if (cachedChecklistColumnsAvailable !== false) {
    const { error } = await client.from(WORKSPACE_TABLE).upsert(
      {
        id: compositeId,
        user_id: params.userId || null,
        user_email: cleanEmail,
        track_id: trackId,
        chapter_id: cleanChapterId,
        mastery_level: workspace.masteryLevel,
        items: workspace.items,
        free_notes: workspace.freeNotes,
        is_completed: workspace.isCompleted ?? false,
        checked_notions: workspace.checkedNotions ?? [],
        completed_at: workspace.completedAt ?? null,
        updated_at: nowIso,
      },
      { onConflict: "id" }
    );

    if (!error) {
      cachedChecklistColumnsAvailable = true;
      return { ok: true, storage: "supabase", schemaMode: "upgraded", workspace };
    }

    if (isMissingColumnError(error)) {
      cachedChecklistColumnsAvailable = false;
    } else if (isMissingTableError(error)) {
      memoryStoreByKey.set(compositeId, workspace);
      return { ok: true, storage: "table_missing", schemaMode: "legacy_jsonb", workspace };
    } else {
      console.warn("[StudentWorkspaceStore] upsert (upgraded) failed:", error.message);
      return { ok: false, storage: "supabase", schemaMode: "upgraded", workspace };
    }
  }

  // 2. Écriture rétro-compatible sur le schéma actuel (checklist stockée dans JSONB `items`)
  const packedItems = packItemsWithChecklistMeta(workspace.items, {
    isCompleted: Boolean(workspace.isCompleted),
    checkedNotions: workspace.checkedNotions ?? [],
    completedAt: workspace.completedAt ?? null,
  });

  const { error: legacyErr } = await client.from(WORKSPACE_TABLE).upsert(
    {
      id: compositeId,
      user_id: params.userId || null,
      user_email: cleanEmail,
      track_id: trackId,
      chapter_id: cleanChapterId,
      mastery_level: workspace.masteryLevel,
      items: packedItems,
      free_notes: workspace.freeNotes,
      updated_at: nowIso,
    },
    { onConflict: "id" }
  );

  if (!legacyErr) {
    return { ok: true, storage: "supabase", schemaMode: "legacy_jsonb", workspace };
  }

  if (isMissingTableError(legacyErr)) {
    memoryStoreByKey.set(compositeId, workspace);
    return { ok: true, storage: "table_missing", schemaMode: "legacy_jsonb", workspace };
  }

  console.warn("[StudentWorkspaceStore] upsert failed:", legacyErr.message);
  return { ok: false, storage: "supabase", schemaMode: "legacy_jsonb", workspace };
}
