import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedUsingServiceRole = false;
let cachedKeyType: "sb_secret" | "jwt" | "sb_publishable" | "other" | "none" = "none";

function detectKeyType(key: string): "sb_secret" | "jwt" | "sb_publishable" | "other" | "none" {
  if (!key) return "none";
  if (key.startsWith("sb_secret_")) return "sb_secret";
  if (key.startsWith("sb_publishable_")) return "sb_publishable";
  if (key.startsWith("eyJ")) return "jwt";
  return "other";
}

/**
 * Nettoie une variable d'environnement serveur (espaces, guillemets, chevrons,
 * ou préfixe "NOM_VARIABLE=" collé par erreur dans Vercel / .env.local).
 */
export function normalizeServerEnv(raw: string | undefined, envKey: string): string {
  let val = (raw || "").trim();
  if (!val) return "";

  const prefix = `${envKey}=`;
  if (val.startsWith(prefix)) {
    val = val.slice(prefix.length).trim();
  }

  if (
    val.length >= 2 &&
    ((val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'")) ||
      (val.startsWith("`") && val.endsWith("`")) ||
      (val.startsWith("<") && val.endsWith(">")))
  ) {
    val = val.slice(1, -1).trim();
  }

  return val;
}

/**
 * Client Supabase strictement côté serveur (Route Handlers uniquement).
 * Utilise en priorité `SUPABASE_SERVICE_ROLE_KEY` (ou ses alias `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_KEY`)
 * pour contourner RLS côté serveur uniquement, avec repli transitoire sur la clé publique.
 */
export function getServerSupabase(): {
  client: SupabaseClient | null;
  usingServiceRole: boolean;
  keyType: "sb_secret" | "jwt" | "sb_publishable" | "other" | "none";
} {
  if (cachedClient) {
    return {
      client: cachedClient,
      usingServiceRole: cachedUsingServiceRole,
      keyType: cachedKeyType,
    };
  }

  const supabaseUrl =
    normalizeServerEnv(process.env.NEXT_PUBLIC_SUPABASE_URL, "NEXT_PUBLIC_SUPABASE_URL") ||
    normalizeServerEnv(process.env.SUPABASE_URL, "SUPABASE_URL");

  const rawServiceRoleKey =
    normalizeServerEnv(process.env.SUPABASE_SERVICE_ROLE_KEY, "SUPABASE_SERVICE_ROLE_KEY") ||
    normalizeServerEnv(process.env.SUPABASE_SECRET_KEY, "SUPABASE_SECRET_KEY") ||
    normalizeServerEnv(process.env.SUPABASE_SERVICE_KEY, "SUPABASE_SERVICE_KEY");

  const anonKey =
    normalizeServerEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, "NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
    normalizeServerEnv(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    );

  // Ne pas considérer une clé publishable collée par erreur dans SUPABASE_SERVICE_ROLE_KEY comme une clé service_role
  const isValidServiceKey =
    Boolean(rawServiceRoleKey) && !rawServiceRoleKey.startsWith("sb_publishable_");
  if (!isValidServiceKey && (process.env.VERCEL === "1" || process.env.NODE_ENV === "production")) {
    console.warn(
      "[supabaseAdmin] SUPABASE_SERVICE_ROLE_KEY absente ou invalide en production : les tables privées protégées par RLS seront inaccessibles."
    );
  }
  const key = isValidServiceKey ? rawServiceRoleKey : anonKey;

  if (!supabaseUrl || !key) {
    return { client: null, usingServiceRole: false, keyType: "none" };
  }

  cachedUsingServiceRole = isValidServiceKey;
  cachedKeyType = detectKeyType(key);
  cachedClient = createClient(supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return {
    client: cachedClient,
    usingServiceRole: cachedUsingServiceRole,
    keyType: cachedKeyType,
  };
}
