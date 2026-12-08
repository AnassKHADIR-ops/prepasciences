import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  deleteInboxMessage,
  updateInboxMessageStatus,
} from "@/lib/server/professorInboxStore";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant manquant." }, { status: 400 });
  }

  const body = (await req.json().catch(() => null)) as { status?: string } | null;
  const nextStatus = body?.status === "resolved" ? "resolved" : "new";

  const result = await updateInboxMessageStatus(id, nextStatus, session.fullName || session.email);
  if (!result.success) {
    return NextResponse.json(
      { success: false, error: "Message introuvable ou impossible à mettre à jour." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, item: result.item }, { status: 200 });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant manquant." }, { status: 400 });
  }

  const deleted = await deleteInboxMessage(id);
  if (!deleted) {
    return NextResponse.json(
      { success: false, error: "Impossible de supprimer ce message." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
