import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  hashPassword,
  isServerAdminEmail,
  mapRowToSafeProfile,
  parseServerNotes,
  requireAdminSession,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";
import { StudentStatus } from "@/types/auth";
import {
  computeTrialExpiryIso,
  isMissingTrialColumnError,
  isValidTrialDays,
} from "@/lib/trials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<StudentStatus>(["pending", "active", "suspended"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant étudiant manquant." }, { status: 400 });
  }

  const { client: supabase } = getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Base de données Supabase non configurée côté serveur." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: "status" | "password" | "trial";
      status?: StudentStatus;
      newPassword?: string;
      trialDays?: number;
    };

    const { data: targetData, error: findErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    const target = (targetData as SupabaseProfileRow | null) || null;
    if (findErr || !target) {
      return NextResponse.json(
        { success: false, error: "Étudiant introuvable dans Supabase." },
        { status: 404 }
      );
    }

    if (isServerAdminEmail(target.email) || target.role === "admin") {
      return NextResponse.json(
        { success: false, error: "Impossible de modifier un compte administrateur depuis cette route." },
        { status: 403 }
      );
    }

    if (body.action === "status") {
      if (!body.status || !ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json({ success: false, error: "Statut invalide." }, { status: 400 });
      }
      const nowIso = new Date().toISOString();
      const baseUpdate = {
        status: body.status,
        approved_at: body.status === "active" ? nowIso : null,
        approved_by: body.status === "active" ? auth.user.fullName : null,
      };
      const extendedUpdate =
        body.status === "active"
          ? {
              ...baseUpdate,
              trial_started_at: null,
              trial_expires_at: null,
              trial_days: null,
              revoked_at: null,
            }
          : body.status === "suspended"
          ? {
              ...baseUpdate,
              revoked_at: nowIso,
            }
          : baseUpdate;

      let { data: updated, error } = await supabase
        .from("profiles")
        .update(extendedUpdate)
        .eq("id", id)
        .select("*");

      if (error && isMissingTrialColumnError(error)) {
        const retry = await supabase
          .from("profiles")
          .update(baseUpdate)
          .eq("id", id)
          .select("*");
        updated = retry.data;
        error = retry.error;
      }

      if (error || !updated || updated.length === 0) {
        console.error("[API PATCH /api/admin/students/[id]] status error:", error);
        return NextResponse.json(
          {
            success: false,
            error: error
              ? `Erreur Cloud : ${error.message}`
              : "Aucune ligne mise à jour dans Supabase (vérifiez SUPABASE_SERVICE_ROLE_KEY ou les règles RLS).",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        user: mapRowToSafeProfile(updated[0] as SupabaseProfileRow, { includeResetCode: true }),
      });
    }

    if (body.action === "trial") {
      const days = Number(body.trialDays);
      if (!isValidTrialDays(days)) {
        return NextResponse.json(
          {
            success: false,
            error: "La durée d'essai doit être un nombre entier compris entre 1 et 365 jours.",
          },
          { status: 400 }
        );
      }
      const nowIso = new Date().toISOString();
      const expiresIso = computeTrialExpiryIso(days);

      const { data: updated, error } = await supabase
        .from("profiles")
        .update({
          status: "active",
          approved_at: nowIso,
          approved_by: auth.user.fullName,
          trial_started_at: nowIso,
          trial_expires_at: expiresIso,
          trial_days: days,
          revoked_at: null,
        })
        .eq("id", id)
        .select("*");

      if (error || !updated || updated.length === 0) {
        console.error("[API PATCH /api/admin/students/[id]] trial error:", error);
        return NextResponse.json(
          {
            success: false,
            error: isMissingTrialColumnError(error)
              ? "Exécutez d'abord la migration SQL supabase_migration_trials.sql dans Supabase."
              : error
              ? `Erreur Cloud : ${error.message}`
              : "Impossible d'appliquer la période d'essai.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        user: mapRowToSafeProfile(updated[0] as SupabaseProfileRow, { includeResetCode: true }),
      });
    }

    if (body.action === "password") {
      const cleanPass = String(body.newPassword || "").trim();
      if (cleanPass.length < 4) {
        return NextResponse.json(
          { success: false, error: "Le mot de passe doit comporter au moins 4 caractères." },
          { status: 400 }
        );
      }

      const meta = parseServerNotes(target.notes);
      meta.pwd = hashPassword(cleanPass);
      delete meta.resetCode;
      delete meta.resetExpires;

      const { data: updated, error } = await supabase
        .from("profiles")
        .update({ notes: JSON.stringify(meta) })
        .eq("id", id)
        .select("id");

      if (error || !updated || updated.length === 0) {
        console.error("[API PATCH /api/admin/students/[id]] password error:", error);
        return NextResponse.json(
          {
            success: false,
            error: error
              ? `Erreur Cloud : ${error.message}`
              : "Impossible de mettre à jour le mot de passe dans Supabase.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Action non reconnue." }, { status: 400 });
  } catch (err) {
    console.error("[API PATCH /api/admin/students/[id]] unexpected error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la mise à jour." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant étudiant manquant." }, { status: 400 });
  }

  const { client: supabase } = getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Base de données Supabase non configurée côté serveur." },
      { status: 503 }
    );
  }

  try {
    const { data: targetData } = await supabase
      .from("profiles")
      .select("id, email, role")
      .eq("id", id)
      .maybeSingle();

    const target = targetData as { id: string; email: string; role: string } | null;
    if (target && (target.role === "admin" || isServerAdminEmail(target.email))) {
      return NextResponse.json(
        { success: false, error: "Impossible de supprimer un compte administrateur." },
        { status: 403 }
      );
    }

    // 1. Suppression physique (fonctionne immédiatement dès que SUPABASE_SERVICE_ROLE_KEY est configurée)
    const { data: deletedRows, error: delError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id)
      .select("id");

    if (!delError && Array.isArray(deletedRows) && deletedRows.length > 0) {
      return NextResponse.json({ success: true, mode: "hard" });
    }

    // 2. Repli persistant sans coupure si la clé service_role n'est pas encore renseignée et que RLS bloque DELETE
    const { data: updatedRows, error: updError } = await supabase
      .from("profiles")
      .update({
        status: "suspended",
        approved_at: null,
        approved_by: null,
        notes: JSON.stringify({
          deleted: true,
          deletedAt: new Date().toISOString(),
        }),
      })
      .eq("id", id)
      .select("id");

    if (updError || !updatedRows || updatedRows.length === 0) {
      console.error("[API DELETE /api/admin/students/[id]] error:", delError || updError);
      return NextResponse.json(
        {
          success: false,
          error: "La suppression n'a pas pu être confirmée dans Supabase. Vérifiez votre connexion.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, mode: "soft" });
  } catch (err) {
    console.error("[API DELETE /api/admin/students/[id]] unexpected error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la suppression." },
      { status: 500 }
    );
  }
}
