"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { browserSupabase } from "@/lib/supabase";
import { getVisitorId, readStoredNumber, setVisitorState, storeNumber, trackingAllowed } from "@/lib/visitor";

/** Records one page view per route change and keeps a live "online now" count via Realtime presence. */
export default function VisitorTracker() {
    const pathname = usePathname();
    const lastTracked = useRef<string | null>(null);

    // Page views
    useEffect(() => {
        if (!pathname || pathname.startsWith("/stats") || lastTracked.current === pathname) return;
        lastTracked.current = pathname;

        const sb = browserSupabase();
        const stored = readStoredNumber();
        if (stored) setVisitorState({ myNumber: stored });

        const loadTotals = async () => {
            if (!sb) return;
            const { data } = await sb.from("site_stats").select("total_views, unique_visitors").eq("id", 1).single();
            if (data) setVisitorState({ totalViews: data.total_views, uniqueVisitors: data.unique_visitors });
        };

        const id = getVisitorId();
        if (!id || !trackingAllowed()) {
            loadTotals();
            return;
        }

        fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: pathname, visitorId: id, referrer: document.referrer }),
            keepalive: true,
        })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                if (!d) return loadTotals();
                setVisitorState({ totalViews: d.totalViews, uniqueVisitors: d.uniqueVisitors });
                if (!readStoredNumber() && d.uniqueVisitors) {
                    storeNumber(d.uniqueVisitors);
                    setVisitorState({ myNumber: d.uniqueVisitors });
                }
            })
            .catch(loadTotals);
    }, [pathname]);

    // Live presence (one channel for the whole visit)
    useEffect(() => {
        const sb = browserSupabase();
        const id = getVisitorId() ?? crypto.randomUUID();
        if (!sb) return;
        const channel = sb.channel("online-visitors", { config: { presence: { key: id } } });
        channel
            .on("presence", { event: "sync" }, () => {
                setVisitorState({ online: Object.keys(channel.presenceState()).length });
            })
            .subscribe((status) => {
                if (status === "SUBSCRIBED") channel.track({ at: Date.now() });
            });
        return () => {
            sb.removeChannel(channel);
        };
    }, []);

    return null;
}
