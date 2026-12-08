import crypto from "crypto";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  AiEscalationReason,
  ProfessorDeliveryChannel,
  ProfessorInboxItem,
  ProfessorReplyEntry,
} from "@/types/ai";

const INBOX_TABLE = "professor_inbox";
const FALLBACK_CHAPTERS_TABLE = "chapters";
const FALLBACK_MODULE_ID = "__ps_inbox__";

// Repli ultime en mémoire uniquement si Supabase n'est pas configuré en dev local
const memoryInbox: ProfessorInboxItem[] = [];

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

interface InboxDbRow {
  id: string;
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  status: "new" | "resolved";
  student_name: string;
  student_email: string;
  student_phone: string;
  student_filiere: string;
  student_message: string;
  ai_summary?: string | null;
  image_data_url?: string | null;
  current_path?: string | null;
  delivered_via?: string | null;
  created_at?: string | null;
  resolved_at?: string | null;
  resolved_by?: string | null;
  professor_replies?: ProfessorReplyEntry[] | null;
  student_unread?: boolean | null;
}

function normalizeReplies(raw: unknown): ProfessorReplyEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (r): r is ProfessorReplyEntry =>
        Boolean(r) &&
        typeof r === "object" &&
        typeof (r as ProfessorReplyEntry).text === "string"
    )
    .map((r) => ({
      id: r.id || `rep-${Date.now()}`,
      authorName: r.authorName || "Professeur PrépaSciences",
      pole: r.pole === "maths" ? "maths" : "pc",
      text: r.text,
      imageDataUrl: r.imageDataUrl || undefined,
      createdAt: r.createdAt || new Date().toISOString(),
    }));
}

function rowToItem(row: InboxDbRow): ProfessorInboxItem {
  return {
    id: row.id,
    pole: row.pole === "maths" ? "maths" : "pc",
    reason:
      row.reason === "essai" || row.reason === "probleme" ? row.reason : "blocage",
    status: row.status === "resolved" ? "resolved" : "new",
    studentName: row.student_name || "Étudiant",
    studentEmail: row.student_email || "",
    studentPhone: row.student_phone || "",
    studentFiliere: row.student_filiere || "CPGE",
    studentMessage: row.student_message || "",
    aiSummary: row.ai_summary || undefined,
    imageDataUrl: row.image_data_url || undefined,
    currentPath: row.current_path || undefined,
    deliveredVia: (row.delivered_via as ProfessorDeliveryChannel) || "inbox",
    createdAt: row.created_at || new Date().toISOString(),
    resolvedAt: row.resolved_at || undefined,
    resolvedBy: row.resolved_by || undefined,
    professorReplies: normalizeReplies(row.professor_replies),
    studentUnread: Boolean(row.student_unread),
  };
}

function parseFallbackRow(row: {
  id: string;
  description?: string | null;
  badge?: string | null;
  created_at?: string | null;
}): ProfessorInboxItem | null {
  if (!row.description) return null;
  try {
    const parsed = JSON.parse(row.description) as Partial<ProfessorInboxItem>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      id: parsed.id || row.id,
      pole: parsed.pole === "maths" ? "maths" : "pc",
      reason:
        parsed.reason === "essai" || parsed.reason === "probleme"
          ? parsed.reason
          : "blocage",
      status:
        row.badge === "resolved" || parsed.status === "resolved"
          ? "resolved"
          : "new",
      studentName: parsed.studentName || "Étudiant",
      studentEmail: parsed.studentEmail || "",
      studentPhone: parsed.studentPhone || "",
      studentFiliere: parsed.studentFiliere || "CPGE",
      studentMessage: parsed.studentMessage || "",
      aiSummary: parsed.aiSummary,
      imageDataUrl: parsed.imageDataUrl,
      currentPath: parsed.currentPath,
      deliveredVia: parsed.deliveredVia || "inbox",
      createdAt: parsed.createdAt || row.created_at || new Date().toISOString(),
      resolvedAt: parsed.resolvedAt,
      resolvedBy: parsed.resolvedBy,
      professorReplies: normalizeReplies(parsed.professorReplies),
      studentUnread: Boolean(parsed.studentUnread),
    };
  } catch {
    return null;
  }
}

export function generateInboxId(): string {
  return `inbox-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
}

export async function createInboxMessage(
  input: Omit<
    ProfessorInboxItem,
    "id" | "status" | "createdAt" | "professorReplies" | "studentUnread"
  > & { id?: string }
): Promise<{
  saved: boolean;
  item: ProfessorInboxItem;
  storage: "table" | "chapters_fallback" | "memory";
}> {
  const safeImageDataUrl =
    input.imageDataUrl && input.imageDataUrl.length <= 750_000
      ? input.imageDataUrl
      : undefined;

  const item: ProfessorInboxItem = {
    id: input.id || generateInboxId(),
    pole: input.pole,
    reason: input.reason,
    status: "new",
    studentName: input.studentName,
    studentEmail: input.studentEmail,
    studentPhone: input.studentPhone,
    studentFiliere: input.studentFiliere,
    studentMessage: input.studentMessage,
    aiSummary: input.aiSummary,
    imageDataUrl: safeImageDataUrl,
    currentPath: input.currentPath,
    deliveredVia: input.deliveredVia,
    createdAt: new Date().toISOString(),
    professorReplies: [],
    studentUnread: false,
  };

  const { client } = getServerSupabase();
  if (!client) {
    memoryInbox.unshift(item);
    return { saved: true, item, storage: "memory" };
  }

  // 1. Table dédiée `professor_inbox`
  const { error: tableErr } = await client.from(INBOX_TABLE).insert({
    id: item.id,
    pole: item.pole,
    reason: item.reason,
    status: item.status,
    student_name: item.studentName,
    student_email: item.studentEmail,
    student_phone: item.studentPhone,
    student_filiere: item.studentFiliere,
    student_message: item.studentMessage,
    ai_summary: item.aiSummary || null,
    image_data_url: item.imageDataUrl || null,
    current_path: item.currentPath || null,
    delivered_via: item.deliveredVia,
    created_at: item.createdAt,
    professor_replies: [],
    student_unread: false,
  });

  if (!tableErr) {
    return { saved: true, item, storage: "table" };
  }

  // 2. Repli automatique zéro-SQL sur `chapters` (`module_id = "__ps_inbox__"`)
  if (isMissingTableError(tableErr)) {
    const seqNum = Math.max(1, Math.floor((Date.now() - 1700000000000) / 1000));
    const { error: fbErr } = await client.from(FALLBACK_CHAPTERS_TABLE).upsert({
      id: item.id,
      module_id: FALLBACK_MODULE_ID,
      num: seqNum,
      titre: `[${item.pole.toUpperCase()}] ${item.studentName}`.slice(0, 120),
      description: JSON.stringify(item),
      badge: item.status,
    });
    if (!fbErr) {
      return { saved: true, item, storage: "chapters_fallback" };
    }
    console.warn("[ProfessorInbox] Fallback chapters insert failed:", fbErr.message);
  } else {
    console.warn("[ProfessorInbox] professor_inbox insert failed:", tableErr.message);
  }

  memoryInbox.unshift(item);
  return { saved: false, item, storage: "memory" };
}

export async function updateInboxDeliveryChannel(
  id: string,
  deliveredVia: ProfessorDeliveryChannel
): Promise<void> {
  const { client } = getServerSupabase();
  if (!client) {
    const found = memoryInbox.find((m) => m.id === id);
    if (found) found.deliveredVia = deliveredVia;
    return;
  }

  const { error } = await client
    .from(INBOX_TABLE)
    .update({ delivered_via: deliveredVia })
    .eq("id", id);

  if (!error) return;

  if (isMissingTableError(error)) {
    const { data } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge, created_at")
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID)
      .maybeSingle();
    if (data) {
      const parsed = parseFallbackRow(data);
      if (parsed) {
        parsed.deliveredVia = deliveredVia;
        await client
          .from(FALLBACK_CHAPTERS_TABLE)
          .update({ description: JSON.stringify(parsed) })
          .eq("id", id)
          .eq("module_id", FALLBACK_MODULE_ID);
      }
    }
  }
}

export async function listInboxMessages(limit = 80): Promise<{
  items: ProfessorInboxItem[];
  storage: "table" | "chapters_fallback" | "memory";
}> {
  const { client } = getServerSupabase();
  if (!client) {
    return { items: [...memoryInbox].slice(0, limit), storage: "memory" };
  }

  const { data, error } = await client
    .from(INBOX_TABLE)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!error && Array.isArray(data)) {
    return {
      items: (data as InboxDbRow[]).map(rowToItem),
      storage: "table",
    };
  }

  if (isMissingTableError(error)) {
    const { data: fbData, error: fbErr } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge, created_at")
      .eq("module_id", FALLBACK_MODULE_ID)
      .order("num", { ascending: false })
      .limit(limit);

    if (!fbErr && Array.isArray(fbData)) {
      const items = fbData
        .map(parseFallbackRow)
        .filter((x): x is ProfessorInboxItem => x !== null)
        .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      return { items, storage: "chapters_fallback" };
    }
  }

  return { items: [...memoryInbox].slice(0, limit), storage: "memory" };
}

export async function listStudentInboxMessages(
  studentEmail: string
): Promise<ProfessorInboxItem[]> {
  const cleanEmail = studentEmail.trim().toLowerCase();
  if (!cleanEmail) return [];

  const { items } = await listInboxMessages(120);
  return items
    .filter(
      (m) =>
        m.studentEmail.trim().toLowerCase() === cleanEmail &&
        (m.professorReplies && m.professorReplies.length > 0)
    )
    .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
}

export async function addProfessorReplyToInbox(
  id: string,
  replyInput: {
    authorName: string;
    pole: "maths" | "pc";
    text: string;
    imageDataUrl?: string;
  }
): Promise<{ success: boolean; item?: ProfessorInboxItem }> {
  const safeReplyImage =
    replyInput.imageDataUrl && replyInput.imageDataUrl.length <= 750_000
      ? replyInput.imageDataUrl
      : undefined;

  const newReply: ProfessorReplyEntry = {
    id: `rep-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
    authorName: replyInput.authorName,
    pole: replyInput.pole,
    text: replyInput.text.trim(),
    imageDataUrl: safeReplyImage,
    createdAt: new Date().toISOString(),
  };

  const nowIso = new Date().toISOString();
  const { client } = getServerSupabase();

  if (!client) {
    const found = memoryInbox.find((m) => m.id === id);
    if (!found) return { success: false };
    found.professorReplies = [...(found.professorReplies || []), newReply];
    found.status = "resolved";
    found.resolvedAt = nowIso;
    found.resolvedBy = replyInput.authorName;
    found.studentUnread = true;
    return { success: true, item: found };
  }

  // 1. Table dédiée `professor_inbox`
  const { data: existingRow, error: readErr } = await client
    .from(INBOX_TABLE)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!readErr && existingRow) {
    const current = rowToItem(existingRow as InboxDbRow);
    const nextReplies = [...(current.professorReplies || []), newReply];
    const { data: updated, error: updErr } = await client
      .from(INBOX_TABLE)
      .update({
        professor_replies: nextReplies,
        status: "resolved",
        resolved_at: nowIso,
        resolved_by: replyInput.authorName,
        student_unread: true,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (!updErr && updated) {
      return { success: true, item: rowToItem(updated as InboxDbRow) };
    }
  }

  // 2. Repli zéro-SQL `chapters`
  if (isMissingTableError(readErr)) {
    const { data: fbRow } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge, created_at")
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID)
      .maybeSingle();

    if (!fbRow) return { success: false };
    const parsed = parseFallbackRow(fbRow);
    if (!parsed) return { success: false };

    parsed.professorReplies = [...(parsed.professorReplies || []), newReply];
    parsed.status = "resolved";
    parsed.resolvedAt = nowIso;
    parsed.resolvedBy = replyInput.authorName;
    parsed.studentUnread = true;

    const { error: updErr } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .update({
        badge: "resolved",
        description: JSON.stringify(parsed),
      })
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID);

    if (!updErr) {
      return { success: true, item: parsed };
    }
  }

  return { success: false };
}

export async function markStudentRepliesRead(studentEmail: string): Promise<void> {
  const cleanEmail = studentEmail.trim().toLowerCase();
  if (!cleanEmail) return;

  const { client } = getServerSupabase();
  if (!client) {
    for (const item of memoryInbox) {
      if (item.studentEmail.trim().toLowerCase() === cleanEmail) {
        item.studentUnread = false;
      }
    }
    return;
  }

  const { error } = await client
    .from(INBOX_TABLE)
    .update({ student_unread: false })
    .ilike("student_email", cleanEmail)
    .eq("student_unread", true);

  if (!error) return;

  if (isMissingTableError(error)) {
    const { data: fbData } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge, created_at")
      .eq("module_id", FALLBACK_MODULE_ID);

    if (Array.isArray(fbData)) {
      for (const row of fbData) {
        const parsed = parseFallbackRow(row);
        if (
          parsed &&
          parsed.studentUnread &&
          parsed.studentEmail.trim().toLowerCase() === cleanEmail
        ) {
          parsed.studentUnread = false;
          await client
            .from(FALLBACK_CHAPTERS_TABLE)
            .update({ description: JSON.stringify(parsed) })
            .eq("id", row.id)
            .eq("module_id", FALLBACK_MODULE_ID);
        }
      }
    }
  }
}

export async function updateInboxMessageStatus(
  id: string,
  status: "new" | "resolved",
  resolvedBy?: string
): Promise<{ success: boolean; item?: ProfessorInboxItem }> {
  const resolvedAt = status === "resolved" ? new Date().toISOString() : undefined;

  const { client } = getServerSupabase();
  if (!client) {
    const found = memoryInbox.find((m) => m.id === id);
    if (!found) return { success: false };
    found.status = status;
    found.resolvedAt = resolvedAt;
    found.resolvedBy = status === "resolved" ? resolvedBy : undefined;
    return { success: true, item: found };
  }

  const { data, error } = await client
    .from(INBOX_TABLE)
    .update({
      status,
      resolved_at: resolvedAt || null,
      resolved_by: status === "resolved" ? resolvedBy || null : null,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (!error && data) {
    return { success: true, item: rowToItem(data as InboxDbRow) };
  }

  if (isMissingTableError(error)) {
    const { data: existing } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge, created_at")
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID)
      .maybeSingle();

    if (!existing) return { success: false };
    const parsed = parseFallbackRow(existing);
    if (!parsed) return { success: false };

    parsed.status = status;
    parsed.resolvedAt = resolvedAt;
    parsed.resolvedBy = status === "resolved" ? resolvedBy : undefined;

    const { error: updErr } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .update({
        badge: status,
        description: JSON.stringify(parsed),
      })
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID);

    if (!updErr) {
      return { success: true, item: parsed };
    }
  }

  return { success: false };
}

export async function deleteInboxMessage(id: string): Promise<boolean> {
  const { client } = getServerSupabase();
  if (!client) {
    const idx = memoryInbox.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    memoryInbox.splice(idx, 1);
    return true;
  }

  const { error } = await client.from(INBOX_TABLE).delete().eq("id", id);
  if (!error) return true;

  if (isMissingTableError(error)) {
    const { error: fbErr } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .delete()
      .eq("id", id)
      .eq("module_id", FALLBACK_MODULE_ID);
    return !fbErr;
  }

  return false;
}
