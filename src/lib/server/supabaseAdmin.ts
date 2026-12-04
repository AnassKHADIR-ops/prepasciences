import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedUsingServiceRole = false;

/**
 * Client Supabase strictement côté serveur (Route Handlers uniquement).
 * Utilise en priorité `SUPABASE_SERVICE_ROLE_KEY` (contourne RLS côté serveur uniquement),
 * avec repli transitoire sur `NEXT_PUBLIC_SUPABASE_ANON_KEY` tant que la clé service_role
 * n'a pas encore été ajoutée dans `.env.local` / Vercel afin d'assurer une migration sans coupure.
 */
export function getServerSupabase(): {
  client: SupabaseClient | null;
  usingServiceRole: boolean;
} {
  if (cachedClient) {
    return { client: cachedClient, usingServiceRole: cachedUsingServiceRole };
  }

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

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
