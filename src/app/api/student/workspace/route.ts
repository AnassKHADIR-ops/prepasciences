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
 * GET /api/student/workspace?track=PC
 * Récupère l'espace personnel (progression Sup/Spé, cases cochées, maîtrise, exercices & notes)
 * de l'étudiant connecté. Strictement isolé par `session.email` (cookie HttpOnly signé).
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

  const { workspaces, storage, schemaMode } = await listStudentWorkspacesCloud(
    session.email,
    trackId
  );

  return NextResponse.json(
    {
      success: true,
      storage,
      schemaMode,
      workspaces,
    },
    { status: 200 }
  );
}

interface WorkspaceRequestBody {
  trackId?: string;
  chapterId?: string;
  masteryLevel?: number;
  items?: unknown;
  freeNotes?: string;
  isCompleted?: boolean;
  checkedNotions?: string[];
  completedAt?: string | null;
}

async function handleSave(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentification requise." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => null)) as WorkspaceRequestBody | null;

  const chapterId = sanitizeChapterId(body?.chapterId);
  if (!body || !chapterId) {
    return NextResponse.json(
      { success: false, error: "Identifiant de chapitre invalide." },
      { status: 400 }
    );
  }

  const trackId = normalizeTrack(body.trackId) ?? DEFAULT_TRACK;

  // Fusion sûre côté serveur : seuls les champs explicitement fournis sont écrasés
  const { ok, storage, schemaMode, workspace } = await upsertStudentWorkspaceCloud({
    userEmail: session.email,
    userId: session.id,
    trackId,
    chapterId,
    ...(body.masteryLevel !== undefined ? { masteryLevel: body.masteryLevel } : {}),
    ...(body.items !== undefined ? { items: body.items } : {}),
    ...(body.freeNotes !== undefined ? { freeNotes: body.freeNotes } : {}),
    ...(body.isCompleted !== undefined ? { isCompleted: body.isCompleted } : {}),
    ...(body.checkedNotions !== undefined ? { checkedNotions: body.checkedNotions } : {}),
    ...(body.completedAt !== undefined ? { completedAt: body.completedAt } : {}),
  });

  if (!ok) {
    return NextResponse.json(
      {
        success: false,
        error: "Échec de l'enregistrement sur Supabase.",
        storage,
        schemaMode,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      storage,
      schemaMode,
      workspace,
    },
    { status: 200 }
  );
}

/**
 * PUT /api/student/workspace — sauvegarde complète ou partielle (merge-safe)
 */
export async function PUT(req: Request) {
  return handleSave(req);
}

/**
 * PATCH /api/student/workspace — mise à jour rapide partielle (case cochée / maîtrise)
 */
export async function PATCH(req: Request) {
  return handleSave(req);
}
