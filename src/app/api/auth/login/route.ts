import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";
import {
  attachSessionCookie,
  checkRateLimit,
  escapeLikePattern,
  getClientIp,
  getSecurityStatus,
  hashPassword,
  isRowDeleted,
  isScryptHash,
  isServerAdminEmail,
  mapRowToSafeProfile,
  parseServerNotes,
  resolveAdminByIdentifier,
  SupabaseProfileRow,
  syncExpiredTrialForRow,
  verifyPassword,
} from "@/lib/server/authSecurity";
import { UserProfile } from "@/types/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      identifier?: string;
      password?: string;
    };

    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "").trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Veuillez renseigner votre identifiant (email ou téléphone)." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`login:${ip}:${identifier.toLowerCase()}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives de connexion. Réessayez dans ${rate.retryAfterSec} secondes.`,
        },
        { status: 429 }
      );
    }

    const { client: supabase, usingServiceRole } = getServerSupabase();

    // 1. Authentification des professeurs / administrateurs (strictement côté serveur)
    const adminSpec = resolveAdminByIdentifier(identifier);
    if (adminSpec) {
      if (!adminSpec.password) {
        const envKey =
          adminSpec.email === "eddams@prepasciences.ma"
            ? "ADMIN_EDDAMS_PASSWORD"
            : "ADMIN_KHADIR_PASSWORD";
        console.error("[API /api/auth/login] Admin password env missing in production", {
          account: adminSpec.email,
          envKey,
        });
        return NextResponse.json(
          {
            success: false,
            error: `Connexion administrateur verrouillée : configurez ${envKey} dans les variables d'environnement serveur.`,
          },
          { status: 503 }
        );
      }
      if (!password) {
        return NextResponse.json(
          { success: false, error: "Veuillez renseigner votre mot de passe." },
          { status: 401 }
        );
      }
      if (!verifyPassword(password, adminSpec.password)) {
        const envKey =
          adminSpec.email === "eddams@prepasciences.ma"
            ? "ADMIN_EDDAMS_PASSWORD"
            : "ADMIN_KHADIR_PASSWORD";
        console.warn("[API /api/auth/login] Admin password mismatch", {
          account: adminSpec.email,
          envKey,
          customEnvSet: Boolean((process.env[envKey] || "").trim()),
        });
        return NextResponse.json(
          {
            success: false,
            error: "Mot de passe incorrect. Vérifiez vos identifiants administrateur.",
          },
          { status: 401 }
        );
      }

      const adminUser: UserProfile = {
        id: adminSpec.id,
        email: adminSpec.email,
        fullName: adminSpec.fullName,
        phone: adminSpec.phone,
        role: "admin",
        filiere: adminSpec.filiere,
        center: adminSpec.center,
        offer: adminSpec.offer,
        status: "active",
        createdAt: "2026-09-01T08:00:00Z",
      };

      const res = NextResponse.json({
        success: true,
        user: adminUser,
        securityStatus: getSecurityStatus(usingServiceRole),
      });
      attachSessionCookie(res, adminUser, req);
      return res;
    }

    // 2. Authentification des étudiants via Supabase côté serveur
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: "Service de base de données indisponible. Contactez l'administration.",
        },
        { status: 503 }
      );
    }

    const cleanId = identifier.toLowerCase();
    let row: SupabaseProfileRow | null = null;
    // Base injoignable : ne pas faire croire à l'étudiant que son compte n'existe pas.
    let lookupFailed = false;

    if (cleanId.includes("@")) {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .ilike("email", escapeLikePattern(cleanId))
        .limit(1);
      if (error) {
        lookupFailed = true;
        console.error("[API /api/auth/login] lookup error:", {
          code: error.code,
          message: error.message,
          usingServiceRole,
        });
      } else if (Array.isArray(data) && data.length > 0) {
        row = data[0] as SupabaseProfileRow;
      }
    } else {
      const normalized = cleanId.replace(/[\s-]/g, "");
      const digits = normalized.replace(/\D/g, "");
      if (digits.length >= 6) {
        const suffix = digits.slice(-9);
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .ilike("phone", `%${suffix}%`)
          .limit(5);
        if (error) {
          lookupFailed = true;
          console.error("[API /api/auth/login] lookup error:", error.message);
        } else if (Array.isArray(data)) {
          row =
            (data as SupabaseProfileRow[]).find(
              (r) => r.phone && r.phone.replace(/[\s-]/g, "") === normalized
            ) || null;
        }
      }
    }

    if (lookupFailed) {
      return NextResponse.json(
        {
          success: false,
          error: "Connexion impossible pour le moment (base de données injoignable). Réessayez dans quelques minutes.",
        },
        { status: 503 }
      );
    }

    if (!row || isRowDeleted(row)) {
      return NextResponse.json(
        {
          success: false,
          error: "Identifiant introuvable. Avez-vous créé votre compte sur la plateforme ?",
        },
        { status: 401 }
      );
    }

    const meta = parseServerNotes(row.notes);
    const storedPwd = meta.pwd;

    if (storedPwd) {
      if (!password) {
        return NextResponse.json(
          { success: false, error: "Veuillez renseigner votre mot de passe." },
          { status: 401 }
        );
      }
      if (!verifyPassword(password, storedPwd)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Mot de passe incorrect. Vous pouvez utiliser le lien « Mot de passe oublié ? » pour le réinitialiser.",
          },
          { status: 401 }
        );
      }

      // Migration transparente des anciens mots de passe en clair vers scrypt salé
      if (!isScryptHash(storedPwd)) {
        const upgradedMeta = { ...meta, pwd: hashPassword(password) };
        await supabase
          .from("profiles")
          .update({ notes: JSON.stringify(upgradedMeta) })
          .eq("id", row.id);
      }
    } else {
      // Sécurité : un compte existant sans mot de passe ne doit jamais pouvoir être repris
      // par un tiers en saisissant un mot de passe arbitraire.
      return NextResponse.json(
        {
          success: false,
          error:
            "Aucun mot de passe n'est encore défini pour ce compte. Utilisez « Mot de passe oublié ? » ou contactez votre professeur pour le définir.",
        },
        { status: 401 }
      );
    }

    const synced = await syncExpiredTrialForRow(supabase, row);
    const safeUser = mapRowToSafeProfile(synced.row);
    const isAdminAccount = isServerAdminEmail(safeUser.email) || safeUser.role === "admin";

    if (!isAdminAccount && synced.expired) {
      return NextResponse.json(
        {
          success: false,
          user: safeUser,
          error:
            "Votre période d'essai a expiré. Votre accès a été automatiquement révoqué. Contactez vos professeurs sur WhatsApp pour activer votre accès complet.",
        },
        { status: 403 }
      );
    }

    if (!isAdminAccount && safeUser.status === "suspended") {
      return NextResponse.json(
        {
          success: false,
          user: safeUser,
          error: "Votre accès a été suspendu. Veuillez contacter vos professeurs via WhatsApp.",
        },
        { status: 403 }
      );
    }

    if (!isAdminAccount && safeUser.status === "pending" && safeUser.role !== "teacher") {
      return NextResponse.json(
        {
          success: false,
          user: safeUser,
          error:
            "Votre compte est actuellement en attente de validation par vos professeurs. Vous pouvez également cliquer sur « Contacter le Professeur » pour accélérer l'activation.",
        },
        { status: 403 }
      );
    }

    const res = NextResponse.json({
      success: true,
      user: safeUser,
      ...(isAdminAccount || safeUser.role === "teacher"
        ? { securityStatus: getSecurityStatus(usingServiceRole) }
        : {}),
    });
    attachSessionCookie(res, safeUser, req);
    return res;
  } catch (err) {
    console.error("[API /api/auth/login] error:", err);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la connexion." },
      { status: 500 }
    );
  }
}
