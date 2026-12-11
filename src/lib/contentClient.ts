/**
 * Client d'écriture de contenu (navigateur) → `/api/content`.
 *
 * Le navigateur n'écrit plus jamais dans Supabase directement :
 *  - la session HttpOnly est vérifiée côté serveur (professeur/admin),
 *  - la filière est contrôlée (un prof ne touche qu'à ses filières),
 *  - `track_id` est imposé par le serveur, jamais choisi par le client.
 */
import type { TrackId } from "@/lib/tracks";
import type { ContentMutation } from "@/lib/server/contentSync";

export interface ContentWriteResponse {
  success: boolean;
  error?: string;
}

/**
 * Envoie une série de mutations (même filière ou non) au serveur.
 * Les requêtes sont volontairement petites et groupées par opération.
 */
export async function postContentMutations(
  mutations: ContentMutation[],
  meta?: { trackId: TrackId; patch: Record<string, unknown> }
): Promise<ContentWriteResponse> {
  if (mutations.length === 0 && !meta) return { success: true };

  try {
    const res = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ mutations, meta }),
    });

    if (res.status === 401 || res.status === 403) {
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      return {
        success: false,
        error:
          payload?.error ||
          "Vous n'êtes pas autorisé à publier du contenu (session professeur requise).",
      };
    }

    const payload = (await res.json().catch(() => null)) as ContentWriteResponse | null;
    if (!res.ok || !payload?.success) {
      return { success: false, error: payload?.error || `Erreur serveur (${res.status}).` };
    }
    return { success: true };
  } catch {
    return { success: false, error: "Réseau indisponible : modification enregistrée en local." };
  }
}

/** Filières que le professeur connecté peut éditer. */
export async function fetchEditableTracks(): Promise<TrackId[] | null> {
  try {
    const res = await fetch("/api/content", { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) return null;
    const payload = (await res.json()) as { tracks?: TrackId[] };
    return Array.isArray(payload.tracks) ? payload.tracks : null;
  } catch {
    return null;
  }
}
