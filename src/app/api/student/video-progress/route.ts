import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  listVideoProgressCloud,
  upsertVideoProgressCloud,
} from "@/lib/server/videoProgressStore";

export const runtime = "nodejs";

/**
 * GET /api/student/video-progress
 * Retourne l'historique d'avancement vidéo de l'étudiant connecté (strictement isolé par cookie HttpOnly).
 */
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentification requise.", progress: {} },
      { status: 401 }
    );
  }

  const progress = await listVideoProgressCloud(session.email);
  return NextResponse.json({ success: true, progress }, { status: 200 });
}

async function handleUpsert(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentification requise." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    videoKey?: string;
    positionSec?: number;
    durationSec?: number;
    completed?: boolean;
    title?: string;
  } | null;

  if (!body || !body.videoKey) {
    return NextResponse.json(
      { success: false, error: "Identifiant vidéo manquant." },
      { status: 400 }
    );
  }

  const { ok, record } = await upsertVideoProgressCloud({
    userEmail: session.email,
    userId: session.id,
    videoKey: body.videoKey,
    positionSec: body.positionSec ?? 0,
    durationSec: body.durationSec ?? 0,
    completed: body.completed,
    title: body.title,
  });

  if (!ok || !record) {
    return NextResponse.json(
      { success: false, error: "Échec de l'enregistrement de la progression vidéo." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, record }, { status: 200 });
}

export async function PUT(req: Request) {
  return handleUpsert(req);
}

/** POST accepté pour navigator.sendBeacon lors de la fermeture de l'onglet */
export async function POST(req: Request) {
  return handleUpsert(req);
}
