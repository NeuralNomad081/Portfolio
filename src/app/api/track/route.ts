import { NextResponse } from "next/server";
import { adminSupabase, ipHash, rateHit } from "@/lib/supabase-admin";

// Per IP: enough for real browsing, too little to inflate the counters meaningfully.
const PER_MINUTE = 30;
const PER_DAY = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
    const sb = adminSupabase();
    if (!sb) return NextResponse.json({ error: "Tracking is not configured" }, { status: 503 });

    let body: { path?: unknown; visitorId?: unknown; referrer?: unknown };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const path = typeof body.path === "string" ? body.path.split("?")[0].slice(0, 200) : "";
    const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
    if (!path.startsWith("/") || !UUID.test(visitorId)) {
        return NextResponse.json({ error: "path and visitorId are required" }, { status: 400 });
    }

    // Keep only the referring host, never the full URL.
    let referrer: string | null = null;
    if (typeof body.referrer === "string" && body.referrer) {
        try {
            const host = new URL(body.referrer).host;
            if (host && host !== req.headers.get("host")) referrer = host.slice(0, 300);
        } catch {
            /* ignore malformed referrer */
        }
    }

    const ip = ipHash(req, "track");
    if (!ip) return NextResponse.json({ error: "Could not identify client" }, { status: 400 });
    if (!(await rateHit(`track:m:${ip}`, PER_MINUTE, 60)) || !(await rateHit(`track:d:${ip}`, PER_DAY, 86_400))) {
        return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "60" } });
    }

    // Vercel sets this at the edge; it's a 2-letter country code, not an IP.
    const country = req.headers.get("x-vercel-ip-country");

    const { error } = await sb.from("page_views").insert({
        path,
        visitor_id: visitorId,
        referrer,
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    });
    if (error) {
        console.error("track insert failed:", error.message);
        return NextResponse.json({ error: "Could not record visit" }, { status: 500 });
    }

    const { data: stats } = await sb.from("site_stats").select("total_views, unique_visitors").eq("id", 1).single();
    return NextResponse.json({
        totalViews: stats?.total_views ?? null,
        uniqueVisitors: stats?.unique_visitors ?? null,
    });
}
