import { adminSupabase, ipHash, isProduction } from '@/lib/supabase-admin';

/**
 * Chatbot rate limits and spend caps.
 *
 * Every request reserves its *worst-case* cost (full prompt + the maximum output) against a
 * daily and a monthly budget before Gemini is called, so real spend can never exceed the
 * caps. Typical answers cost a fraction of the reservation, so real spend sits well below them.
 *
 * Counters live in Supabase (public.chat_consume, callable only with the secret key) so
 * limits hold across serverless instances. In production, if Supabase can't be reached the
 * chat is refused (fail closed): a per-instance memory limiter would multiply the budget by
 * the number of warm instances. The in-memory limiter is only used in local development.
 */

function envNumber(name: string, fallback: number) {
    const v = Number(process.env[name]);
    return Number.isFinite(v) && v > 0 ? v : fallback;
}

export const CHAT_LIMITS = {
    visitorPerMinute: envNumber('CHAT_VISITOR_PER_MINUTE', 6),
    visitorPerDay: envNumber('CHAT_VISITOR_PER_DAY', 40),
    dailyBudgetUsd: envNumber('CHAT_DAILY_BUDGET_USD', 1),
    monthlyBudgetUsd: envNumber('CHAT_MONTHLY_BUDGET_USD', 10),
};

// Gemini 3.5 Flash-Lite list prices, USD per 1M tokens (thinking tokens bill as output).
const PRICE_INPUT_PER_M = 0.3;
const PRICE_OUTPUT_PER_M = 2.5;

/** Upper bound on cost, in micro-dollars. Assumes ~3 chars per token (real text is closer to 4). */
export function worstCaseCostMicros(inputChars: number, maxOutputTokens: number) {
    const inputTokens = Math.ceil(inputChars / 3);
    return Math.ceil(inputTokens * PRICE_INPUT_PER_M + maxOutputTokens * PRICE_OUTPUT_PER_M);
}

export function actualCostMicros(usage?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number }) {
    if (!usage) return 0;
    const out = (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0);
    return (usage.promptTokenCount ?? 0) * PRICE_INPUT_PER_M + out * PRICE_OUTPUT_PER_M;
}

/** A per-day pseudonymous visitor id: raw IPs are never stored. */
export function visitorId(req: Request) {
    return ipHash(req, 'chat') ?? (isProduction ? null : 'local-dev');
}

export type LimitResult =
    | { allowed: true }
    | { allowed: false; reason: 'visitor_minute' | 'visitor_day' | 'budget_day' | 'budget_month' | 'unavailable'; retryAfter: number };

const UNAVAILABLE: LimitResult = { allowed: false, reason: 'unavailable', retryAfter: 60 };

// ---- In-memory fallback (per server instance) ----
const memory = new Map<string, { value: number; expires: number }>();

function memoryConsume(visitor: string, cost: number): LimitResult {
    const now = Date.now();
    const d = new Date(now).toISOString();
    const keys = {
        minute: `v:${visitor}:m:${d.slice(0, 16)}`,
        day: `v:${visitor}:d:${d.slice(0, 10)}`,
        gday: `g:d:${d.slice(0, 10)}`,
        gmonth: `g:m:${d.slice(0, 7)}`,
    };
    const get = (k: string) => {
        const e = memory.get(k);
        return e && e.expires > now ? e.value : 0;
    };
    const add = (k: string, n: number, ttl: number) => memory.set(k, { value: get(k) + n, expires: now + ttl });
    const midnight = Math.ceil((Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1) - now) / 1000);

    if (get(keys.gmonth) + cost > CHAT_LIMITS.monthlyBudgetUsd * 1e6) return { allowed: false, reason: 'budget_month', retryAfter: midnight };
    if (get(keys.gday) + cost > CHAT_LIMITS.dailyBudgetUsd * 1e6) return { allowed: false, reason: 'budget_day', retryAfter: midnight };
    if (get(keys.day) >= CHAT_LIMITS.visitorPerDay) return { allowed: false, reason: 'visitor_day', retryAfter: midnight };
    if (get(keys.minute) >= CHAT_LIMITS.visitorPerMinute) {
        return { allowed: false, reason: 'visitor_minute', retryAfter: 60 - new Date(now).getUTCSeconds() };
    }
    add(keys.minute, 1, 120_000);
    add(keys.day, 1, 2 * 86_400_000);
    add(keys.gday, cost, 2 * 86_400_000);
    add(keys.gmonth, cost, 40 * 86_400_000);
    if (memory.size > 5000) for (const [k, e] of memory) if (e.expires <= now) memory.delete(k);
    return { allowed: true };
}

export async function consumeChatQuota(visitor: string | null, costMicros: number): Promise<LimitResult> {
    if (!visitor) return UNAVAILABLE;
    const supabase = adminSupabase();
    if (supabase) {
        const { data, error } = await supabase.rpc('chat_consume', {
            p_visitor: visitor,
            p_cost_micros: costMicros,
            p_visitor_per_minute: CHAT_LIMITS.visitorPerMinute,
            p_visitor_per_day: CHAT_LIMITS.visitorPerDay,
            p_day_budget_micros: Math.round(CHAT_LIMITS.dailyBudgetUsd * 1e6),
            p_month_budget_micros: Math.round(CHAT_LIMITS.monthlyBudgetUsd * 1e6),
        });
        if (!error && data) {
            return data.allowed ? { allowed: true } : { allowed: false, reason: data.reason, retryAfter: data.retry_after };
        }
        console.error('Chat limits: Supabase check failed', error);
    } else {
        console.error('Chat limits: SUPABASE_SECRET_KEY or NEXT_PUBLIC_SUPABASE_URL is not set');
    }
    // Fail closed in production; the memory limiter is only for local development.
    if (isProduction) return UNAVAILABLE;
    return memoryConsume(visitor, costMicros);
}

export function limitMessage(r: Exclude<LimitResult, { allowed: true }>) {
    switch (r.reason) {
        case 'visitor_minute':
            return `Whoa, that's a lot of questions at once! Give me ${r.retryAfter}s to catch my breath. ⏳`;
        case 'visitor_day':
            return "You've hit today's question limit for the chat. Come back tomorrow, or email me directly and I'll answer in person. 📬";
        case 'unavailable':
            return "The chat is taking a short break right now. Try again in a minute, or email me directly. 📬";
        case 'budget_day':
        case 'budget_month':
            return "My AI twin is resting for now (it's had a busy day). Email me or use the contact form and I'll reply personally. 📬";
    }
}
