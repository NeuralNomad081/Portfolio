"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import TrainerDevice from "./TrainerDevice";
import PixelArt, { SPRITES } from "./PixelArt";
import VisitorBadge from "./VisitorBadge";

const coins = [
    { sprite: SPRITES.smiley, cls: "left-[52%] top-[14%] w-20 md:w-24", r: "-12deg", depth: 0.6, title: "Pixel smiley" },
    { sprite: SPRITES.brackets, cls: "right-[4%] bottom-[10%] w-16 md:w-24", r: "14deg", depth: 1, title: "Pixel code brackets" },
    { sprite: SPRITES.cursor, cls: "left-[44%] bottom-[6%] w-14 md:w-20", r: "-18deg", depth: 0.4, title: "Pixel cursor" },
];

export default function Hero() {
    const root = useRef<HTMLElement>(null);

    // Gentle mouse parallax on the floating pixel objects.
    useEffect(() => {
        const el = root.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const onMove = (e: PointerEvent) => {
            const x = e.clientX / window.innerWidth - 0.5;
            const y = e.clientY / window.innerHeight - 0.5;
            el.style.setProperty("--mx", x.toFixed(3));
            el.style.setProperty("--my", y.toFixed(3));
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
    }, []);

    return (
        <section
            id="top"
            ref={root}
            className="relative min-h-[100svh] overflow-hidden px-5 pt-28 pb-24 md:px-10"
        >
            {coins.map((c, i) => (
                <div
                    key={i}
                    className={`pointer-events-none absolute z-0 hidden sm:block ${c.cls}`}
                    style={{
                        transform: `translate(calc(var(--mx, 0) * ${c.depth * -60}px), calc(var(--my, 0) * ${c.depth * -60}px))`,
                        transition: "transform 0.3s ease-out",
                    }}
                >
                    <div className="animate-float" style={{ ["--r" as string]: c.r, animationDelay: `${i * -2}s` }}>
                        <PixelArt
                            sprite={c.sprite}
                            face="var(--surface-2)"
                            mark="var(--violet)"
                            side="color-mix(in oklab, var(--violet) 45%, var(--bg-2))"
                            className="w-full h-auto drop-shadow-[0_20px_20px_rgb(var(--shadow-rgb)/0.3)]"
                            title={c.title}
                        />
                    </div>
                </div>
            ))}

            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_1fr] min-h-[calc(100svh-13rem)]">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                >
                    <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-muted border border-line">
                        <span className="h-2 w-2 rounded-full bg-[#3ccf6e] shadow-[0_0_0_3px_rgb(60_207_110/0.25)]" />
                        AI Engineer at Biltzen Tech Solutions, building for BP
                    </p>
                    <h1 className="font-display text-[clamp(3.2rem,9vw,7.2rem)] font-extrabold leading-[0.9] tracking-[-0.045em] text-ink">
                        Shashwat
                        <br />
                        Pandey
                    </h1>
                    <p className="mt-7 max-w-[34ch] text-xl md:text-2xl leading-snug text-muted">
                        AI engineer. I take agentic LLM systems from concept to production. Right now that’s root-cause analysis for BP’s logistics, built on Claude and AWS.
                    </p>
                    <div className="mt-10 flex flex-wrap gap-4">
                        <a
                            href="#projects"
                            className="press rounded-2xl bg-violet px-6 py-3.5 text-lg font-semibold text-violet-ink"
                        >
                            See my projects
                        </a>
                        <a
                            href="#contact"
                            className="press rounded-2xl bg-surface px-6 py-3.5 text-lg font-semibold text-ink border border-line"
                        >
                            Get in touch
                        </a>
                    </div>
                    <VisitorBadge />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 40, rotate: 6 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
                    className="flex flex-col items-center"
                >
                    <TrainerDevice />
                    <p className="mt-32 text-center text-sm text-muted max-w-[32ch]">
                        Go on, train a model. The D-pad sets the learning rate and seed. Crank it up and watch it blow up.
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
