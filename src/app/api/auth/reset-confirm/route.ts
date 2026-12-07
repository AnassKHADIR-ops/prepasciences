import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  checkRateLimit,
  escapeLikePattern,
  getClientIp,
  hashPassword,
  isRowDeleted,
  isServerAdminEmail,
  parseServerNotes,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string;
      code?: string;
      newPassword?: string;
    };

    const cleanEmail = String(body.email || "").trim().toLowerCase();
    const cleanCode = String(body.code || "").trim();
    const cleanPass = String(body.newPassword || "").trim();

    if (cleanPass.length < 4) {
      return NextResponse.json(
        { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`reset-confirm:${ip}:${cleanEmail}`, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives. Réessayez dans ${rate.retryAfterSec} secondes.`,
        },
        { status: 429 }
      );
    }

    if (isServerAdminEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Opération non autorisée pour ce compte." },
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
        { success: false, error: "Utilisateur introuvable." },
        { status: 404 }
      );
    }

    const meta = parseServerNotes(row.notes);
    if (!meta.resetCode) {
      return NextResponse.json(
        {
          success: false,
          error: "Code de sécurité incorrect. Veuillez vérifier le code reçu ou renvoyer une demande.",
        },
        { status: 400 }
      );
    }

    const a = Buffer.from(meta.resetCode, "utf8");
    const b = Buffer.from(cleanCode, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json(
        {
          success: false,
          error: "Code de sécurité incorrect. Veuillez vérifier le code reçu ou renvoyer une demande.",
        },
        { status: 400 }
      );
    }

    if (meta.resetExpires && Date.now() > meta.resetExpires) {
      return NextResponse.json(
        {
          success: false,
          error: "Ce code de sécurité a expiré (validité 15 min). Veuillez générer un nouveau code.",
        },
        { status: 400 }
      );
    }

    meta.pwd = hashPassword(cleanPass);
    delete meta.resetCode;
    delete meta.resetExpires;

    const { error: updError } = await supabase
      .from("profiles")
      .update({ notes: JSON.stringify(meta) })
      .eq("id", row.id);

    if (updError) {
      console.error("[API /api/auth/reset-confirm] update error:", updError);
      return NextResponse.json(
        { success: false, error: "Erreur serveur lors de l'enregistrement du mot de passe." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[API /api/auth/reset-confirm] error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la réinitialisation." },
      { status: 500 }
    );
  }
}
