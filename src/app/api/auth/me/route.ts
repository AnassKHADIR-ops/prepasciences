import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  clearSessionCookie,
  getSecurityStatus,
  getCookieSession,
  isRowDeleted,
  isServerAdminEmail,
  mapRowToSafeProfile,
  SupabaseProfileRow,
  syncExpiredTrialForRow,
} from "@/lib/server/authSecurity";
import { isTrialExpired } from "@/lib/trials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getCookieSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const { client: supabase, usingServiceRole } = getServerSupabase();

    // Pour un administrateur / professeur, le cookie signé fait autorité + renvoyer l'état de sécurité
    if (isServerAdminEmail(session.email) || session.role === "admin" || session.role === "teacher") {
      return NextResponse.json({
        user: session,
        securityStatus: getSecurityStatus(usingServiceRole),
      });
    }

    // Pour un étudiant, re-vérifier le statut en temps réel dans Supabase (suspendu ou supprimé => déconnexion immédiate)
    if (supabase) {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.id)
        .maybeSingle();

      if (!error) {
        const rawRow = (data as SupabaseProfileRow | null) || null;
        if (!rawRow || isRowDeleted(rawRow)) {
          const res = NextResponse.json({ user: null });
          clearSessionCookie(res, req);
          return res;
        }
        const { row, expired } = await syncExpiredTrialForRow(supabase, rawRow);
        if (expired || row.status !== "active" || isTrialExpired(row.trial_expires_at)) {
          const res = NextResponse.json({
            user: null,
            reason: expired || isTrialExpired(row.trial_expires_at) ? "trial_expired" : "revoked",
          });
          clearSessionCookie(res, req);
          return res;
        }
        return NextResponse.json({ user: mapRowToSafeProfile(row) });
      }
    }

    if (session.role === "student" && (session.status !== "active" || isTrialExpired(session.trialExpiresAt))) {
      const res = NextResponse.json({
        user: null,
        reason: isTrialExpired(session.trialExpiresAt) ? "trial_expired" : "revoked",
      });
      clearSessionCookie(res, req);
      return res;
    }

    return NextResponse.json({ user: session });
  } catch (err) {
    console.error("[API /api/auth/me] error:", err);
    return NextResponse.json({ user: null });
  }
}
