import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  clearSessionCookie,
  getSecurityStatus,
  getServerSession,
  isRowDeleted,
  isServerAdminEmail,
  mapRowToSafeProfile,
  SupabaseProfileRow,
} from "@/lib/server/authSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession();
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
        const row = (data as SupabaseProfileRow | null) || null;
        if (!row || isRowDeleted(row) || row.status !== "active") {
          const res = NextResponse.json({ user: null });
          clearSessionCookie(res, req);
          return res;
        }
        return NextResponse.json({ user: mapRowToSafeProfile(row) });
      }
    }

    return NextResponse.json({ user: session });
  } catch (err) {
    console.error("[API /api/auth/me] error:", err);
    return NextResponse.json({ user: null });
  }
}
