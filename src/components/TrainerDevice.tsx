"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toggleTheme } from "@/lib/theme";

const LRS = [0.0001, 0.001, 0.01, 0.05, 0.1, 0.3, 0.8, 1.5];
const EPOCHS = 80;
const W = 320;
const H = 200;

/** Deterministic toy loss curve. Small lr: slow descent. Big lr: oscillation, then divergence. */
function lossCurve(lr: number, seed: number) {
    let s = seed;
    const rnd = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647 - 0.5;
    };
    const pts: number[] = [];
    let loss = 2.4;
    for (let e = 0; e < EPOCHS; e++) {
        if (lr <= 0.3) {
            const k = Math.min(lr * 6, 0.6);
            loss = loss - k * (loss - 0.08) + rnd() * 0.06;
        } else {
            const amp = (lr - 0.3) * 1.6;
            loss = 1.0 + Math.sin(e * (0.5 + lr * 0.4)) * amp * (1 + e / 40) + rnd() * 0.25;
        }
        pts.push(Math.max(0.02, Math.min(loss, 3)));
    }
    return pts;
}

function verdict(lr: number) {
    if (lr < 0.001) return "too slow";
    if (lr <= 0.1) return "converging";
    if (lr <= 0.3) return "a bit jumpy";
    return "diverging!";
}

export default function TrainerDevice() {
    const [lrIdx, setLrIdx] = useState(2);
    const [seed, setSeed] = useState(7);
    const [epoch, setEpoch] = useState(0);
    const raf = useRef<number>(0);

    const lr = LRS[lrIdx];
    const curve = lossCurve(lr, seed);

    const run = useCallback(() => {
        cancelAnimationFrame(raf.current);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
            raf.current = requestAnimationFrame(() => setEpoch(EPOCHS));
            return;
        }
        const start = performance.now();
        const tick = (t: number) => {
            const e = Math.min(EPOCHS, Math.floor((t - start) / 22));
            setEpoch(e);
            if (e < EPOCHS) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
    }, []);

    useEffect(() => {
        run();
        return () => cancelAnimationFrame(raf.current);
    }, [lrIdx, seed, run]);

    const shown = curve.slice(0, Math.max(1, epoch));
    const path = shown
        .map((v, i) => {
            const x = 16 + (i / (EPOCHS - 1)) * (W - 32);
            const y = H - 20 - (v / 3) * (H - 56);
            return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(" ");
    const current = shown[shown.length - 1];

    const btn =
        "outline-none focus-visible:ring-4 focus-visible:ring-volt/70 transition-transform active:translate-y-[3px]";

    return (
        <div className="relative w-full max-w-[440px] select-none" style={{ perspective: "1200px" }}>
            <div
                className="relative rounded-[44px] bg-graphite p-6 sm:p-7 pb-8"
                style={{
                    transform: "rotateX(8deg) rotateY(-14deg) rotateZ(-4deg)",
                    boxShadow:
                        "inset 0 2px 0 rgb(255 255 255 / 0.12), inset 0 -10px 0 rgb(0 0 0 / 0.35), 18px 30px 0 -6px rgb(0 0 0 / 0.25), 0 50px 80px -30px rgb(var(--shadow-rgb) / 0.7)",
                    backgroundImage:
                        "radial-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px)",
                    backgroundSize: "6px 6px",
                }}
            >
                {/* camera dot */}
                <span className="absolute right-6 top-5 h-2.5 w-2.5 rounded-full bg-black/60 ring-1 ring-white/10" />

                {/* Screen */}
                <div className="rounded-[22px] bg-black/40 p-2.5 shadow-[inset_0_3px_8px_rgb(0_0_0/0.6)]">
                    <div
                        className="relative overflow-hidden rounded-[16px] bg-screen"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgb(255 255 255 / 0.14) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.14) 1px, transparent 1px)",
                            backgroundSize: "20px 20px",
                        }}
                    >
                        <div className="flex justify-between px-3 pt-2 font-pixel text-[19px] leading-none text-white/90">
                            <span>lr {lr}</span>
                            <span>
                                ep {String(epoch).padStart(2, "0")}&nbsp;&nbsp;loss {current.toFixed(3)}
                            </span>
                        </div>
                        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden>
                            <path
                                d={path}
                                fill="none"
                                stroke="white"
                                strokeWidth={3}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                style={{ filter: "drop-shadow(0 0 4px rgb(255 255 255 / 0.7))" }}
                            />
                        </svg>
                        <p className="absolute bottom-2 left-3 font-pixel text-[19px] leading-none text-volt" aria-live="polite">
                            {epoch >= EPOCHS ? verdict(lr) : "training"}
                            {epoch < EPOCHS && <span className="animate-cursor">_</span>}
                        </p>
                    </div>
                </div>

                {/* Controls */}
                <div className="mt-6 flex items-center justify-between">
                    {/* D-pad */}
                    <div className="relative h-[92px] w-[92px]" style={{ filter: "drop-shadow(0 5px 0 #7f9415)" }}>
                        <div className="absolute left-1/2 top-0 h-full w-[32px] -translate-x-1/2 rounded-[8px] bg-volt" />
                        <div className="absolute top-1/2 left-0 h-[32px] w-full -translate-y-1/2 rounded-[8px] bg-volt" />
                        <button
                            aria-label="Increase learning rate"
                            onClick={() => setLrIdx((i) => Math.min(LRS.length - 1, i + 1))}
                            className={`absolute left-1/2 top-0 h-[32px] w-[32px] -translate-x-1/2 ${btn}`}
                        />
                        <button
                            aria-label="Decrease learning rate"
                            onClick={() => setLrIdx((i) => Math.max(0, i - 1))}
                            className={`absolute left-1/2 bottom-0 h-[32px] w-[32px] -translate-x-1/2 ${btn}`}
                        />
                        <button
                            aria-label="Previous random seed"
                            onClick={() => setSeed((s) => Math.max(1, s - 1))}
                            className={`absolute left-0 top-1/2 h-[32px] w-[32px] -translate-y-1/2 ${btn}`}
                        />
                        <button
                            aria-label="Next random seed"
                            onClick={() => setSeed((s) => s + 1)}
                            className={`absolute right-0 top-1/2 h-[32px] w-[32px] -translate-y-1/2 ${btn}`}
                        />
                    </div>

                    {/* A / B */}
                    <div className="flex items-end gap-4 rounded-full bg-black/35 px-3 py-2.5 shadow-[inset_0_3px_6px_rgb(0_0_0/0.5)]">
                        <div className="flex flex-col items-center gap-1">
                            <button
                                aria-label="Toggle light and dark mode"
                                onClick={toggleTheme}
                                className={`h-12 w-12 rounded-full bg-[#f3f1ff] shadow-[inset_0_-5px_0_rgb(0_0_0/0.18)] ${btn}`}
                            />
                            <span className="font-pixel text-white/50 text-base leading-none">theme</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <button
                                aria-label="Retrain"
                                onClick={run}
                                className={`h-12 w-12 rounded-full bg-[#6d52ff] shadow-[inset_0_-5px_0_rgb(0_0_0/0.28)] ${btn}`}
                            />
                            <span className="font-pixel text-white/50 text-base leading-none">train</span>
                        </div>
                    </div>
                </div>

                {/* side buttons */}
                <span className="absolute -left-1.5 top-24 h-14 w-2 rounded-l-md bg-graphite brightness-75" />
                <span className="absolute -left-1.5 top-44 h-14 w-2 rounded-l-md bg-graphite brightness-75" />
            </div>

            {/* cable */}
            <svg
                viewBox="0 0 200 160"
                className="pointer-events-none absolute -bottom-28 left-[38%] w-40 text-violet/60"
                aria-hidden
            >
                <rect x="34" y="0" width="22" height="26" rx="4" fill="#e7e4ff" />
                <path
                    d="M45 24 C 45 90, 150 40, 140 110 S 60 160, 20 150"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={9}
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}
