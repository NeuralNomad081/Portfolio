"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A 3×3×3 cube of "cubies" that scrambles itself with layer turns and then solves itself
 * by replaying the inverse moves. Each cubie keeps an accumulated rotation matrix R; its
 * transform is `R · translate(home)`, so a layer turn just multiplies R by a 90° rotation.
 */

export type CubeTile = { name: string; icon?: string; stat?: string };

type Vec = [number, number, number];
type Mat = number[][]; // 3x3, row-major, CSS coordinates (x right, y down, z toward viewer)
type Axis = "x" | "y" | "z";
type Move = { axis: Axis; layer: -1 | 0 | 1; dir: 1 | -1 };

const AXES: Axis[] = ["x", "y", "z"];
const AXIS_INDEX = { x: 0, y: 1, z: 2 } as const;

const I3: Mat = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
];

/** Quarter-turn matrices matching CSS rotateX/Y/Z (integers, no float drift). */
function rot(axis: Axis, dir: 1 | -1): Mat {
    const s = dir; // sin(±90°); cos = 0
    if (axis === "x") return [[1, 0, 0], [0, 0, -s], [0, s, 0]];
    if (axis === "y") return [[0, 0, s], [0, 1, 0], [-s, 0, 0]];
    return [[0, -s, 0], [s, 0, 0], [0, 0, 1]];
}

const mul = (a: Mat, b: Mat): Mat =>
    a.map((row) => [0, 1, 2].map((c) => row[0] * b[0][c] + row[1] * b[1][c] + row[2] * b[2][c]));

const apply = (m: Mat, v: Vec): Vec => [0, 1, 2].map((r) => m[r][0] * v[0] + m[r][1] * v[1] + m[r][2] * v[2]) as Vec;

const css = (m: Mat) =>
    `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;

const HOMES: Vec[] = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) HOMES.push([x, y, z]);

/** The six outward directions, the CSS that faces a plane that way, and how a cubie maps to a tile. */
const DIRS = [
    { key: "pz", outer: (p: Vec) => p[2] === 1, t: "", idx: (p: Vec) => (p[1] + 1) * 3 + (p[0] + 1) },
    { key: "px", outer: (p: Vec) => p[0] === 1, t: "rotateY(90deg)", idx: (p: Vec) => (p[1] + 1) * 3 + (1 - p[2]) },
    { key: "nz", outer: (p: Vec) => p[2] === -1, t: "rotateY(180deg)", idx: (p: Vec) => (p[1] + 1) * 3 + (1 - p[0]) },
    { key: "nx", outer: (p: Vec) => p[0] === -1, t: "rotateY(-90deg)", idx: (p: Vec) => (p[1] + 1) * 3 + (p[2] + 1) },
    { key: "ny", outer: (p: Vec) => p[1] === -1, t: "rotateX(90deg)", idx: (p: Vec) => (p[2] + 1) * 3 + (p[0] + 1) },
    { key: "py", outer: (p: Vec) => p[1] === 1, t: "rotateX(-90deg)", idx: (p: Vec) => (1 - p[2]) * 3 + (p[0] + 1) },
];

function randomMove(prev?: Move): Move {
    for (;;) {
        const m: Move = {
            axis: AXES[Math.floor(Math.random() * 3)],
            layer: ([-1, 0, 1] as const)[Math.floor(Math.random() * 3)],
            dir: Math.random() < 0.5 ? 1 : -1,
        };
        if (!prev || prev.axis !== m.axis || prev.layer !== m.layer) return m;
    }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

type Anim = { move: Move; angle: number; ms: number } | null;

export default function RubikCube({ faces, interactKey }: { faces: CubeTile[][]; interactKey: number }) {
    const [mats, setMats] = useState<Mat[]>(() => HOMES.map(() => I3));
    const [anim, setAnim] = useState<Anim>(null);
    const history = useRef<Move[]>([]);
    const holdUntil = useRef(0);
    const visible = useRef(false);
    const root = useRef<HTMLDivElement>(null);

    // Any interaction (tab click, drag) solves the cube quickly and pauses the loop for a while.
    useEffect(() => {
        if (interactKey > 0) holdUntil.current = Date.now() + 9000;
    }, [interactKey]);

    useEffect(() => {
        const el = root.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let cancelled = false;

        const turn = async (move: Move, ms: number) => {
            setAnim({ move, angle: 0, ms });
            await frame();
            await frame();
            setAnim({ move, angle: move.dir * 90, ms });
            await sleep(ms + 40);
            const R = rot(move.axis, move.dir);
            const ai = AXIS_INDEX[move.axis];
            setMats((prev) =>
                prev.map((m, i) => (Math.round(apply(m, HOMES[i])[ai]) === move.layer ? mul(R, m) : m))
            );
            setAnim(null);
            await frame();
        };

        (async () => {
            await sleep(1500);
            while (!cancelled) {
                const holding = Date.now() < holdUntil.current;
                if (holding && history.current.length) {
                    // Snap back to solved so the chosen side reads cleanly.
                    const m = history.current.pop()!;
                    await turn({ ...m, dir: (m.dir * -1) as 1 | -1 }, 140);
                    continue;
                }
                if (holding || !visible.current || document.hidden) {
                    await sleep(400);
                    continue;
                }
                if (history.current.length === 0) {
                    // Scramble a few moves, unless someone interacts.
                    for (let i = 0; i < 6 && !cancelled && Date.now() >= holdUntil.current; i++) {
                        const m = randomMove(history.current.at(-1));
                        await turn(m, 380);
                        history.current.push(m);
                        await sleep(90);
                    }
                    await sleep(1100);
                } else {
                    // Solve: undo the scramble, last move first.
                    const m = history.current.pop()!;
                    await turn({ ...m, dir: (m.dir * -1) as 1 | -1 }, 330);
                    await sleep(70);
                    if (history.current.length === 0) await sleep(3200); // admire the solved cube
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div ref={root} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {HOMES.map((home, i) => {
                const m = mats[i];
                const moving = anim && Math.round(apply(m, home)[AXIS_INDEX[anim.move.axis]]) === anim.move.layer;
                const angle = moving ? anim!.angle : 0;
                const axisFn = anim ? `rotate${anim.move.axis.toUpperCase()}` : "rotateX";
                return (
                    <div
                        key={i}
                        className="absolute left-1/2 top-1/2"
                        style={{
                            width: "var(--c)",
                            height: "var(--c)",
                            margin: "calc(var(--c) / -2) 0 0 calc(var(--c) / -2)",
                            transformStyle: "preserve-3d",
                            transform: `${axisFn}(${angle}deg) ${css(m)} translate3d(calc(var(--c) * ${home[0]}), calc(var(--c) * ${home[1]}), calc(var(--c) * ${home[2]}))`,
                            transition: moving && angle !== 0 ? `transform ${anim!.ms}ms cubic-bezier(.45,.05,.3,1)` : "none",
                        }}
                    >
                        {DIRS.map((d, fi) => {
                            const outer = d.outer(home);
                            const tile = outer ? faces[fi]?.[d.idx(home)] : undefined;
                            return (
                                <div
                                    key={d.key}
                                    className="absolute inset-0 bg-[#1b1442] p-[5%]"
                                    style={{ transform: `${d.t} translateZ(calc(var(--c) / 2))`, backfaceVisibility: "hidden" }}
                                >
                                    {outer && <Tile tile={tile} lime={Boolean(tile?.stat && !tile.icon && d.idx(home) % 4 === 0)} />}
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
}

function Tile({ tile, lime }: { tile?: CubeTile; lime: boolean }) {
    return (
        <div
            className="grid h-full w-full place-items-center rounded-[14%] shadow-[inset_0_-6px_0_rgb(27_20_66/0.14),inset_0_2px_0_white]"
            style={{ background: lime ? "#d6f23a" : "#f6f5ff" }}
        >
            {tile?.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={tile.icon} alt="" draggable={false} className="h-[46%] w-[46%] object-contain" loading="lazy" />
            ) : tile?.stat ? (
                <span className="font-pixel text-[clamp(1.1rem,3vw,1.9rem)] leading-none text-[#1b1442]">{tile.stat}</span>
            ) : null}
        </div>
    );
}
