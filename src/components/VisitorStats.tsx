"use client";
import { useEffect, useMemo, useState } from "react";
import { browserSupabase } from "@/lib/supabase";
import { useVisitorState } from "@/lib/visitor";

type View = { path: string; country: string | null; referrer: string | null; visitor_id: string; created_at: string };

const DAYS = 30;

function top<T extends string>(items: T[], n = 6) {
    const counts = new Map<T, number>();
    items.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

const flag = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0)));

/** Owner-only analytics: reads raw page views (allowed by RLS only for the owner). */
export default function VisitorStats() {
    const sb = browserSupabase()!;
    const live = useVisitorState();
    const [views, setViews] = useState<{ rows: View[]; at: number } | null>(null);
    const [totals, setTotals] = useState<{ total_views: number; unique_visitors: number } | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const at = Date.now();
        const since = new Date(at - DAYS * 864e5).toISOString();
        Promise.all([
            sb.from("page_views").select("path, country, referrer, visitor_id, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
            sb.from("site_stats").select("total_views, unique_visitors").eq("id", 1).single(),
        ]).then(([v, s]) => {
            if (v.error) setError(v.error.message);
            else setViews({ rows: v.data as View[], at });
            if (s.data) setTotals(s.data);
        });
    }, [sb]);

    const derived = useMemo(() => {
        if (!views) return null;
        const { rows, at } = views;
        const byDay = Array.from({ length: DAYS }, (_, i) => {
            const d = new Date(at - (DAYS - 1 - i) * 864e5).toISOString().slice(0, 10);
            return { d, n: 0 };
        });
        const index = new Map(byDay.map((b, i) => [b.d, i]));
        rows.forEach((v) => {
            const i = index.get(v.created_at.slice(0, 10));
            if (i !== undefined) byDay[i].n++;
        });
        return {
            byDay,
            max: Math.max(1, ...byDay.map((b) => b.n)),
            uniques: new Set(rows.map((v) => v.visitor_id)).size,
            pages: top(rows.map((v) => v.path)),
            countries: top(rows.filter((v) => v.country).map((v) => v.country as string)),
            referrers: top(rows.filter((v) => v.referrer).map((v) => v.referrer as string)),
        };
    }, [views]);

    const tiles = [
        { label: "online now", value: live.online },
        { label: "all-time visits", value: totals?.total_views },
        { label: "all-time visitors", value: totals?.unique_visitors },
        { label: `visitors, last ${DAYS} days`, value: derived?.uniques },
    ];

    return (
        <section className="mt-10" aria-label="Visitor analytics">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {tiles.map((t) => (
                    <div key={t.label} className="rounded-3xl bg-graphite p-5">
                        <p className="font-pixel text-5xl leading-none text-volt">{t.value?.toLocaleString("en-IN") ?? "–"}</p>
                        <p className="mt-2 text-sm text-white/70">{t.label}</p>
                    </div>
                ))}
            </div>

            {error && <p className="mt-4 text-sm font-medium text-[#d6336c]">Couldn&apos;t load visits: {error}</p>}

            {derived && (
                <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <div className="clay p-6">
                        <h3 className="font-semibold text-ink">Page views per day, last {DAYS} days</h3>
                        <div className="mt-5 flex h-36 items-end gap-[3px]" role="img" aria-label={`Daily page views; peak ${derived.max}`}>
                            {derived.byDay.map((b) => (
                                <div
                                    key={b.d}
                                    title={`${b.d}: ${b.n} views`}
                                    className="flex-1 rounded-t-[3px] bg-violet"
                                    style={{ height: `${Math.max(2, (b.n / derived.max) * 100)}%`, opacity: b.n ? 1 : 0.25 }}
                                />
                            ))}
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-muted">
                            <span>{derived.byDay[0].d}</span>
                            <span>today</span>
                        </div>
                    </div>
                    <div className="clay grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-1">
                        <List title="Top pages" rows={derived.pages} />
                        <List title="Countries" rows={derived.countries.map(([c, n]) => [`${flag(c)} ${c}`, n] as [string, number])} />
                        <List title="Referrers" rows={derived.referrers} empty="Mostly direct visits so far." />
                    </div>
                </div>
            )}
        </section>
    );
}

function List({ title, rows, empty = "No data yet." }: { title: string; rows: [string, number][]; empty?: string }) {
    return (
        <div>
            <h3 className="font-semibold text-ink">{title}</h3>
            {rows.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{empty}</p>
            ) : (
                <ul className="mt-2 space-y-1.5">
                    {rows.map(([k, n]) => (
                        <li key={k} className="flex justify-between gap-4 text-sm">
                            <span className="truncate text-ink/85">{k}</span>
                            <span className="font-pixel text-lg leading-none text-violet">{n}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
