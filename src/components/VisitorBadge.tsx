"use client";
import { useVisitorState } from "@/lib/visitor";

const fmt = (n: number) => n.toLocaleString("en-IN");

/** Retro hit counter: live readers, total visits, and this visitor's number. */
export default function VisitorBadge() {
    const { online, totalViews, myNumber } = useVisitorState();
    if (online === null && totalViews === null) return null;

    const digits = myNumber ? String(myNumber).padStart(6, "0").split("") : null;

    return (
        <div className="mt-8 inline-flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-surface/80 px-4 py-3 backdrop-blur">
            {online !== null && (
                <span className="flex items-center gap-2 font-pixel text-xl leading-none text-ink">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3ccf6e] opacity-60" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#3ccf6e]" />
                    </span>
                    {online} online now
                </span>
            )}
            {totalViews !== null && (
                <span className="font-pixel text-xl leading-none text-muted">{fmt(totalViews)} visits</span>
            )}
            {digits && (
                <span className="flex items-center gap-2 font-pixel text-xl leading-none text-muted">
                    you&apos;re visitor
                    <span className="flex gap-0.5" aria-label={`number ${myNumber}`}>
                        {digits.map((d, i) => (
                            <span key={i} className="grid h-6 w-[18px] place-items-center rounded-[4px] bg-graphite text-lg text-volt">
                                {d}
                            </span>
                        ))}
                    </span>
                </span>
            )}
        </div>
    );
}
