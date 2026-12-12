import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import { ChatMessageItem, SupportThread, ThreadPole } from "@/lib/aiChatHistory";

const THREADS_TABLE = "student_ai_threads";
const FALLBACK_CHAPTERS_TABLE = "chapters";
const FALLBACK_MODULE_ID = "__ps_threads__";

// Repli ultime mémoire en dev local sans Supabase
const memoryThreadsByEmail = new Map<string, SupportThread[]>();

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

function sanitizeThreadForCloud(thread: SupportThread): SupportThread {
  const safeMessages: ChatMessageItem[] = (thread.messages || [])
    .slice(-40)
    .map((m) => ({
      ...m,
      text: (m.text || "").slice(0, 6000),
      imageAttachment: undefined,
      // Ne pas stocker de gros base64 d'image dans le sync de fils de discussion
      imagePreview:
        m.imagePreview && m.imagePreview.length <= 160_000
          ? m.imagePreview
          : undefined,
    }));

  return {
    id: thread.id.slice(0, 80),
    title: (thread.title || "Discussion").slice(0, 120),
    pole: thread.pole === "maths" ? "maths" : "pc",
    messages: safeMessages,
    createdAt: thread.createdAt || new Date().toISOString(),
    updatedAt: thread.updatedAt || new Date().toISOString(),
    hasProfessorReply: Boolean(thread.hasProfessorReply),
  };
}

interface ThreadDbRow {
  id: string;
  user_email: string;
  pole: ThreadPole;
  title: string;
  messages: ChatMessageItem[] | null;
  has_professor_reply?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

function rowToThread(row: ThreadDbRow): SupportThread {
  return {
    id: row.id,
    title: row.title || "Discussion",
    pole: row.pole === "maths" ? "maths" : "pc",
    messages: Array.isArray(row.messages) ? row.messages : [],
    hasProfessorReply: Boolean(row.has_professor_reply),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function makeFallbackRowId(email: string, threadId: string): string {
  // Préfixe déterministe par utilisateur pour garantir l'unicité multi-comptes
  const safeEmail = email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 36);
  const safeTid = threadId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 56);
  return `sthr_${safeEmail}_${safeTid}`;
}

export async function listStudentThreadsCloud(
  userEmail: string,
  limit = 30
): Promise<SupportThread[]> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail) return [];

  const { client } = getServerSupabase();
  if (!client) {
    return (memoryThreadsByEmail.get(cleanEmail) || []).slice(0, limit);
  }

  // 1. Table dédiée `student_ai_threads`
  const { data, error } = await client
    .from(THREADS_TABLE)
    .select("*")
    .eq("user_email", cleanEmail)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (!error && Array.isArray(data)) {
    return (data as ThreadDbRow[]).map(rowToThread);
  }

  // 2. Repli zéro-SQL sur `chapters` (`module_id = "__ps_threads__"`, `badge = cleanEmail`)
  if (isMissingTableError(error)) {
    const { data: fbData, error: fbErr } = await client
      .from(FALLBACK_CHAPTERS_TABLE)
      .select("id, description, badge")
      .eq("module_id", FALLBACK_MODULE_ID)
      .eq("badge", cleanEmail)
      .order("num", { ascending: false })
      .limit(limit);

    if (!fbErr && Array.isArray(fbData)) {
      const threads: SupportThread[] = [];
      for (const row of fbData) {
        if (!row.description) continue;
        try {
          const parsed = JSON.parse(row.description) as SupportThread;
          if (parsed && parsed.id && Array.isArray(parsed.messages)) {
            threads.push(parsed);
          }
        } catch {
          // Ignore malformed row
        }
      }
      return threads.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    }
  }

  return (memoryThreadsByEmail.get(cleanEmail) || []).slice(0, limit);
}

export async function upsertStudentThreadCloud(
  userEmail: string,
  rawThread: SupportThread
): Promise<boolean> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail || !rawThread?.id) return false;

  const thread = sanitizeThreadForCloud(rawThread);
  const { client } = getServerSupabase();

  if (!client) {
    const list = memoryThreadsByEmail.get(cleanEmail) || [];
    memoryThreadsByEmail.set(cleanEmail, [
      thread,
      ...list.filter((t) => t.id !== thread.id),
    ].slice(0, 30));
    return true;
  }

  const { error } = await client.from(THREADS_TABLE).upsert(
    {
      id: `${cleanEmail}::${thread.id}`,
      user_email: cleanEmail,
      pole: thread.pole,
      title: thread.title,
      messages: thread.messages,
      has_professor_reply: Boolean(thread.hasProfessorReply),
      created_at: thread.createdAt,
      updated_at: thread.updatedAt,
    },
    { onConflict: "id" }
  );

  if (!error) return true;

  if (isMissingTableError(error)) {
    const seqNum = Math.max(1, Math.floor((Date.now() - 1700000000000) / 1000));
    const { error: fbErr } = await client.from(FALLBACK_CHAPTERS_TABLE).upsert({
      id: makeFallbackRowId(cleanEmail, thread.id),
      module_id: FALLBACK_MODULE_ID,
      num: seqNum,
      titre: thread.title.slice(0, 120),
      description: JSON.stringify(thread),
      badge: cleanEmail,
    });
    return !fbErr;
  }

  console.warn("[StudentThreadsCloud] upsert failed:", error.message);
  return false;
}

export async function deleteStudentThreadCloud(
  userEmail: string,
  threadId: string
): Promise<boolean> {
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail || !threadId) return false;

  // Nettoyage mémoire (repli local sans Supabase), dans tous les cas.
  const list = memoryThreadsByEmail.get(cleanEmail) || [];
  memoryThreadsByEmail.set(
    cleanEmail,
    list.filter((t) => t.id !== threadId)
  );

  const { client } = getServerSupabase();
  if (!client) return true;

  // Suppression DÉFINITIVE dans les DEUX stockages — jamais un seul : une
  // conversation ayant transité par le repli `chapters` (table dédiée
  // absente à l'époque) peut coexister avec une ligne de la table dédiée.
  // Ne supprimer qu'un côté la faisait réapparaître à la reconnexion dès
  // que la liste retombait sur l'autre stockage.
  let ok = true;

  const { error } = await client
    .from(THREADS_TABLE)
    .delete()
    .eq("user_email", cleanEmail)
    .in("id", [threadId, `${cleanEmail}::${threadId}`]);
  if (error && !isMissingTableError(error)) {
    console.warn("[StudentThreadsCloud] delete (table dédiée) échoué:", error.message);
    ok = false;
  }

  const { error: fbErr } = await client
    .from(FALLBACK_CHAPTERS_TABLE)
    .delete()
    .eq("id", makeFallbackRowId(cleanEmail, threadId))
    .eq("module_id", FALLBACK_MODULE_ID)
    .eq("badge", cleanEmail);
  if (fbErr && !isMissingTableError(fbErr)) {
    console.warn("[StudentThreadsCloud] delete (repli chapters) échoué:", fbErr.message);
    ok = false;
  }

  return ok;
}
