import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedUsingServiceRole = false;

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
} {
  if (cachedClient) {
    return { client: cachedClient, usingServiceRole: cachedUsingServiceRole };
  }

  const supabaseUrl =
    normalizeServerEnv(process.env.NEXT_PUBLIC_SUPABASE_URL, "NEXT_PUBLIC_SUPABASE_URL") ||
    normalizeServerEnv(process.env.SUPABASE_URL, "SUPABASE_URL");

  const serviceRoleKey =
    normalizeServerEnv(process.env.SUPABASE_SERVICE_ROLE_KEY, "SUPABASE_SERVICE_ROLE_KEY") ||
    normalizeServerEnv(process.env.SUPABASE_SECRET_KEY, "SUPABASE_SECRET_KEY") ||
    normalizeServerEnv(process.env.SUPABASE_SERVICE_KEY, "SUPABASE_SERVICE_KEY");

  const anonKey =
    normalizeServerEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, "NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
    normalizeServerEnv(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    );

  const key = serviceRoleKey || anonKey;
  if (!supabaseUrl || !key) {
    return { client: null, usingServiceRole: false };
  }

  cachedUsingServiceRole = Boolean(serviceRoleKey);
  cachedClient = createClient(supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return { client: cachedClient, usingServiceRole: cachedUsingServiceRole };
}
