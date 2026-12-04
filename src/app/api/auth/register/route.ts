import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  checkRateLimit,
  getClientIp,
  hashPassword,
  isRowDeleted,
  isServerAdminEmail,
  mapRowToSafeProfile,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";
import { ProfileNotesMeta, StudentOffer, UserProfile } from "@/types/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_FILIERES = new Set<UserProfile["filiere"]>(["MP", "MP*", "TSI", "Autre"]);
const ALLOWED_OFFERS = new Set<StudentOffer>(["pc", "maths", "integral"]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`register:${ip}`, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives d'inscription. Réessayez dans ${rate.retryAfterSec} secondes.`,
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

    const { client: supabase } = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: "Base de données indisponible. Réessayez dans quelques instants.",
        },
        { status: 503 }
      );
    }

    const { data: existingData } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", cleanEmail)
      .maybeSingle();

    const existingRow = (existingData as SupabaseProfileRow | null) || null;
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
      body.filiere && ALLOWED_FILIERES.has(body.filiere) ? body.filiere : "MP*";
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
        console.error("[API /api/auth/register] reactivate error:", error);
        return NextResponse.json(
          {
            success: false,
            error: "Impossible d'enregistrer votre demande sur le serveur. Veuillez réessayer.",
          },
          { status: 500 }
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
      console.error("[API /api/auth/register] insert error:", error);
      return NextResponse.json(
        {
          success: false,
          error: "Impossible d'enregistrer votre demande sur le serveur. Veuillez réessayer.",
        },
        { status: 500 }
      );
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
