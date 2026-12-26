import { getServerSession } from "@/lib/server/authSecurity";

export const runtime = "nodejs";

/** Relaie un PDF Drive public vers notre lecteur (l'aperçu Drive ne permet pas de suivre la lecture). */
export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession();
  const allowed =
    session && (session.role === "admin" || session.role === "teacher" || session.status === "active");
  if (!allowed) return new Response("Compte actif requis.", { status: 401 });

  const { id } = await context.params;
  if (!/^[\w-]{20,100}$/.test(id)) return new Response("Introuvable.", { status: 404 });

  const upstream = await fetch(
    `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
    { cache: "no-store" }
  ).catch(() => null);
  // Fichier privé ou supprimé : Google répond une page HTML.
  if (!upstream?.ok || upstream.headers.get("content-type")?.includes("text/html")) {
    return new Response("Introuvable.", { status: 404 });
  }

  // Corps transmis en flux : pas soumis à la limite de taille des réponses Vercel.
  return new Response(upstream.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
    },
  });
}
