import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  escapeLikePattern,
  hashPassword,
  isServerAdminEmail,
  mapRowToSafeProfile,
  parseServerNotes,
  requireAdminSession,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";
import { StudentOffer } from "@/types/auth";
import { DEFAULT_TRACK } from "@/lib/tracks";
import {
  computeTrialExpiryIso,
  isMissingTrialColumnError,
  isValidTrialDays,
} from "@/lib/trials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_OFFERS = new Set<StudentOffer>(["pc", "maths", "integral"]);

export async function POST(req: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string;
      fullName?: string;
      phone?: string;
      offer?: StudentOffer;
      mode?: "permanent" | "trial";
      trialDays?: number;
    };

    const cleanEmail = String(body.email || "").trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Veuillez saisir une adresse email valide." },
        { status: 400 }
      );
    }

    const isTrialMode = body.mode === "trial";
    const parsedTrialDays = isTrialMode ? Number(body.trialDays) : null;
    if (isTrialMode && !isValidTrialDays(parsedTrialDays)) {
      return NextResponse.json(
        {
          success: false,
          message: "La durée d'essai doit être un nombre entier compris entre 1 et 365 jours.",
        },
        { status: 400 }
      );
    }

    if (isServerAdminEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Cet email correspond à un compte administrateur déjà actif." },
        { status: 400 }
      );
    }

    const { client: supabase } = getServerSupabase();
    if (!supabase) {
      return NextResponse.json(
        { success: false, message: "Base de données Supabase indisponible côté serveur." },
        { status: 503 }
      );
    }

    const nowIso = new Date().toISOString();
    const approver = auth.user.fullName || "Professeur CPGE";
    const requestedOffer: StudentOffer | undefined =
      body.offer && ALLOWED_OFFERS.has(body.offer) ? body.offer : undefined;
    const trialFields =
      isTrialMode && parsedTrialDays !== null
        ? {
            trial_started_at: nowIso,
            trial_expires_at: computeTrialExpiryIso(parsedTrialDays),
            trial_days: parsedTrialDays,
            revoked_at: null,
          }
        : {
            trial_started_at: null,
            trial_expires_at: null,
            trial_days: null,
            revoked_at: null,
          };

    const { data: existingData } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", escapeLikePattern(cleanEmail))
      .limit(1);

    const existing =
      Array.isArray(existingData) && existingData.length > 0
        ? (existingData[0] as SupabaseProfileRow)
        : null;

    if (existing) {
      const meta = parseServerNotes(existing.notes);
      delete meta.deleted;
      delete meta.deletedAt;
      if (!meta.pwd) {
        meta.pwd = hashPassword("password123");
      }

      const nextName =
        body.fullName?.trim() && (!existing.full_name || existing.full_name === cleanEmail)
          ? body.fullName.trim()
          : existing.full_name || cleanEmail.split("@")[0];
      const nextPhone =
        body.phone?.trim() && (!existing.phone || existing.phone === "+212600000000")
          ? body.phone.trim()
          : existing.phone || "+212600000000";
      const nextOffer: StudentOffer = requestedOffer || (existing.offer as StudentOffer) || "pc";

      const baseUpdate = {
        status: "active",
        role: "student",
        approved_at: nowIso,
        approved_by: approver,
        full_name: nextName,
        phone: nextPhone,
        offer: nextOffer,
        notes: JSON.stringify(meta),
      };

      let { data: updated, error } = await supabase
        .from("profiles")
        .update({ ...baseUpdate, ...trialFields })
        .eq("id", existing.id)
        .select("*")
        .maybeSingle();

      if (error && isMissingTrialColumnError(error) && !isTrialMode) {
        const retry = await supabase
          .from("profiles")
          .update(baseUpdate)
          .eq("id", existing.id)
          .select("*")
          .maybeSingle();
        updated = retry.data;
        error = retry.error;
      }

      if (error || !updated) {
        console.error("[API /api/admin/students/quick-approve] update error:", error);
        return NextResponse.json(
          {
            success: false,
            message: isMissingTrialColumnError(error)
              ? "Exécutez d'abord la migration SQL supabase_migration_trials.sql dans Supabase pour activer les périodes d'essai."
              : `Erreur Cloud : ${error?.message || "mise à jour refusée"}`,
          },
          { status: 500 }
        );
      }

      const safeUser = mapRowToSafeProfile(updated as SupabaseProfileRow, {
        includeResetCode: true,
      });

      return NextResponse.json({
        success: true,
        user: safeUser,
        message: isTrialMode
          ? `Essai de ${parsedTrialDays} jour(s) activé pour ${safeUser.fullName} (${safeUser.email}) !`
          : `Accès permanent validé avec succès pour ${safeUser.fullName} (${safeUser.email}) !`,
      });
    }

    const newId = crypto.randomUUID();
    const newName = body.fullName?.trim() || cleanEmail.split("@")[0];
    const newPhone = body.phone?.trim() || "+212600000000";
    const newOffer: StudentOffer = requestedOffer || "pc";
    const notesString = JSON.stringify({ pwd: hashPassword("password123") });

    const baseInsert = {
      id: newId,
      full_name: newName,
      email: cleanEmail,
      phone: newPhone,
      role: "student",
      status: "active",
      filiere: DEFAULT_TRACK,
      center: "CPGE Maroc",
      offer: newOffer,
      approved_at: nowIso,
      approved_by: approver,
      notes: notesString,
    };

    let { data: inserted, error } = await supabase
      .from("profiles")
      .insert([{ ...baseInsert, ...trialFields }])
      .select("*")
      .maybeSingle();

    if (error && isMissingTrialColumnError(error) && !isTrialMode) {
      const retry = await supabase
        .from("profiles")
        .insert([baseInsert])
        .select("*")
        .maybeSingle();
      inserted = retry.data;
      error = retry.error;
    }

    if (error || !inserted) {
      console.error("[API /api/admin/students/quick-approve] insert error:", error);
      return NextResponse.json(
        {
          success: false,
          message: isMissingTrialColumnError(error)
            ? "Exécutez d'abord la migration SQL supabase_migration_trials.sql dans Supabase pour activer les périodes d'essai."
            : `Erreur Cloud : ${error?.message || "insertion refusée"}`,
        },
        { status: 500 }
      );
    }

    const safeUser = mapRowToSafeProfile(inserted as SupabaseProfileRow, {
      includeResetCode: true,
    });

    return NextResponse.json({
      success: true,
      user: safeUser,
      message: isTrialMode
        ? `Compte créé en essai (${parsedTrialDays} j) pour ${safeUser.fullName} (${safeUser.email}) !`
        : `Compte créé et validé immédiatement pour ${safeUser.fullName} (${safeUser.email}) !`,
    });
  } catch (err) {
    console.error("[API /api/admin/students/quick-approve] unexpected error:", err);
    return NextResponse.json(
      { success: false, message: "Erreur serveur lors de la validation rapide." },
      { status: 500 }
    );
  }
}
