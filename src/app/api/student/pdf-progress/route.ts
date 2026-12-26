import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";

export const runtime = "nodejs";

const TABLE = "student_pdf_progress";

// L'identité vient toujours de la session, jamais de la requête.
const fail = (status: number, error: string) =>
  NextResponse.json({ success: false, error }, { status });

const cleanKey = (raw: unknown) =>
  typeof raw === "string" && /^(drive:[\w-]{20,100}|\/[\w\-./]{1,200})$/.test(raw) ? raw : "";

const clamp = (raw: unknown, min: number, max: number) => {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

/** GET ?doc=clé → avancement de l'étudiant connecté sur ce document. */
export async function GET(req: Request) {
  const session = await getServerSession();
  if (!session) return fail(401, "Authentification requise.");
  const docKey = cleanKey(new URL(req.url).searchParams.get("doc"));
  if (!docKey) return fail(400, "Document inconnu.");
  const { client } = getServerSupabase();
  if (!client) return fail(503, "Base indisponible.");

  const { data, error } = await client
    .from(TABLE)
    .select("position, max_position, page, pages")
    .eq("user_email", session.email.trim().toLowerCase())
    .eq("doc_key", docKey)
    .maybeSingle();
  if (error) {
    console.warn("[pdf-progress] lecture:", error.message);
    return fail(503, "Lecture impossible.");
  }
  return NextResponse.json({ success: true, progress: data });
}

export async function PUT(req: Request) {
  const session = await getServerSession();
  if (!session) return fail(401, "Authentification requise.");
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const docKey = cleanKey(body?.docKey);
  if (!body || !docKey) return fail(400, "Document inconnu.");
  const { client } = getServerSupabase();
  if (!client) return fail(503, "Base indisponible.");

  const email = session.email.trim().toLowerCase();
  const position = clamp(body.position, 0, 1);
  const pages = Math.round(clamp(body.pages, 1, 5000));

  const previous = await client
    .from(TABLE)
    .select("max_position")
    .eq("user_email", email)
    .eq("doc_key", docKey)
    .maybeSingle();

  const { error } = await client.from(TABLE).upsert(
    {
      user_email: email,
      user_id: session.id,
      doc_key: docKey,
      title: typeof body.title === "string" ? body.title.slice(0, 180) : null,
      position,
      // Le point le plus loin atteint ne recule jamais quand l'étudiant relit le début.
      max_position: Math.max(clamp(body.maxPosition, 0, 1), Number(previous.data?.max_position) || 0),
      page: Math.round(clamp(body.page, 1, pages)),
      pages,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_email,doc_key" }
  );
  if (error) {
    console.warn("[pdf-progress] écriture:", error.message);
    return fail(503, "Enregistrement impossible.");
  }
  return NextResponse.json({ success: true });
}
