import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  UserProfile,
  UserRole,
  StudentStatus,
  StudentOffer,
  ProfileNotesMeta,
  ServerSecurityStatus,
} from "@/types/auth";
import { DEFAULT_TRACK, type TrackId } from "@/lib/tracks";
import { isMissingTrialColumnError, isTrialExpired } from "@/lib/trials";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase } from "@/lib/server/supabaseAdmin";

export type { ServerSecurityStatus };

export const SESSION_COOKIE_NAME = "prepasciences_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 jours

export interface SupabaseProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: string;
  filiere?: string | null;
  center?: string | null;
  offer?: string | null;
  status: string;
  created_at?: string | null;
  approved_at?: string | null;
  approved_by?: string | null;
  trial_started_at?: string | null;
  trial_expires_at?: string | null;
  trial_days?: number | null;
  revoked_at?: string | null;
  notes?: string | null;
}

interface AdminAccountSpec {
  id: string;
  email: string;
  aliases: string[];
  fullName: string;
  phone: string;
  filiere: TrackId;
  center: string;
  offer: StudentOffer;
  password: string;
}

export function normalizeEnvPassword(raw: string | undefined, envKey: string): string {
  let val = (raw || "").trim();
  if (!val) return "";
  // Si quelqu'un a collé toute la ligne "ADMIN_EDDAMS_PASSWORD=monmdp" dans le champ Value de Vercel
  const prefix = `${envKey}=`;
  if (val.startsWith(prefix)) {
    val = val.slice(prefix.length).trim();
  }
  // Si la valeur a été entourée accidentellement de guillemets ("...", '...') ou chevrons (<...>)
  if (
    val.length >= 2 &&
    ((val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'")) ||
      (val.startsWith("<") && val.endsWith(">")))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val.normalize("NFC");
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

function getAdminAccounts(): AdminAccountSpec[] {
  const rawEddams = normalizeEnvPassword(process.env.ADMIN_EDDAMS_PASSWORD, "ADMIN_EDDAMS_PASSWORD");
  const rawKhadir = normalizeEnvPassword(process.env.ADMIN_KHADIR_PASSWORD, "ADMIN_KHADIR_PASSWORD");
  const allowDevDefaults = !isProductionRuntime();
  // En production, aucun mot de passe par défaut faible ("eddams"/"admin") n'est accepté.
  const eddamsPass = rawEddams || (allowDevDefaults ? "eddams" : "");
  const khadirPass = rawKhadir || (allowDevDefaults ? "admin" : "");
  return [
    {
      id: "00000000-0000-0000-0000-000000000000",
      email: "anass.khadir@usmba.ac.ma",
      aliases: ["anass.khadir@usmba.ac.ma", "khadir", "khadir@prepasciences.ma", "+212659041407"],
      fullName: "Pr. Anass KHADIR",
      phone: "+212659041407",
      filiere: DEFAULT_TRACK,
      center: "Centre CPGE ERRAZI — El Jadida",
      offer: "integral",
      password: khadirPass,
    },
    {
      id: "00000000-0000-0000-0000-000000000001",
      email: "eddams@prepasciences.ma",
      aliases: ["eddams", "eddams@prepasciences.ma", "profpccpge@gmail.com", "+212721729799"],
      fullName: "Pr. Hassan EDDAMS",
      phone: "+212721729799",
      filiere: DEFAULT_TRACK,
      center: "CPGE Lycée Moulay Abdellah- Safi",
      offer: "pc",
      password: eddamsPass,
    },
    {
      id: "00000000-0000-0000-0000-000000000002",
      email: "khadir@prepasciences.ma",
      aliases: ["khadir@prepasciences.ma"],
      fullName: "Pr. Anass KHADIR",
      phone: "+212659041407",
      filiere: DEFAULT_TRACK,
      center: "Centre CPGE ERRAZI — El Jadida",
      offer: "maths",
      password: khadirPass,
    },
  ];
}

const ADMIN_EMAIL_SET = new Set<string>([
  "anass.khadir@usmba.ac.ma",
  "eddams@prepasciences.ma",
  "profpccpge@gmail.com",
  "khadir@prepasciences.ma",
]);

export function isServerAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAIL_SET.has(email.trim().toLowerCase());
}

/**
 * Échappe les jokers SQL LIKE/ILIKE (% et _) afin qu'une adresse e-mail contenant
 * un underscore (ex: prenom_nom@gmail.com) corresponde uniquement à elle-même.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function resolveAdminByIdentifier(identifier: string): AdminAccountSpec | null {
  const clean = identifier.trim().toLowerCase().replace(/[\s-]/g, "");
  const accounts = getAdminAccounts();
  return (
    accounts.find(
      (a) =>
        a.email.toLowerCase() === clean ||
        a.aliases.some((al) => al.toLowerCase().replace(/[\s-]/g, "") === clean)
    ) || null
  );
}

// ── Hachage sécurisé scrypt (Node built-in crypto, sans dépendance externe) ──
export function isScryptHash(stored?: string | null): boolean {
  return typeof stored === "string" && stored.startsWith("scrypt$");
}

export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(plainPassword: string, storedValue: string): boolean {
  if (!plainPassword || !storedValue) return false;

  if (isScryptHash(storedValue)) {
    const parts = storedValue.split("$");
    if (parts.length !== 3) return false;
    const [, salt, hexHash] = parts;
    if (!salt || !hexHash) return false;
    try {
      const expected = Buffer.from(hexHash, "hex");
      const actual = crypto.scryptSync(plainPassword, salt, expected.length);
      if (actual.length !== expected.length) return false;
      return crypto.timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  }

  // Compatibilité transparente avec les anciens mots de passe en clair (seront re-hachés en scrypt dès la connexion)
  const a = Buffer.from(plainPassword.normalize("NFC"), "utf8");
  const b = Buffer.from(storedValue.normalize("NFC"), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ── Métadonnées JSON `notes` ──
export function parseServerNotes(notesStr?: string | null): ProfileNotesMeta {
  if (!notesStr) return {};
  try {
    const parsed = JSON.parse(notesStr);
    if (typeof parsed === "object" && parsed !== null) {
      return parsed as ProfileNotesMeta;
    }
  } catch {
    return { rawNotes: notesStr };
  }
  return { rawNotes: notesStr };
}

export function isRowDeleted(row: { notes?: string | null }): boolean {
  return Boolean(parseServerNotes(row.notes).deleted);
}

/**
 * Convertit une ligne Supabase `profiles` en profil public sûr :
 * retire TOUJOURS `pwd` (clair ou hash) et `resetExpires` avant tout envoi vers le navigateur.
 */
export function mapRowToSafeProfile(
  row: SupabaseProfileRow,
  options?: { includeResetCode?: boolean }
): UserProfile {
  const meta = parseServerNotes(row.notes);
  const safeMeta: ProfileNotesMeta = {};
  if (meta.resourceRequested) safeMeta.resourceRequested = meta.resourceRequested;
  if (meta.rawNotes) safeMeta.rawNotes = meta.rawNotes;
  if (options?.includeResetCode && meta.resetCode) {
    if (!meta.resetExpires || Date.now() <= meta.resetExpires) {
      safeMeta.resetCode = meta.resetCode;
    }
  }
  const hasSafeMeta = Object.keys(safeMeta).length > 0;
  const admin = isServerAdminEmail(row.email);
  const rawRole = admin ? "admin" : ((row.role as UserRole) || "student");
  const rawStatus = admin ? "active" : ((row.status as StudentStatus) || "pending");
  const trialExpiresAt = row.trial_expires_at || undefined;
  const expiredTrial =
    !admin && rawRole === "student" && rawStatus === "active" && isTrialExpired(trialExpiresAt);
  const effectiveStatus: StudentStatus = expiredTrial ? "suspended" : rawStatus;
  const isTrial =
    !admin &&
    rawRole === "student" &&
    effectiveStatus === "active" &&
    Boolean(trialExpiresAt) &&
    !expiredTrial;

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name || row.email.split("@")[0],
    phone: row.phone || "+212600000000",
    role: rawRole,
    filiere: (row.filiere as UserProfile["filiere"]) || DEFAULT_TRACK,
    center: row.center || "CPGE Maroc",
    offer: (row.offer as StudentOffer) || "pc",
    status: effectiveStatus,
    createdAt: row.created_at || new Date().toISOString(),
    approvedAt: expiredTrial ? undefined : row.approved_at || undefined,
    approvedBy: expiredTrial ? undefined : row.approved_by || undefined,
    trialStartedAt: row.trial_started_at || undefined,
    trialExpiresAt,
    trialDays: typeof row.trial_days === "number" ? row.trial_days : undefined,
    revokedAt: expiredTrial ? trialExpiresAt : row.revoked_at || undefined,
    isTrial,
    notes: hasSafeMeta ? JSON.stringify(safeMeta) : undefined,
  };
}

/**
 * Synchronise automatiquement l'expiration des essais échus côté serveur.
 * Tolère l'absence temporaire de la migration SQL (`trial_expires_at` ou RPC absente).
 */
export async function expireOverdueTrialsServer(supabase: SupabaseClient): Promise<void> {
  try {
    const rpcRes = await supabase.rpc("expire_overdue_trials");
    if (!rpcRes.error) return;
  } catch {
    // Fallback vers UPDATE direct ci-dessous
  }

  try {
    const nowIso = new Date().toISOString();
    const { data: overdue, error: selErr } = await supabase
      .from("profiles")
      .select("id, trial_expires_at")
      .eq("role", "student")
      .eq("status", "active")
      .not("trial_expires_at", "is", null)
      .lte("trial_expires_at", nowIso);

    if (selErr || !Array.isArray(overdue) || overdue.length === 0) {
      if (selErr && !isMissingTrialColumnError(selErr)) {
        console.warn("[authSecurity] expireOverdueTrialsServer select warning:", selErr.message);
      }
      return;
    }

    for (const item of overdue as Array<{ id: string; trial_expires_at?: string | null }>) {
      await supabase
        .from("profiles")
        .update({
          status: "suspended",
          revoked_at: item.trial_expires_at || nowIso,
          approved_at: null,
          approved_by: null,
        })
        .eq("id", item.id);
    }
  } catch {
    // Fallback silencieux si la migration n'est pas encore appliquée
  }
}

/**
 * Si un profil étudiant a une période d'essai expirée, force sa révocation immédiate en base.
 */
export async function syncExpiredTrialForRow(
  supabase: SupabaseClient,
  row: SupabaseProfileRow
): Promise<{ row: SupabaseProfileRow; expired: boolean }> {
  if (
    isServerAdminEmail(row.email) ||
    row.role !== "student" ||
    row.status !== "active" ||
    !row.trial_expires_at ||
    !isTrialExpired(row.trial_expires_at)
  ) {
    return { row, expired: false };
  }

  try {
    const rpcRes = await supabase.rpc("sync_my_access_status", { p_user_id: row.id });
    if (!rpcRes.error) {
      return {
        row: {
          ...row,
          status: "suspended",
          revoked_at: row.trial_expires_at,
          approved_at: null,
          approved_by: null,
        },
        expired: true,
      };
    }
  } catch {
    // Fallback UPDATE direct
  }

  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        status: "suspended",
        revoked_at: row.trial_expires_at,
        approved_at: null,
        approved_by: null,
      })
      .eq("id", row.id);
    if (error && !isMissingTrialColumnError(error)) {
      console.warn("[authSecurity] syncExpiredTrialForRow update warning:", error.message);
    }
  } catch {
    // Ignore si la colonne revoked_at n'existe pas encore
  }

  return {
    row: {
      ...row,
      status: "suspended",
      revoked_at: row.trial_expires_at,
      approved_at: null,
      approved_by: null,
    },
    expired: true,
  };
}

// ── Cookie de session signé HMAC-SHA256 (HttpOnly, SameSite=Lax, Secure en prod) ──
interface SignedSessionPayload {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  filiere: TrackId;
  center: string;
  offer: StudentOffer;
  status: StudentStatus;
  createdAt: string;
  trialStartedAt?: string;
  trialExpiresAt?: string;
  trialDays?: number;
  exp: number;
}

let warnedFallbackSessionSecret = false;

function getPrivateServiceKeySeed(): string {
  const candidates = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
    process.env.SUPABASE_SERVICE_KEY,
  ];
  for (const raw of candidates) {
    const cleaned = (raw || "").trim();
    if (cleaned.length >= 16 && !cleaned.startsWith("sb_publishable_")) {
      return cleaned;
    }
  }
  return "";
}

function getSessionSecret(): string {
  const configured = (process.env.AUTH_SESSION_SECRET || "").trim();
  if (configured.length >= 16) {
    return configured;
  }

  // Jamais de dérivation depuis NEXT_PUBLIC_SUPABASE_ANON_KEY (clé publique exposée au navigateur).
  const privateServiceKey = getPrivateServiceKeySeed();
  if (privateServiceKey) {
    if (isProductionRuntime() && !warnedFallbackSessionSecret) {
      warnedFallbackSessionSecret = true;
      console.warn(
        "[authSecurity] AUTH_SESSION_SECRET absent : dérivation temporaire depuis la clé serveur privée. Définissez AUTH_SESSION_SECRET (>= 32 caractères) dans Vercel."
      );
    }
    return crypto.createHash("sha256").update(`ps-session-v2:${privateServiceKey}`).digest("hex");
  }

  if (isProductionRuntime()) {
    throw new Error(
      "Configuration sécurité invalide : AUTH_SESSION_SECRET (>= 16 caractères) est obligatoire en production."
    );
  }

  // Uniquement en développement local (NODE_ENV !== "production" et hors Vercel)
  return crypto
    .createHash("sha256")
    .update("ps-session-local-dev-only-secret")
    .digest("hex");
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: UserProfile): string {
  const payload: SignedSessionPayload = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: isServerAdminEmail(user.email) ? "admin" : user.role,
    filiere: user.filiere,
    center: user.center,
    offer: user.offer,
    status: isServerAdminEmail(user.email) ? "active" : user.status,
    createdAt: user.createdAt,
    trialStartedAt: user.trialStartedAt,
    trialExpiresAt: user.trialExpiresAt,
    trialDays: user.trialDays,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): UserProfile | null {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  let expectedSig: string;
  try {
    expectedSig = signPayload(encoded);
  } catch {
    return null;
  }
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedSessionPayload;
    if (!parsed || !parsed.email || !parsed.exp) return null;
    if (Math.floor(Date.now() / 1000) > parsed.exp) return null;

    const admin = isServerAdminEmail(parsed.email);
    const effectiveRole = admin ? "admin" : parsed.role;
    const expiredTrial =
      !admin &&
      effectiveRole === "student" &&
      parsed.status === "active" &&
      isTrialExpired(parsed.trialExpiresAt);
    const effectiveStatus: StudentStatus = admin
      ? "active"
      : expiredTrial
      ? "suspended"
      : parsed.status;
    const isTrial =
      !admin &&
      effectiveRole === "student" &&
      effectiveStatus === "active" &&
      Boolean(parsed.trialExpiresAt) &&
      !expiredTrial;

    return {
      id: parsed.id,
      email: parsed.email,
      fullName: parsed.fullName,
      phone: parsed.phone,
      role: effectiveRole,
      filiere: parsed.filiere,
      center: parsed.center,
      offer: parsed.offer,
      status: effectiveStatus,
      createdAt: parsed.createdAt,
      trialStartedAt: parsed.trialStartedAt,
      trialExpiresAt: parsed.trialExpiresAt,
      trialDays: parsed.trialDays,
      revokedAt: expiredTrial ? parsed.trialExpiresAt : undefined,
      isTrial,
    };
  } catch {
    return null;
  }
}

function isHttpsRequest(req?: Request): boolean {
  if (process.env.VERCEL === "1") return true;
  if (!req) return process.env.NODE_ENV === "production";
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim().toLowerCase() === "https";
  return req.url.startsWith("https://");
}

export function attachSessionCookie(res: NextResponse, user: UserProfile, req?: Request): void {
  const token = createSessionToken(user);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse, req?: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    path: "/",
    maxAge: 0,
  });
}

/** Contenu du cookie signé, sans relecture de la base. Préférer `getServerSession`. */
export async function getCookieSession(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

/**
 * Session revérifiée en base : un compte suspendu, expiré ou supprimé perd
 * l'accès immédiatement, sans attendre la fin du cookie (7 jours).
 */
export async function getServerSession(): Promise<UserProfile | null> {
  const session = await getCookieSession();
  // Les comptes professeurs principaux vivent dans l'environnement, pas en base.
  if (!session || isServerAdminEmail(session.email)) return session;

  const { client } = getServerSupabase();
  if (!client) return session;
  const { data, error } = await client.from("profiles").select("*").eq("id", session.id).maybeSingle();
  // Base injoignable : on garde le cookie, comme /api/auth/me.
  if (error) return session;

  const row = data as SupabaseProfileRow | null;
  if (!row || isRowDeleted(row)) return null;
  const user = mapRowToSafeProfile(row);
  if (user.status === "suspended" || (user.role === "student" && user.status !== "active")) return null;
  return user;
}

export async function requireAdminSession(): Promise<
  | { ok: true; user: UserProfile }
  | { ok: false; response: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentification administrateur requise." },
        { status: 401 }
      ),
    };
  }
  if (session.role !== "admin" && session.role !== "teacher") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Accès réservé aux professeurs et administrateurs." },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user: session };
}

export function getSecurityStatus(usingServiceRole: boolean): ServerSecurityStatus {
  const sessionSecret = (process.env.AUTH_SESSION_SECRET || "").trim();
  const eddamsPass = normalizeEnvPassword(process.env.ADMIN_EDDAMS_PASSWORD, "ADMIN_EDDAMS_PASSWORD");
  const khadirPass = normalizeEnvPassword(process.env.ADMIN_KHADIR_PASSWORD, "ADMIN_KHADIR_PASSWORD");
  return {
    httpOnlyCookie: true,
    scryptHashing: true,
    serviceRoleConfigured: usingServiceRole,
    sessionSecretConfigured: sessionSecret.length >= 16,
    customAdminPasswordsConfigured: Boolean(eddamsPass && khadirPass),
  };
}

// ── Limitation de débit anti-bruteforce (mémoire bornée par instance Node) ──
const MAX_RATE_BUCKET_ENTRIES = 2000;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function pruneRateBucket(now: number): void {
  if (rateBucket.size < MAX_RATE_BUCKET_ENTRIES) return;
  for (const [k, v] of rateBucket) {
    if (now > v.resetAt) rateBucket.delete(k);
  }
  // Si toujours saturé sous attaque distribuée, éviction FIFO des entrées les plus anciennes
  while (rateBucket.size >= MAX_RATE_BUCKET_ENTRIES) {
    const oldestKey = rateBucket.keys().next().value;
    if (!oldestKey) break;
    rateBucket.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 5 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBucket.get(key);
  if (!existing || now > existing.resetAt) {
    pruneRateBucket(now);
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
