import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  listStudentWorkspacesCloud,
  sanitizeChapterId,
  upsertStudentWorkspaceCloud,
} from "@/lib/server/studentWorkspaceStore";
import { DEFAULT_TRACK, normalizeTrack } from "@/lib/tracks";

export const runtime = "nodejs";

/**
 * GET /api/student/workspace?track=MP
 * Récupère l'espace personnel (maîtrise + exercices à traiter + notes) de l'étudiant connecté.
 * Strictement isolé par `session.email` issu du cookie HttpOnly signé.
 */
export async function GET(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentification requise.", workspaces: {} },
      { status: 401 }
    );
  }

  const url = new URL(req.url);
  const rawTrack = url.searchParams.get("track");
  const trackId = rawTrack ? normalizeTrack(rawTrack) ?? DEFAULT_TRACK : undefined;

  const { workspaces, storage } = await listStudentWorkspacesCloud(session.email, trackId);
  return NextResponse.json(
    {
      success: true,
      storage,
      workspaces,
    },
    { status: 200 }
  );
}

/**
 * PUT /api/student/workspace
 * Sauvegarde le niveau de maîtrise, les exercices/objectifs structurés et les notes libres
 * d'un chapitre dans la base Supabase personnalisée de l'étudiant connecté.
 */
export async function PUT(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentification requise." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    trackId?: string;
    chapterId?: string;
    masteryLevel?: number;
    items?: unknown;
    freeNotes?: string;
  } | null;

  const chapterId = sanitizeChapterId(body?.chapterId);
  if (!body || !chapterId) {
    return NextResponse.json(
      { success: false, error: "Identifiant de chapitre invalide." },
      { status: 400 }
    );
  }

  const trackId = normalizeTrack(body.trackId) ?? DEFAULT_TRACK;

  const { ok, storage, workspace } = await upsertStudentWorkspaceCloud({
    userEmail: session.email,
    userId: session.id,
    trackId,
    chapterId,
    masteryLevel: body.masteryLevel ?? 0,
    items: body.items ?? [],
    freeNotes: body.freeNotes ?? "",
  });

  if (!ok) {
    return NextResponse.json(
      { success: false, error: "Échec de l'enregistrement sur Supabase.", storage },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      storage,
      workspace,
    },
    { status: 200 }
  );
}
