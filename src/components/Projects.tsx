"use client";
import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";
import { projects } from "@/lib/data";


function TiltCard({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const onMove = (e: React.PointerEvent) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
    };
    const reset = () => {
        if (ref.current) ref.current.style.transform = "";
    };
    return (
        <div style={{ perspective: "900px" }} className="h-full">
            <div
                ref={ref}
                onPointerMove={onMove}
                onPointerLeave={reset}
                className="clay h-full transition-transform duration-200 ease-out will-change-transform"
            >
                {children}
            </div>
        </div>
    );
}

export default function Projects() {
    return (
        <section id="projects" className="scroll-mt-24 px-5 py-28 md:px-10">
            <div className="mx-auto max-w-6xl">
                <h2 className="font-display text-5xl md:text-6xl font-extrabold tracking-[-0.04em] text-ink">
                    Things I&apos;ve built
                </h2>
                <p className="mt-4 max-w-[46ch] text-lg text-muted">Agents, RAG and ML pipelines I built end to end.</p>

                <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
                    {projects.map((p) => (
                        <TiltCard key={p.title}>
                            <article className="flex h-full flex-col p-7">
                                <div className="mb-6 flex items-start justify-between gap-4">
                                    <div className="rounded-2xl bg-graphite px-4 py-3">
                                        <p className="font-pixel text-4xl leading-none text-volt">{p.stat}</p>
                                        <p className="mt-1 font-pixel text-lg leading-none text-white/60">{p.statLabel}</p>
                                    </div>
                                    <div className="flex gap-2">
                                    {p.live && (
                                        <a
                                            href={p.live}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${p.title} live site`}
                                            title="Live site"
                                            className="grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-ink hover:bg-violet hover:text-violet-ink transition-colors"
                                        >
                                            <ArrowUpRight size={20} />
                                        </a>
                                    )}
                                    {p.github && (
                                        <a
                                            href={p.github}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${p.title} on GitHub`}
                                            className="grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-ink hover:bg-violet hover:text-violet-ink transition-colors"
                                        >
                                            <Github size={20} />
                                        </a>
                                    )}
                                    </div>
                                </div>
                                {p.kind && <p className="mb-2 font-pixel text-xl leading-none text-violet">{p.kind}</p>}
                                <h3 className="text-2xl font-bold tracking-tight text-ink">{p.title}</h3>
                                <p className="mt-3 flex-grow text-muted">{p.description}</p>
                                {p.post && (
                                    <Link
                                        href={`/blog/${p.post}`}
                                        className="mt-4 self-start font-medium text-violet underline-offset-4 hover:underline"
                                    >
                                        How I built {p.title}
                                    </Link>
                                )}
                                <ul className="mt-6 flex flex-wrap gap-2">
                                    {p.tech.map((t) => (
                                        <li
                                            key={t}
                                            className="rounded-lg bg-surface-2 px-2.5 py-1 text-sm font-medium text-ink/80 border border-line"
                                        >
                                            {t}
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        </TiltCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
