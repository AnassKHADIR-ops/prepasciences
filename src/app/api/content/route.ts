import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  applyContentMutation,
  allowedTracksFor,
  mergeCloudMeta,
  type ContentMutation,
} from "@/lib/server/contentSync";
import { isTrackId } from "@/lib/tracks";

export const runtime = "nodejs";

interface ContentRequestBody {
  mutations?: ContentMutation[];
  meta?: {
    trackId: string;
    patch: Record<string, unknown>;
  };
}

/**
 * Écritures de contenu — RÉSERVÉ AUX PROFESSEURS / ADMINISTRATEURS.
 *
 * Avant : le navigateur écrivait directement dans Supabase avec la clé anon
 * (RLS ouverte). Désormais : cookie de session HttpOnly vérifié ici, filière
 * contrôlée (teacher_tracks), `track_id` imposé par le serveur. Une tentative
 * d'écriture hors de ses filières est rejetée sans toucher la base.
 */
export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  let body: ContentRequestBody;
  try {
    body = (await req.json()) as ContentRequestBody;
  } catch {
    return NextResponse.json({ success: false, error: "Corps de requête invalide." }, { status: 400 });
  }

  const mutations = Array.isArray(body.mutations) ? body.mutations : [];
  const allowed = await allowedTracksFor(session);

  for (const mutation of mutations) {
    if (!mutation || !isTrackId(mutation.trackId)) {
      return NextResponse.json(
        { success: false, error: "Filière invalide ou absente." },
        { status: 400 }
      );
    }
    if (!allowed.includes(mutation.trackId)) {
      return NextResponse.json(
        {
          success: false,
          error: `Vous n'enseignez pas en ${mutation.trackId} : modification refusée.`,
        },
        { status: 403 }
      );
    }
  }

  try {
    const results = [];
    for (const mutation of mutations) {
      results.push(await applyContentMutation(session, mutation));
    }
    if (body.meta) {
      if (!isTrackId(body.meta.trackId) || !allowed.includes(body.meta.trackId)) {
        return NextResponse.json(
          { success: false, error: "Métadonnées : filière non autorisée." },
          { status: 403 }
        );
      }
      await mergeCloudMeta(body.meta.trackId, body.meta.patch ?? {});
    }
    return NextResponse.json({ success: true, results }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Écriture impossible.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

/** Filières éditables par le professeur connecté (affichage du dashboard). */
export async function GET() {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json({ success: false, error: "Accès refusé." }, { status: 403 });
  }
  const allowed = await allowedTracksFor(session);
  return NextResponse.json({ success: true, tracks: allowed }, { status: 200 });
}
