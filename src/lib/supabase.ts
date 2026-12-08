import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && key);

/** Stateless client for server code (public reads, page-view inserts). */
export function serverSupabase(): SupabaseClient | null {
    if (!url || !key) return null;
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

let browserClient: SupabaseClient | null = null;

/** Singleton browser client; keeps the owner's stats session in localStorage. */
export function browserSupabase(): SupabaseClient | null {
    if (!url || !key) return null;
    browserClient ??= createClient(url, key);
    return browserClient;
}

export const OWNER_EMAIL = "shashwatp011@gmail.com";
