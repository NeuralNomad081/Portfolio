import { highlights as items } from "@/lib/data";

export default function Ticker() {
    const row = [...items, ...items];
    return (
        <section aria-label="Impact highlights" className="relative -rotate-[1.5deg] my-4 bg-graphite py-4 overflow-hidden">
            <ul className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
                {row.map((it, i) => (
                    <li
                        key={i}
                        aria-hidden={i >= items.length}
                        className="flex items-center gap-3 whitespace-nowrap font-pixel text-2xl leading-none"
                    >
                        <span className="text-white/70">{it.label}</span>
                        <span className={it.up ? "text-volt" : "text-[#b9a9ff]"}>
                            {it.up ? "▲" : "▼"} {it.value}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
