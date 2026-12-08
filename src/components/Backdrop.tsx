/**
 * Site-wide backdrop: a "loss landscape at dusk".
 * Soft heat-map fields (high loss → minimum), topographic contour rings around the
 * minimum, and a few pixel "gradient descent" dots sliding into it. Pure CSS motion,
 * fixed behind everything, frozen under prefers-reduced-motion.
 */

const W = 1600;
const H = 1000;

// The loss minimum sits right of centre, near the hero's handheld.
const MIN = { x: 1080, y: 470 };

function ring(cx: number, cy: number, r: number, k: number) {
    const pts: string[] = [];
    const n = 72;
    for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2;
        const wobble =
            1 +
            0.09 * Math.sin(3 * t + k * 0.7) +
            0.05 * Math.sin(5 * t - k * 0.4) +
            0.03 * Math.cos(2 * t + k);
        const x = cx + Math.cos(t) * r * 1.35 * wobble;
        const y = cy + Math.sin(t) * r * wobble;
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${pts.join("L")}Z`;
}

const RINGS = Array.from({ length: 16 }, (_, i) => ring(MIN.x, MIN.y, 34 + i * i * 4.2 + i * 22, i));
// A shallower second basin up-left, so the map reads as terrain rather than a target.
const RINGS_2 = Array.from({ length: 7 }, (_, i) => ring(330, 210, 26 + i * 30, i + 3));

// Descent paths: each starts out on a slope and curls into the minimum.
function descent(sx: number, sy: number, turn: number) {
    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const ease = 1 - Math.pow(1 - p, 2.2);
        const a = turn * p;
        const dx = (sx - MIN.x) * (1 - ease);
        const dy = (sy - MIN.y) * (1 - ease);
        const x = MIN.x + dx * Math.cos(a) - dy * Math.sin(a);
        const y = MIN.y + dx * Math.sin(a) + dy * Math.cos(a);
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${pts.join("L")}`;
}

const DOTS = [
    { path: descent(200, 900, 0.9), dur: 26, delay: 0 },
    { path: descent(1550, 80, -0.7), dur: 31, delay: -9 },
    { path: descent(620, 40, 0.6), dur: 23, delay: -15 },
    { path: descent(1580, 960, 0.8), dur: 29, delay: -4 },
    { path: descent(40, 380, -0.5), dur: 34, delay: -21 },
];

export default function Backdrop() {
    return (
        <div aria-hidden className="backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden">
            <div className="backdrop-field backdrop-field--a" />
            <div className="backdrop-field backdrop-field--b" />
            <div className="backdrop-field backdrop-field--c" />
            <div className="backdrop-field backdrop-field--d" />

            <svg
                className="backdrop-contours absolute inset-0 h-full w-full"
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="xMidYMid slice"
            >
                <g className="backdrop-lines" fill="none" stroke="var(--contour)" strokeWidth="1.1" vectorEffect="non-scaling-stroke">
                    {RINGS.map((d, i) => (
                        <path key={i} d={d} strokeOpacity={i % 4 === 3 ? 1 : 0.55} />
                    ))}
                    {RINGS_2.map((d, i) => (
                        <path key={`b${i}`} d={d} strokeOpacity={0.45} />
                    ))}
                </g>
                {DOTS.map((dot, i) => (
                    <rect
                        key={i}
                        className="backdrop-dot"
                        width="7"
                        height="7"
                        x="-3.5"
                        y="-3.5"
                        style={{
                            offsetPath: `path("${dot.path}")`,
                            animationDuration: `${dot.dur}s`,
                            animationDelay: `${dot.delay}s`,
                        }}
                    />
                ))}
            </svg>

            <div className="backdrop-grain" />
        </div>
    );
}
