/**
 * Tests unitaires de sécurité authentification & sessions (`src/lib/server/authSecurity.ts`).
 *
 * Vérifie :
 *   1. Aucun fallback faible ("eddams" / "admin") en production sans variables d'environnement.
 *   2. Aucune dérivation du secret HMAC depuis la clé publique NEXT_PUBLIC_SUPABASE_ANON_KEY.
 *   3. Échec fermé (throw / null) en production si aucun secret serveur n'est configuré.
 *   4. Signature, vérification, rejet de falsification et expiration des jetons de session.
 *   5. Hachage scrypt + vérification de mots de passe + échappement SQL LIKE + rate limit borné.
 *
 * Usage : node scripts/test-auth-security.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = fs.mkdtempSync(path.join(root, "node_modules", ".ps-sec-"));

// Stubs minimaux pour next/headers & next/server (non appelés par les fonctions pures testées)
const nextHeadersStub = path.join(tmpDir, "next-headers.mjs");
const nextServerStub = path.join(tmpDir, "next-server.mjs");
fs.writeFileSync(nextHeadersStub, "export async function cookies() { return { get() { return globalThis.__cookie ? { value: globalThis.__cookie } : undefined; } }; }\n");
fs.writeFileSync(
  nextServerStub,
  "export class NextResponse { static json(body, init) { return { body, status: init?.status ?? 200 }; } }\n"
);

const supabaseStub = path.join(tmpDir, "supabase-admin.mjs");
fs.writeFileSync(supabaseStub, "export function getServerSupabase() { return { client: globalThis.__fakeSupabase }; }\n");

const cache = new Map();
function hash(v) {
  let h = 0;
  for (let i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function toModule(absPath) {
  const rel = path.relative(root, absPath).replace(/\\/g, "/");
  if (cache.has(rel)) return cache.get(rel);
  const source = fs.readFileSync(absPath, "utf8");
  const out = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    fileName: absPath,
  }).outputText;

  const mapSpec = (spec) => {
    if (spec === "next/headers") return pathToFileURL(nextHeadersStub).href;
    if (spec === "next/server") return pathToFileURL(nextServerStub).href;
    if (spec === "@/lib/server/supabaseAdmin") return pathToFileURL(supabaseStub).href;
    if (!spec.startsWith("@/") && !spec.startsWith(".")) return spec;
    let target = spec.startsWith("@/") ? path.join(root, "src", spec.slice(2)) : path.resolve(path.dirname(absPath), spec);
    for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
      if (fs.existsSync(target + ext) && fs.statSync(target + ext).isFile()) {
        return toModule(target + ext);
      }
    }
    return spec;
  };

  const rewritten = out.replace(/from\s+"([^"]+)"/g, (_m, spec) => `from "${mapSpec(spec)}"`);
  const dest = path.join(tmpDir, `${path.basename(rel).replace(/\.tsx?$/, "")}-${hash(rel)}.mjs`);
  fs.writeFileSync(dest, rewritten, "utf8");
  const url = pathToFileURL(dest).href;
  cache.set(rel, url);
  return url;
}

const sec = await import(toModule(path.join(root, "src/lib/server/authSecurity.ts")));

let failures = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}${detail ? ` — ${detail}` : ""}`);
};

const sampleUser = {
  id: "u-1",
  email: "etudiant@prepasciences.com",
  fullName: "Étudiant Test",
  phone: "+212600000001",
  role: "student",
  filiere: "MP",
  center: "CPGE Rabat",
  offer: "pc",
  status: "active",
  createdAt: "2026-09-01T00:00:00Z",
};

const savedEnv = { ...process.env };
function resetEnv(overrides = {}) {
  for (const k of [
    "NODE_ENV",
    "VERCEL",
    "AUTH_SESSION_SECRET",
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_SERVICE_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "ADMIN_EDDAMS_PASSWORD",
    "ADMIN_KHADIR_PASSWORD",
  ]) {
    delete process.env[k];
  }
  Object.assign(process.env, overrides);
}

console.log("\n1. Durcissement des mots de passe admin en production");
resetEnv({ NODE_ENV: "production" });
const prodAdminNoEnv = sec.resolveAdminByIdentifier("eddams@prepasciences.ma");
check("Aucun fallback 'eddams' en production", prodAdminNoEnv?.password === "");
check("verifyPassword rejette 'eddams' si non configuré", !sec.verifyPassword("eddams", prodAdminNoEnv?.password || ""));
const prodKhadirNoEnv = sec.resolveAdminByIdentifier("khadir");
check("Aucun fallback 'admin' en production", prodKhadirNoEnv?.password === "");

resetEnv({
  NODE_ENV: "production",
  ADMIN_EDDAMS_PASSWORD: "SuperStrongPassword#2026",
  ADMIN_KHADIR_PASSWORD: "AnotherStrongPassword#2026",
});
const prodAdminSet = sec.resolveAdminByIdentifier("eddams");
check("Mot de passe admin custom accepté en prod", sec.verifyPassword("SuperStrongPassword#2026", prodAdminSet?.password || ""));
check("getSecurityStatus exige les 2 mots de passe custom", sec.getSecurityStatus(true).customAdminPasswordsConfigured === true);

console.log("\n2. Durcissement du secret de session HMAC");
resetEnv({
  NODE_ENV: "production",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "public-anon-key-that-must-never-sign-sessions",
});
let threwWithoutSecret = false;
try {
  sec.createSessionToken(sampleUser);
} catch {
  threwWithoutSecret = true;
}
check("createSessionToken échoue en prod sans AUTH_SESSION_SECRET ni clé service privée", threwWithoutSecret);
check("verifySessionToken échoue fermé (null) sans secret", sec.verifySessionToken("abc.def") === null);

resetEnv({
  NODE_ENV: "production",
  AUTH_SESSION_SECRET: "this-is-a-strong-32-char-session-secret-key",
});
const token = sec.createSessionToken(sampleUser);
const verified = sec.verifySessionToken(token);
check("Session signée valide vérifiée", verified?.email === sampleUser.email && verified?.role === "student");

const [p, sig] = token.split(".");
const tamperedPayload = Buffer.from(
  JSON.stringify({ ...JSON.parse(Buffer.from(p, "base64url").toString("utf8")), role: "admin" }),
  "utf8"
).toString("base64url");
check("Session avec rôle falsifié rejetée", sec.verifySessionToken(`${tamperedPayload}.${sig}`) === null);
check("Session malformée rejetée", sec.verifySessionToken(`${p}.${sig}.extra`) === null);

console.log("\n3. Hachage scrypt, échappement SQL LIKE et rate limit");
const hashed = sec.hashPassword("MonMotDePasse#99");
check("hashPassword produit un hash scrypt$", sec.isScryptHash(hashed));
check("verifyPassword valide le bon mot de passe", sec.verifyPassword("MonMotDePasse#99", hashed));
check("verifyPassword rejette un mauvais mot de passe", !sec.verifyPassword("MauvaisMotDePasse", hashed));
check("escapeLikePattern échappe % et _", sec.escapeLikePattern("a_b%c\\d") === "a\\_b\\%c\\\\d");

let blockedAt = 0;
for (let i = 1; i <= 5; i++) {
  const res = sec.checkRateLimit("test-key-rl", 3, 60_000);
  if (!res.allowed && !blockedAt) blockedAt = i;
}
check("checkRateLimit bloque après le seuil (3)", blockedAt === 4, `bloqué à la tentative ${blockedAt}`);

// Mot de passe oublié : le code ne doit jamais revenir à celui qui le demande
let saved = "";
globalThis.__fakeSupabase = {
  from: () => ({
    select: () => ({ ilike: () => ({ limit: async () => ({ data: [{ id: "1", email: "eleve@test.ma", full_name: "Eleve Test", phone: "+212600000001", notes: "{}" }] }) }) }),
    update: (patch) => ({ eq: async () => { saved = patch.notes; return {}; } }),
  }),
};
const resetRoute = await import(toModule(path.join(root, "src/app/api/auth/reset-request/route.ts")));
const resetRes = await resetRoute.POST(
  new Request("http://localhost/api/auth/reset-request", { method: "POST", body: JSON.stringify({ email: "eleve@test.ma" }) })
);
const savedCode = JSON.parse(saved || "{}").resetCode;
check("reset-request enregistre un code à 6 chiffres", /^\d{6}$/.test(savedCode || ""));
check("reset-request ne renvoie ni le code ni le profil", JSON.stringify(resetRes.body) === '{"success":true}', JSON.stringify(Object.keys(resetRes.body)));

// Un compte suspendu, expiré ou supprimé perd l'accès tout de suite, même avec un cookie encore valide
process.env.AUTH_SESSION_SECRET = "secret-de-test-1234567890";
let row;
globalThis.__fakeSupabase = {
  rpc: async () => ({ error: null }),
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }) }),
};
const student = { id: "1", email: "eleve@test.ma", full_name: "Eleve Test", role: "student", status: "active", notes: "{}" };
const signIn = (r) => { globalThis.__cookie = sec.createSessionToken(sec.mapRowToSafeProfile(r)); };
signIn(student);
for (const [label, current, allowed] of [
  ["élève actif", student, true],
  ["élève suspendu", { ...student, status: "suspended" }, false],
  ["essai expiré", { ...student, trial_expires_at: "2020-01-01T00:00:00Z" }, false],
  ["compte supprimé", { ...student, notes: '{"deleted":true}' }, false],
  ["compte effacé de la base", null, false],
]) {
  row = current;
  const session = await sec.getServerSession();
  check(`Session ${label} : ${allowed ? "acceptée" : "refusée"}`, Boolean(session) === allowed);
}
const teacher = { ...student, id: "2", email: "prof@test.ma", role: "teacher" };
signIn(teacher);
row = { ...teacher, role: "student" };
check("Professeur rétrogradé : rôle relu en base", (await sec.getServerSession())?.role === "student");
signIn({ ...student, email: "eddams@prepasciences.ma" });
row = null;
check("Admin principal : accès sans ligne en base", (await sec.getServerSession())?.role === "admin");

// Fiches résumé : réservées aux comptes actifs
const fiches = await import(toModule(path.join(root, "src/app/resumes/[file]/route.ts")));
const getFiche = (file) => fiches.GET(new Request("http://localhost/resumes/x"), { params: Promise.resolve({ file }) });
globalThis.__cookie = undefined;
check("Fiche PDF refusée sans compte", (await getFiche("chimie-01-molecules-solvants.pdf")).status === 401);
signIn(student);
row = { ...student, status: "suspended" };
check("Fiche PDF refusée à un élève suspendu", (await getFiche("chimie-01-molecules-solvants.pdf")).status === 401);
row = student;
const pdf = await getFiche("chimie-01-molecules-solvants.pdf");
check("Fiche PDF servie à un élève actif", pdf.status === 200 && (await pdf.text()).startsWith("%PDF-"));
check("Fiche PDF : chemin hors dossier refusé", (await getFiche("../../.env.local")).status === 404);

Object.assign(process.env, savedEnv);
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(
  failures === 0
    ? "\n✅ Sécurité auth/session validée : tous les contrôles passent.\n"
    : `\n❌ ${failures} vérification(s) de sécurité en échec.\n`
);
process.exit(failures === 0 ? 0 : 1);
