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
  mapRowToSafeProfile,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";
import { ProfileNotesMeta, StudentOffer, UserProfile } from "@/types/auth";
import { DEFAULT_TRACK, TRACK_IDS, type TrackId } from "@/lib/tracks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_FILIERES = new Set<TrackId>(TRACK_IDS);
const ALLOWED_OFFERS = new Set<StudentOffer>(["pc", "maths", "integral"]);

function classifySupabaseWriteError(
  error: { code?: string; message?: string; status?: number } | null | undefined,
  usingServiceRole: boolean,
  keyType: string
): { status: number; message: string } {
  const code = error?.code || "UNKNOWN";
  const rawMsg = (error?.message || "").toLowerCase();
  const diag = `[diag: code=${code}, sr=${usingServiceRole ? "on" : "off"}, key=${keyType}]`;

  if (code === "23505" || rawMsg.includes("duplicate key") || rawMsg.includes("unique constraint")) {
    return {
      status: 409,
      message: "Un compte existe déjà avec cette adresse email. Veuillez vous connecter.",
    };
  }

  if (code === "42501" || rawMsg.includes("row-level security")) {
    return {
      status: 503,
      message: usingServiceRole
        ? `Inscription bloquée par une règle de sécurité Supabase. Contactez vos professeurs sur WhatsApp. ${diag}`
        : `Inscription indisponible : la variable serveur SUPABASE_SERVICE_ROLE_KEY (clé secrète sb_secret_...) n'est pas active sur Vercel. ${diag}`,
    };
  }

  if (
    rawMsg.includes("invalid api key") ||
    rawMsg.includes("jwt") ||
    code === "PGRST301" ||
    error?.status === 401
  ) {
    return {
      status: 503,
      message: `Configuration serveur Supabase invalide (clé API rejetée). Vérifiez SUPABASE_SERVICE_ROLE_KEY sur Vercel. ${diag}`,
    };
  }

  return {
    status: 500,
    message: `Impossible d'enregistrer votre demande sur le serveur. Veuillez réessayer. ${diag}`,
  };
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    // Limite souple par IP pour autoriser les inscriptions simultanées depuis le Wi-Fi d'un internat CPGE
    const ipRate = checkRateLimit(`register:ip:${ip}`, 40, 10 * 60 * 1000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives d'inscription depuis ce réseau. Réessayez dans ${ipRate.retryAfterSec} secondes.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      fullName?: string;
      email?: string;
      password?: string;
      phone?: string;
      offer?: StudentOffer;
      filiere?: UserProfile["filiere"];
      center?: string;
      resourceRequested?: string;
    };

    const cleanName = String(body.fullName || "").trim();
    const cleanEmail = String(body.email || "").trim().toLowerCase();
    const cleanPassword = String(body.password || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const cleanPhone = rawPhone.length > 3 ? rawPhone : "+212600000000";

    if (!cleanName || !cleanEmail || !cleanPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "Veuillez renseigner votre nom, adresse email et mot de passe.",
        },
        { status: 400 }
      );
    }

    if (!cleanEmail.includes("@") || cleanEmail.length < 5) {
      return NextResponse.json(
        { success: false, error: "Veuillez renseigner une adresse email valide." },
        { status: 400 }
      );
    }

    const emailRate = checkRateLimit(`register:email:${cleanEmail}`, 6, 10 * 60 * 1000);
    if (!emailRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives pour cette adresse email. Réessayez dans ${emailRate.retryAfterSec} secondes.`,
        },
        { status: 429 }
      );
    }

    if (cleanPassword.length < 4) {
      return NextResponse.json(
        { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." },
        { status: 400 }
      );
    }

    // Ne jamais autoriser une auto-inscription sur un email administrateur
    if (isServerAdminEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          error: "Un compte existe déjà avec cette adresse email. Veuillez vous connecter.",
        },
        { status: 409 }
      );
    }

    const { client: supabase, usingServiceRole, keyType } = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: "Base de données indisponible. Réessayez dans quelques instants.",
        },
        { status: 503 }
      );
    }

    const { data: existingRows, error: existingError } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", escapeLikePattern(cleanEmail))
      .limit(1);

    if (existingError) {
      console.error("[API /api/auth/register] lookup error:", {
        code: existingError.code,
        message: existingError.message,
        usingServiceRole,
        keyType,
      });
      const mapped = classifySupabaseWriteError(existingError, usingServiceRole, keyType);
      return NextResponse.json({ success: false, error: mapped.message }, { status: mapped.status });
    }

    const existingRow =
      Array.isArray(existingRows) && existingRows.length > 0
        ? (existingRows[0] as SupabaseProfileRow)
        : null;
    if (existingRow && !isRowDeleted(existingRow)) {
      return NextResponse.json(
        {
          success: false,
          error: "Un compte existe déjà avec cette adresse email. Veuillez vous connecter.",
        },
        { status: 409 }
      );
    }

    const filiere: UserProfile["filiere"] =
      body.filiere && ALLOWED_FILIERES.has(body.filiere) ? body.filiere : DEFAULT_TRACK;
    const offer: StudentOffer =
      body.offer && ALLOWED_OFFERS.has(body.offer) ? body.offer : "pc";
    const center = String(body.center || "").trim() || "CPGE Maroc";

    const notesMeta: ProfileNotesMeta = {
      pwd: hashPassword(cleanPassword),
      resourceRequested: body.resourceRequested?.trim() || undefined,
    };
    const notesString = JSON.stringify(notesMeta);
    const targetId = existingRow?.id || crypto.randomUUID();

    if (existingRow) {
      const { data: updated, error } = await supabase
        .from("profiles")
        .update({
          full_name: cleanName,
          phone: cleanPhone,
          role: "student",
          status: "pending",
          filiere,
          center,
          offer,
          approved_at: null,
          approved_by: null,
          notes: notesString,
        })
        .eq("id", targetId)
        .select("*")
        .maybeSingle();

      if (error || !updated) {
        console.error("[API /api/auth/register] reactivate error:", {
          code: error?.code,
          message: error?.message,
          usingServiceRole,
          keyType,
        });
        const mapped = classifySupabaseWriteError(error, usingServiceRole, keyType);
        return NextResponse.json(
          { success: false, error: mapped.message },
          { status: mapped.status }
        );
      }

      return NextResponse.json({
        success: true,
        user: mapRowToSafeProfile(updated as SupabaseProfileRow),
      });
    }

    const { data: inserted, error } = await supabase
      .from("profiles")
      .insert([
        {
          id: targetId,
          full_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          role: "student",
          status: "pending",
          filiere,
          center,
          offer,
          notes: notesString,
        },
      ])
      .select("*")
      .maybeSingle();

    if (error || !inserted) {
      console.error("[API /api/auth/register] insert error:", {
        code: error?.code,
        message: error?.message,
        usingServiceRole,
        keyType,
      });
      const mapped = classifySupabaseWriteError(error, usingServiceRole, keyType);
      return NextResponse.json({ success: false, error: mapped.message }, { status: mapped.status });
    }

    return NextResponse.json({
      success: true,
      user: mapRowToSafeProfile(inserted as SupabaseProfileRow),
    });
  } catch (err) {
    console.error("[API /api/auth/register] error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de l'inscription." },
      { status: 500 }
    );
  }
}
