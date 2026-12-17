import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import { DEFAULT_TRACK, normalizeTrack, type TrackId } from "@/lib/tracks";
import type {
  MasteryLevel,
  StudentChapterWorkspace,
  StudentWorkspaceItem,
  WorkspaceItemCategory,
  WorkspaceItemPriority,
  WorkspaceItemStatus,
  WorkspaceStorageBackend,
} from "@/types/studentWorkspace";

const WORKSPACE_TABLE = "student_chapter_workspace";

// Repli mémoire borné (dev local sans Supabase ou avant exécution de la migration SQL)
const memoryStoreByKey = new Map<string, StudentChapterWorkspace>();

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

export function sanitizeMasteryLevel(raw: unknown): MasteryLevel {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(5, Math.round(n))) as MasteryLevel;
}

export function sanitizeWorkspaceItems(raw: unknown): StudentWorkspaceItem[] {
  if (!Array.isArray(raw)) return [];
  const nowIso = new Date().toISOString();
  const seen = new Set<string>();
  const cleaned: StudentWorkspaceItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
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
  updated_at?: string | null;
}

function makeCompositeKey(userEmail: string, trackId: TrackId, chapterId: string): string {
  return `${userEmail}::${trackId}::${chapterId}`;
}

function rowToWorkspace(row: WorkspaceDbRow): StudentChapterWorkspace {
  const trackId = normalizeTrack(row.track_id) ?? DEFAULT_TRACK;
  return {
    trackId,
    chapterId: row.chapter_id,
    masteryLevel: sanitizeMasteryLevel(row.mastery_level),
    items: sanitizeWorkspaceItems(row.items),
    freeNotes: sanitizeFreeNotes(row.free_notes),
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
}> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail) {
    return { workspaces: {}, storage: "memory" };
  }

  const { client } = getServerSupabase();
  if (!client) {
    return { workspaces: listFromMemory(cleanEmail, trackId), storage: "memory" };
  }

  let query = client
    .from(WORKSPACE_TABLE)
    .select("id, user_id, user_email, track_id, chapter_id, mastery_level, items, free_notes, updated_at")
    .eq("user_email", cleanEmail);

  if (trackId) {
    query = query.eq("track_id", trackId);
  }

  const { data, error } = await query.order("updated_at", { ascending: false }).limit(200);

  if (!error && Array.isArray(data)) {
    const map: Record<string, StudentChapterWorkspace> = {};
    for (const row of data as WorkspaceDbRow[]) {
      const ws = rowToWorkspace(row);
      map[ws.chapterId] = ws;
    }
    return { workspaces: map, storage: "supabase" };
  }

  if (isMissingTableError(error)) {
    return { workspaces: listFromMemory(cleanEmail, trackId), storage: "table_missing" };
  }

  console.warn("[StudentWorkspaceStore] list failed:", error?.message);
  return { workspaces: listFromMemory(cleanEmail, trackId), storage: "memory" };
}

export async function upsertStudentWorkspaceCloud(params: {
  userEmail: string;
  userId?: string | null;
  trackId: TrackId;
  chapterId: string;
  masteryLevel: unknown;
  items: unknown;
  freeNotes: unknown;
}): Promise<{
  ok: boolean;
  storage: WorkspaceStorageBackend;
  workspace: StudentChapterWorkspace;
}> {
  const cleanEmail = params.userEmail.trim().toLowerCase();
  const cleanChapterId = sanitizeChapterId(params.chapterId);
  const trackId = normalizeTrack(params.trackId) ?? DEFAULT_TRACK;
  const nowIso = new Date().toISOString();

  const workspace: StudentChapterWorkspace = {
    trackId,
    chapterId: cleanChapterId,
    masteryLevel: sanitizeMasteryLevel(params.masteryLevel),
    items: sanitizeWorkspaceItems(params.items),
    freeNotes: sanitizeFreeNotes(params.freeNotes),
    updatedAt: nowIso,
  };

  if (!cleanEmail || !cleanChapterId) {
    return { ok: false, storage: "memory", workspace };
  }

  const compositeId = makeCompositeKey(cleanEmail, trackId, cleanChapterId);

  const { client } = getServerSupabase();
  if (!client) {
    memoryStoreByKey.set(compositeId, workspace);
    return { ok: true, storage: "memory", workspace };
  }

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
      updated_at: nowIso,
    },
    { onConflict: "id" }
  );

  if (!error) {
    return { ok: true, storage: "supabase", workspace };
  }

  if (isMissingTableError(error)) {
    memoryStoreByKey.set(compositeId, workspace);
    return { ok: true, storage: "table_missing", workspace };
  }

  console.warn("[StudentWorkspaceStore] upsert failed:", error.message);
  return { ok: false, storage: "supabase", workspace };
}
