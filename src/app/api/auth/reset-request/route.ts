import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  checkRateLimit,
  escapeLikePattern,
  getClientIp,
  isRowDeleted,
  isServerAdminEmail,
  parseServerNotes,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { email?: string };
    const cleanEmail = String(body.email || "").trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Veuillez renseigner une adresse email valide." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`reset-req:${ip}:${cleanEmail}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de demandes de réinitialisation. Réessayez dans ${rate.retryAfterSec} secondes.`,
        },
        { status: 429 }
      );
    }

    if (isServerAdminEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Les mots de passe administrateurs se gèrent uniquement via les variables d'environnement serveur.",
        },
        { status: 403 }
      );
    }

    const { client: supabase } = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Base de données indisponible." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", escapeLikePattern(cleanEmail))
      .limit(1);

    const row = Array.isArray(data) && data.length > 0 ? (data[0] as SupabaseProfileRow) : null;
    if (error || !row || isRowDeleted(row)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Aucun compte trouvé avec cette adresse email. Vérifiez l'adresse ou créez un compte.",
        },
        { status: 404 }
      );
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const expires = Date.now() + 15 * 60 * 1000;
    const meta = parseServerNotes(row.notes);
    meta.resetCode = code;
    meta.resetExpires = expires;

    const { error: updError } = await supabase
      .from("profiles")
      .update({ notes: JSON.stringify(meta) })
      .eq("id", row.id);

    if (updError) {
      console.error("[API /api/auth/reset-request] update error:", updError);
      return NextResponse.json(
        { success: false, error: "Erreur réseau lors de la génération du code." },
        { status: 500 }
      );
    }

    // Le code ne sort que par le tableau de bord professeur, jamais vers le demandeur.
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[API /api/auth/reset-request] error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la demande de code." },
      { status: 500 }
    );
  }
}
