import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  listStudentInboxMessages,
  markStudentRepliesRead,
} from "@/lib/server/professorInboxStore";
import { AiStudentRepliesResponse } from "@/types/ai";

export const runtime = "nodejs";

/**
 * GET /api/ai/replies : récupère les réponses officielles des professeurs (Maths / PC)
 * destinées à l'étudiant connecté, pour les afficher directement dans le chat Tuteur IA.
 */
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json<AiStudentRepliesResponse>(
      { success: false, items: [], unreadCount: 0 },
      { status: 401 }
    );
  }

  const items = await listStudentInboxMessages(session.email);
  const unreadCount = items.filter((m) => m.studentUnread).length;

  return NextResponse.json<AiStudentRepliesResponse>(
    {
      success: true,
      items,
      unreadCount,
    },
    { status: 200 }
  );
}

/**
 * POST /api/ai/replies : marque comme lues les réponses professeurs de l'étudiant connecté.
 */
export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  await markStudentRepliesRead(session.email);
  return NextResponse.json({ success: true }, { status: 200 });
}
