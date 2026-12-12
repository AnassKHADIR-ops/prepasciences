import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  deleteStudentThreadCloud,
  listStudentThreadsCloud,
  upsertStudentThreadCloud,
} from "@/lib/server/studentThreadsStore";
import { SupportThread } from "@/lib/aiChatHistory";

export const runtime = "nodejs";

/**
 * GET /api/ai/threads : récupère les discussions synchronisées (Maths & PC)
 * de l'utilisateur connecté depuis Supabase (PC + mobile).
 */
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, threads: [] }, { status: 401 });
  }

  const threads = await listStudentThreadsCloud(session.email, 30);
  // Nettoyer un éventuel préfixe composite email::id
  const normalized = threads.map((t) => ({
    ...t,
    id: t.id.includes("::") ? t.id.split("::").slice(1).join("::") : t.id,
  }));

  return NextResponse.json({ success: true, threads: normalized }, { status: 200 });
}

/**
 * PUT /api/ai/threads : sauvegarde / synchronise une discussion dans le cloud Supabase.
 */
export async function PUT(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { thread?: SupportThread } | null;
  if (!body?.thread || !body.thread.id || !Array.isArray(body.thread.messages)) {
    return NextResponse.json({ success: false, error: "Discussion invalide." }, { status: 400 });
  }

  const saved = await upsertStudentThreadCloud(session.email, body.thread);
  return NextResponse.json({ success: saved }, { status: 200 });
}

/**
 * DELETE /api/ai/threads?id=... : supprime une discussion dans le cloud Supabase.
 */
export async function DELETE(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ success: false, error: "ID manquant." }, { status: 400 });
  }

  const deleted = await deleteStudentThreadCloud(session.email, id);
  if (!deleted) {
    // Échec explicite : le client conserve son marqueur de suppression et
    // retentera — jamais un faux « succès » qui laisserait croire que la
    // conversation est bien supprimée dans le cloud.
    return NextResponse.json(
      { success: false, error: "La suppression dans le cloud a échoué." },
      { status: 502 }
    );
  }
  return NextResponse.json({ success: true }, { status: 200 });
}
