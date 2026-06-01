import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase is optional. The simulator is fully client-side; Supabase only
 * powers persistence (saved simulations) and shareable permalinks. When env
 * vars are absent, helpers degrade gracefully and the app still works.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}

export const isSupabaseConfigured = Boolean(url && anonKey);
