import { readFile } from "node:fs/promises";
import path from "node:path";
import { getServerSession } from "@/lib/server/authSecurity";

export const runtime = "nodejs";

/** Fiches résumé (`private/resumes`) : mêmes URL qu'avant, mais réservées aux comptes actifs. */
export async function GET(_req: Request, context: { params: Promise<{ file: string }> }) {
  const session = await getServerSession();
  const allowed =
    session && (session.role === "admin" || session.role === "teacher" || session.status === "active");
  if (!allowed) {
    return new Response("Connectez-vous avec un compte actif pour lire cette fiche.", { status: 401 });
  }

  const { file } = await context.params;
  if (!/^[a-z0-9-]+\.pdf$/.test(file)) return new Response("Introuvable.", { status: 404 });

  try {
    const pdf = await readFile(path.join(process.cwd(), "private", "resumes", file));
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Introuvable.", { status: 404 });
  }
}
