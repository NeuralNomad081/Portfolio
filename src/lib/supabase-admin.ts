import "server-only";
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the project's secret key (sb_secret_...).
 *
 * Writes that must not be open to the public (chat spend counters, page views) go through
 * this client. The matching database objects are granted to service_role only, so the
 * publishable key in the browser can't touch them.
 *
 * Never import this from a client component; the "server-only" import makes that a build error.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

let admin: SupabaseClient | null = null;

export function adminSupabase(): SupabaseClient | null {
    if (!url || !secret) return null;
    admin ??= createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    return admin;
}

/** True in deployed environments, where limits must fail closed instead of falling back. */
export const isProduction = process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "development";

/**
 * A per-day pseudonymous id for the caller's IP: raw IPs are never stored.
 * On Vercel, x-real-ip is set by the edge and can't be spoofed by the client.
 * Returns null when no IP is available, so callers never lump everyone into one bucket.
 */
export function ipHash(req: Request, scope: string): string | null {
    const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (!ip) return null;
    const day = new Date().toISOString().slice(0, 10);
    return createHash("sha256").update(`portfolio-${scope}:${day}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Counts one hit against a fixed-window bucket; false once the limit is reached.
 * Fails closed in production if the database can't be reached.
 */
export async function rateHit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
    const sb = adminSupabase();
    if (!sb) return !isProduction;
    const { data, error } = await sb.rpc("rate_hit", { p_bucket: bucket, p_limit: limit, p_window_seconds: windowSeconds });
    if (error) {
        console.error("rate_hit failed:", error.message);
        return !isProduction;
    }
    return data === true;
}
