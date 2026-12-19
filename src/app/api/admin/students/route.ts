import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  escapeLikePattern,
  expireOverdueTrialsServer,
  getSecurityStatus,
  hashPassword,
  isRowDeleted,
  isServerAdminEmail,
  mapRowToSafeProfile,
  requireAdminSession,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";
import { ProfileNotesMeta, StudentOffer, StudentStatus, UserProfile } from "@/types/auth";
import { DEFAULT_TRACK, TRACK_IDS, type TrackId } from "@/lib/tracks";
import {
  computeTrialExpiryIso,
  isMissingTrialColumnError,
  isValidTrialDays,
} from "@/lib/trials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_FILIERES = new Set<TrackId>(TRACK_IDS);
const ALLOWED_OFFERS = new Set<StudentOffer>(["pc", "maths", "integral"]);

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { client: supabase, usingServiceRole } = getServerSupabase();
  const securityStatus = getSecurityStatus(usingServiceRole);

  if (!supabase) {
    return NextResponse.json(
      {
        success: false,
        error: "Base de données Supabase non configurée côté serveur.",
        students: [],
        securityStatus,
      },
      { status: 503 }
    );
  }

  try {
    await expireOverdueTrialsServer(supabase);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[API GET /api/admin/students] error:", error);
      return NextResponse.json(
        {
          success: false,
          error: `Erreur Supabase : ${error.message}`,
          students: [],
          securityStatus,
        },
        { status: 500 }
      );
    }

    // Retourner tous les comptes étudiants non supprimés (actifs permanents, en essai,
    // demandes en attente et comptes suspendus/expirés) afin qu'aucune demande d'accès
    // ne soit jamais masquée dans le tableau de bord administrateur.
    const statusOrder: Record<string, number> = {
      pending: 0,
      active: 1,
      suspended: 2,
    };
    const students = ((data as SupabaseProfileRow[] | null) || [])
      .filter((row) => !isRowDeleted(row) && !isServerAdminEmail(row.email))
      .map((row) => mapRowToSafeProfile(row, { includeResetCode: true }))
      .filter((u) => u.role === "student")
      .sort((a, b) => {
        const rankA = statusOrder[a.status] ?? 9;
        const rankB = statusOrder[b.status] ?? 9;
        if (rankA !== rankB) return rankA - rankB;
        return Date.parse(b.createdAt || "") - Date.parse(a.createdAt || "");
      });

    return NextResponse.json({
      success: true,
      students,
      securityStatus,
    });
  } catch (err) {
    console.error("[API GET /api/admin/students] unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Erreur serveur lors du chargement des étudiants.",
        students: [],
        securityStatus,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json().catch(() => ({}))) as {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
      filiere?: UserProfile["filiere"];
      center?: string;
      offer?: StudentOffer;
      notes?: string;
      resourceRequested?: string;
      activateImmediately?: boolean;
      trialDays?: number;
    };

    const cleanName = String(body.fullName || "").trim();
    const cleanEmail = String(body.email || "").trim().toLowerCase();
    const rawPhone = String(body.phone || "").trim();
    const cleanPhone = rawPhone.length > 3 ? rawPhone : "+212600000000";

    if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Nom complet et adresse email valide requis." },
        { status: 400 }
      );
    }

    if (isServerAdminEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Cet email appartient déjà à un compte administrateur." },
        { status: 409 }
      );
    }

    const { client: supabase } = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Base de données Supabase non configurée côté serveur." },
        { status: 503 }
      );
    }

    const { data: existingData } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", escapeLikePattern(cleanEmail))
      .limit(1);

    const existingRow =
      Array.isArray(existingData) && existingData.length > 0
        ? (existingData[0] as SupabaseProfileRow)
        : null;
    if (existingRow && !isRowDeleted(existingRow)) {
      return NextResponse.json(
        { success: false, error: "Un compte actif existe déjà avec cette adresse email." },
        { status: 409 }
      );
    }

    const rawPassword = String(body.password || "").trim() || "password123";
    if (rawPassword.length < 4) {
      return NextResponse.json(
        { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." },
        { status: 400 }
      );
    }

    const filiere: UserProfile["filiere"] =
      body.filiere && ALLOWED_FILIERES.has(body.filiere) ? body.filiere : DEFAULT_TRACK;
    const offer: StudentOffer =
      body.offer && ALLOWED_OFFERS.has(body.offer) ? body.offer : "pc";
    const center = String(body.center || "").trim() || "CPGE Maroc";
    const status: StudentStatus = body.activateImmediately ? "active" : "pending";
    const wantsTrial =
      status === "active" && body.trialDays !== undefined && body.trialDays !== null;
    if (wantsTrial && !isValidTrialDays(Number(body.trialDays))) {
      return NextResponse.json(
        { success: false, error: "La durée d'essai doit être un entier entre 1 et 365 jours." },
        { status: 400 }
      );
    }
    const trialDays = wantsTrial ? Number(body.trialDays) : null;
    const nowIso = new Date().toISOString();
    const trialFields =
      trialDays !== null
        ? {
            trial_started_at: nowIso,
            trial_expires_at: computeTrialExpiryIso(trialDays),
            trial_days: trialDays,
            revoked_at: null,
          }
        : {
            trial_started_at: null,
            trial_expires_at: null,
            trial_days: null,
            revoked_at: null,
          };

    const notesMeta: ProfileNotesMeta = {
      pwd: hashPassword(rawPassword),
      rawNotes: body.notes?.trim() || undefined,
      resourceRequested: body.resourceRequested?.trim() || undefined,
    };
    const notesString = JSON.stringify(notesMeta);
    const targetId = existingRow?.id || crypto.randomUUID();

    if (existingRow) {
      const baseUpdate = {
        full_name: cleanName,
        phone: cleanPhone,
        role: "student",
        filiere,
        center,
        offer,
        status,
        approved_at: status === "active" ? nowIso : null,
        approved_by: status === "active" ? auth.user.fullName : null,
        notes: notesString,
      };
      let { data: updated, error } = await supabase
        .from("profiles")
        .update({ ...baseUpdate, ...trialFields })
        .eq("id", targetId)
        .select("*")
        .maybeSingle();

      if (error && isMissingTrialColumnError(error) && !wantsTrial) {
        const retry = await supabase
          .from("profiles")
          .update(baseUpdate)
          .eq("id", targetId)
          .select("*")
          .maybeSingle();
        updated = retry.data;
        error = retry.error;
      }

      if (error || !updated) {
        console.error("[API POST /api/admin/students] reactivate error:", error);
        return NextResponse.json(
          {
            success: false,
            error: isMissingTrialColumnError(error)
              ? "La migration SQL des périodes d'essai n'a pas encore été exécutée dans Supabase."
              : `Erreur Supabase : ${error?.message || "mise à jour refusée"}`,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        user: mapRowToSafeProfile(updated as SupabaseProfileRow, { includeResetCode: true }),
      });
    }

    const baseInsert = {
      id: targetId,
      full_name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: "student",
      filiere,
      center,
      offer,
      status,
      approved_at: status === "active" ? nowIso : null,
      approved_by: status === "active" ? auth.user.fullName : null,
      notes: notesString,
    };

    let { data: inserted, error } = await supabase
      .from("profiles")
      .insert([{ ...baseInsert, ...trialFields }])
      .select("*")
      .maybeSingle();

    if (error && isMissingTrialColumnError(error) && !wantsTrial) {
      const retry = await supabase
        .from("profiles")
        .insert([baseInsert])
        .select("*")
        .maybeSingle();
      inserted = retry.data;
      error = retry.error;
    }

    if (error || !inserted) {
      console.error("[API POST /api/admin/students] insert error:", error);
      return NextResponse.json(
        {
          success: false,
          error: isMissingTrialColumnError(error)
            ? "La migration SQL des périodes d'essai n'a pas encore été exécutée dans Supabase."
            : `Erreur Supabase : ${error?.message || "insertion refusée"}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: mapRowToSafeProfile(inserted as SupabaseProfileRow, { includeResetCode: true }),
    });
  } catch (err) {
    console.error("[API POST /api/admin/students] unexpected error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de l'ajout de l'étudiant." },
      { status: 500 }
    );
  }
}
