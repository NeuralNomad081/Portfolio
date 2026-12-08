/**
 * Animated SVG illustrations, one per role. Drawn in the site's clay/pixel style and themed
 * through CSS variables, so they follow light/dark mode. Motion stops under reduced-motion.
 */

const INK = "var(--ink)";
const VIOLET = "var(--violet)";
const VOLT = "var(--volt)";
const SURFACE = "var(--surface)";
const GRAPHITE = "var(--graphite)";

const common = `
  .a * { transform-box: fill-box; }
  @media (prefers-reduced-motion: reduce) { .a * { animation: none !important; } }
`;

/** Nexgrow: a farmer's voice note and leaf photo go into WhatsApp, the agent answers, a sprout grows. */
function Nexgrow() {
    return (
        <svg viewBox="0 0 200 160" className="a h-full w-full" role="img" aria-label="Illustration: a WhatsApp chat where a farmer sends a voice note and a leaf photo, an AI agent replies, and a sprout grows">
            <style>{`${common}
        .nx-in { opacity: 0; animation: nx-pop 7s infinite; transform-origin: left center; }
        .nx-in.d2 { animation-delay: .9s } .nx-in.d3 { animation-delay: 1.8s; transform-origin: right center }
        @keyframes nx-pop { 0%{opacity:0;transform:scale(.6)} 6%,82%{opacity:1;transform:scale(1)} 92%,100%{opacity:0;transform:scale(1)} }
        .nx-wave { transform-origin: center; animation: nx-wave .6s ease-in-out infinite alternate; }
        .nx-wave:nth-child(2n){ animation-delay:.2s } .nx-wave:nth-child(3n){ animation-delay:.35s }
        @keyframes nx-wave { from{transform:scaleY(.35)} to{transform:scaleY(1)} }
        .nx-stem { transform-origin: bottom center; animation: nx-grow 7s infinite; }
        .nx-leaf { transform-origin: center; animation: nx-leaf 7s infinite; }
        @keyframes nx-grow { 0%,30%{transform:scaleY(0)} 45%,90%{transform:scaleY(1)} 100%{transform:scaleY(0)} }
        @keyframes nx-leaf { 0%,40%{transform:scale(0)} 52%,90%{transform:scale(1)} 100%{transform:scale(0)} }
        .nx-up { animation: nx-blink 1.4s steps(2) infinite; }
        @keyframes nx-blink { 50%{opacity:.25} }
      `}</style>
            {/* phone */}
            <rect x="62" y="6" width="82" height="148" rx="16" fill={GRAPHITE} />
            <rect x="68" y="18" width="70" height="124" rx="8" fill={SURFACE} />
            <rect x="92" y="10" width="22" height="4" rx="2" fill="#000" opacity=".5" />
            {/* voice note */}
            <g className="nx-in">
                <rect x="72" y="26" width="48" height="18" rx="7" fill={VIOLET} />
                <circle cx="80" cy="35" r="4" fill="#fff" />
                <path d="M79 33 l3 2 -3 2z" fill={VIOLET} />
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <rect key={i} className="nx-wave" x={88 + i * 4} y="30" width="2" height="10" rx="1" fill="#fff" />
                ))}
            </g>
            {/* leaf photo */}
            <g className="nx-in d2">
                <rect x="72" y="50" width="40" height="32" rx="7" fill={VIOLET} />
                <rect x="75" y="53" width="34" height="26" rx="4" fill="#bfe8a8" />
                <path d="M84 74 C 84 60, 98 56, 103 58 C 102 66, 96 74, 84 74 Z" fill="#3a9a4e" />
                <path d="M86 72 L 99 61" stroke="#e8ffd9" strokeWidth="1.2" />
                <circle cx="95" cy="66" r="2.2" fill="#c9862b" />
            </g>
            {/* agent reply */}
            <g className="nx-in d3">
                <rect x="84" y="90" width="50" height="34" rx="7" fill={VOLT} />
                <rect x="89" y="96" width="36" height="3" rx="1.5" fill="#1b1442" />
                <rect x="89" y="103" width="40" height="3" rx="1.5" fill="#1b1442" opacity=".7" />
                <rect x="89" y="110" width="24" height="3" rx="1.5" fill="#1b1442" opacity=".7" />
                <path d="M118 116 l3 3 6 -6" stroke="#1b1442" strokeWidth="2" fill="none" />
            </g>
            {/* sprout in a pot */}
            <rect className="nx-stem" x="27" y="96" width="4" height="34" rx="2" fill="#3a9a4e" />
            <g transform="rotate(-25 20 100)">
                <ellipse className="nx-leaf" cx="20" cy="100" rx="10" ry="5" fill="#59c26a" />
            </g>
            <g transform="rotate(25 39 106)">
                <ellipse className="nx-leaf" cx="39" cy="106" rx="10" ry="5" fill="#59c26a" />
            </g>
            <path d="M14 128 h30 l-4 24 h-22z" fill="#c9862b" />
            <rect x="12" y="124" width="34" height="7" rx="2" fill="#a86c1f" />
            {/* uptime badge */}
            <g className="nx-up">
                <rect x="150" y="20" width="42" height="18" rx="6" fill={INK} />
                <text x="171" y="33" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="14" fill={VOLT}>99.9%</text>
            </g>
            <circle cx="171" cy="48" r="3" fill="#3ccf6e" />
            <circle cx="171" cy="48" r="3" fill="#3ccf6e" opacity=".4">
                <animate attributeName="r" values="3;9;3" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values=".5;0;.5" dur="2s" repeatCount="indefinite" />
            </circle>
        </svg>
    );
}

/** Biltzen: a magnifier reads documents (RAG), data dots flow through a pipe, dashboard bars rise. */
function Biltzen() {
    const bars = [26, 40, 32, 52];
    return (
        <svg viewBox="0 0 200 160" className="a h-full w-full" role="img" aria-label="Illustration: a magnifying glass scans documents, data flows through a pipeline, and dashboard bars rise">
            <style>{`${common}
        .bz-mag { animation: bz-scan 3.2s ease-in-out infinite alternate; }
        @keyframes bz-scan { from{transform:translate(0,0)} to{transform:translate(10px,34px)} }
        .bz-dot { offset-path: path('M58 96 C 84 96, 92 60, 120 64'); animation: bz-flow 2.4s linear infinite; }
        .bz-dot.d2{animation-delay:.6s} .bz-dot.d3{animation-delay:1.2s} .bz-dot.d4{animation-delay:1.8s}
        @keyframes bz-flow { from{offset-distance:0%;opacity:0} 10%{opacity:1} 90%{opacity:1} to{offset-distance:100%;opacity:0} }
        .bz-bar { transform-origin: bottom; animation: bz-rise 4s cubic-bezier(.2,.8,.2,1) infinite; }
        .bz-bar:nth-of-type(2){animation-delay:.15s} .bz-bar:nth-of-type(3){animation-delay:.3s} .bz-bar:nth-of-type(4){animation-delay:.45s}
        @keyframes bz-rise { 0%{transform:scaleY(.15)} 35%,85%{transform:scaleY(1)} 100%{transform:scaleY(.15)} }
        .bz-spark { animation: bz-tw 1.6s ease-in-out infinite; transform-origin:center }
        @keyframes bz-tw { 50%{transform:scale(.4) rotate(45deg);opacity:.4} }
      `}</style>
            {/* documents */}
            <rect x="14" y="48" width="44" height="56" rx="6" fill={SURFACE} stroke={INK} strokeWidth="2" transform="rotate(-8 36 76)" />
            <rect x="20" y="42" width="44" height="56" rx="6" fill={SURFACE} stroke={INK} strokeWidth="2" />
            {[52, 60, 68, 76, 84].map((y, i) => (
                <rect key={y} x="27" y={y} width={i % 2 ? 22 : 30} height="3" rx="1.5" fill={INK} opacity=".55" />
            ))}
            {/* magnifier */}
            <g className="bz-mag">
                <circle cx="44" cy="52" r="11" fill={VOLT} fillOpacity=".35" stroke={INK} strokeWidth="3" />
                <line x1="52" y1="60" x2="62" y2="70" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            </g>
            {/* pipeline */}
            <path d="M58 96 C 84 96, 92 60, 120 64" fill="none" stroke={VIOLET} strokeOpacity=".3" strokeWidth="8" strokeLinecap="round" />
            {["", "d2", "d3", "d4"].map((d) => (
                <rect key={d} className={`bz-dot ${d}`} width="6" height="6" rx="1" x="-3" y="-3" fill={VIOLET} />
            ))}
            {/* dashboard */}
            <rect x="118" y="30" width="72" height="96" rx="10" fill={GRAPHITE} />
            <rect x="124" y="38" width="30" height="4" rx="2" fill="#fff" opacity=".6" />
            {bars.map((h, i) => (
                <rect key={i} className="bz-bar" x={128 + i * 15} y={116 - h} width="10" height={h} rx="2" fill={i === 3 ? VOLT : "#8f7cff"} />
            ))}
            <path d="M126 116 h58" stroke="#fff" strokeOpacity=".3" strokeWidth="1.5" />
            <path className="bz-spark" d="M176 16 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill={VOLT} />
            <text x="154" y="146" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="15" fill={INK}>+60% clean</text>
        </svg>
    );
}

/** Red Panda Games: task cubes ride a queue belt into a GPU, which renders a shaded 3D model. */
function RedPanda() {
    return (
        <svg viewBox="0 0 200 160" className="a h-full w-full" role="img" aria-label="Illustration: task cubes ride a queue into a GPU that renders a 3D model">
            <style>{`${common}
        .rp-box { animation: rp-belt 3s linear infinite; }
        .rp-box.d2{animation-delay:-1s} .rp-box.d3{animation-delay:-2s}
        @keyframes rp-belt { from{transform:translateX(0);opacity:0} 10%{opacity:1} 80%{opacity:1} to{transform:translateX(66px);opacity:0} }
        .rp-fan { transform-origin:center; animation: rp-spin .8s linear infinite; }
        @keyframes rp-spin { to{transform:rotate(360deg)} }
        .rp-solid { animation: rp-solid 4s ease-in-out infinite; }
        @keyframes rp-solid { 0%,20%{opacity:0} 50%,85%{opacity:1} 100%{opacity:0} }
        .rp-float { animation: rp-float 3s ease-in-out infinite; }
        @keyframes rp-float { 50%{transform:translateY(-5px)} }
        .rp-heat { animation: rp-heat 1.2s ease-in-out infinite; }
        .rp-heat.d2{animation-delay:.4s} .rp-heat.d3{animation-delay:.8s}
        @keyframes rp-heat { from{transform:translateY(4px);opacity:0} 50%{opacity:.8} to{transform:translateY(-8px);opacity:0} }
      `}</style>
            {/* belt */}
            <rect x="6" y="128" width="110" height="10" rx="5" fill={GRAPHITE} />
            {[14, 34, 54, 74, 94].map((x) => (
                <circle key={x} cx={x} cy="133" r="2.5" fill="#fff" opacity=".35" />
            ))}
            {["", "d2", "d3"].map((d) => (
                <g key={d} className={`rp-box ${d}`}>
                    <rect x="12" y="112" width="16" height="16" rx="3" fill={VIOLET} />
                    <rect x="12" y="112" width="16" height="5" rx="2" fill="#fff" opacity=".35" />
                </g>
            ))}
            {/* GPU */}
            <rect x="96" y="90" width="56" height="48" rx="8" fill={GRAPHITE} />
            {[100, 110, 120, 130, 140].map((x) => (
                <rect key={x} x={x} y="138" width="5" height="6" fill="#c9a227" />
            ))}
            <circle cx="112" cy="114" r="12" fill="#000" opacity=".4" />
            <g className="rp-fan">
                {[0, 72, 144, 216, 288].map((r) => (
                    <path key={r} d="M112 114 q6 -10 0 -11 q-4 4 0 11z" fill="#8f7cff" transform={`rotate(${r} 112 114)`} />
                ))}
            </g>
            <rect x="130" y="100" width="16" height="6" rx="2" fill={VOLT} />
            <rect x="130" y="110" width="12" height="3" rx="1.5" fill="#fff" opacity=".4" />
            {["", "d2", "d3"].map((d, i) => (
                <path key={d} className={`rp-heat ${d}`} d={`M${106 + i * 12} 84 q3 -4 0 -8 q-3 -4 0 -8`} stroke="#ff8a5c" strokeWidth="2" fill="none" />
            ))}
            {/* rendered 3D model */}
            <g className="rp-float">
                <g fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 2">
                    <path d="M160 26 l24 12 v26 l-24 12 l-24 -12 v-26z" />
                    <path d="M136 38 l24 12 l24 -12 M160 50 v26" />
                </g>
                <g className="rp-solid">
                    <path d="M160 26 l24 12 l-24 12 l-24 -12z" fill={VOLT} />
                    <path d="M136 38 l24 12 v26 l-24 -12z" fill="#8f7cff" />
                    <path d="M184 38 l-24 12 v26 l24 -12z" fill={VIOLET} />
                </g>
            </g>
            <text x="44" y="100" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="15" fill={INK}>10k/week</text>
        </svg>
    );
}

/** Streamly: three agents pass a message between them while a cursor automates a desktop window. */
function Streamly() {
    return (
        <svg viewBox="0 0 200 160" className="a h-full w-full" role="img" aria-label="Illustration: three AI agents pass a message between them while a cursor clicks through a desktop app on its own">
            <style>{`${common}
        .st-msg { animation: st-hop 4.5s ease-in-out infinite; }
        @keyframes st-hop { 0%,10%{transform:translate(0,0)} 30%,43%{transform:translate(62px,-10px)} 63%,76%{transform:translate(124px,0)} 100%{transform:translate(0,0)} }
        .st-eye { animation: st-blink 4s infinite; transform-origin:center }
        @keyframes st-blink { 0%,92%,100%{transform:scaleY(1)} 95%{transform:scaleY(.1)} }
        .st-cur { animation: st-cur 4s ease-in-out infinite; }
        @keyframes st-cur { 0%{transform:translate(0,0)} 30%,45%{transform:translate(52px,18px)} 70%,85%{transform:translate(16px,34px)} 100%{transform:translate(0,0)} }
        .st-btn { animation: st-press 4s infinite; }
        @keyframes st-press { 0%,32%{fill:var(--violet)} 36%{fill:var(--volt)} 44%,100%{fill:var(--violet)} }
        .st-chk { opacity:0; animation: st-chk 4s infinite; }
        @keyframes st-chk { 0%,70%{opacity:0} 74%,92%{opacity:1} 100%{opacity:0} }
      `}</style>
            {/* agents */}
            {[24, 86, 148].map((x, i) => (
                <g key={x}>
                    <line x1={x + 14} y1="8" x2={x + 14} y2="16" stroke={INK} strokeWidth="2" />
                    <circle cx={x + 14} cy="7" r="3" fill={i === 1 ? VOLT : VIOLET} />
                    <rect x={x} y="16" width="28" height="24" rx="8" fill={GRAPHITE} />
                    <rect className="st-eye" x={x + 7} y="24" width="4" height="6" rx="1" fill={VOLT} />
                    <rect className="st-eye" x={x + 17} y="24" width="4" height="6" rx="1" fill={VOLT} />
                </g>
            ))}
            <g className="st-msg">
                <rect x="24" y="44" width="28" height="14" rx="6" fill={VIOLET} />
                <circle cx="32" cy="51" r="1.6" fill="#fff" />
                <circle cx="38" cy="51" r="1.6" fill="#fff" />
                <circle cx="44" cy="51" r="1.6" fill="#fff" />
            </g>
            {/* desktop window */}
            <rect x="36" y="72" width="128" height="78" rx="9" fill={SURFACE} stroke={INK} strokeWidth="2" />
            <path d="M36 86 h128" stroke={INK} strokeWidth="2" />
            {[46, 54, 62].map((x) => (
                <circle key={x} cx={x} cy="79" r="2.5" fill={INK} opacity=".4" />
            ))}
            <rect x="46" y="94" width="50" height="4" rx="2" fill={INK} opacity=".3" />
            <rect x="46" y="102" width="70" height="4" rx="2" fill={INK} opacity=".3" />
            <rect className="st-btn" x="106" y="112" width="44" height="14" rx="5" fill={VIOLET} />
            <rect x="46" y="122" width="12" height="12" rx="3" fill="none" stroke={INK} strokeWidth="2" />
            <path className="st-chk" d="M48 128 l3 3 6 -6" stroke={INK} strokeWidth="2.4" fill="none" />
            {/* cursor */}
            <g className="st-cur">
                <path d="M74 96 l0 20 l5 -5 l4 9 l4 -2 l-4 -8 l7 0z" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
            </g>
        </svg>
    );
}

/** BP logistics: a tanker route from the US to the EU; an anomaly flares, a magnifier traces it, the route turns green. */
function BPLogistics() {
    return (
        <svg viewBox="0 0 200 160" className="a h-full w-full" role="img" aria-label="Illustration: a shipping route between the US and Europe where an anomaly is found and resolved">
            <style>{`${common}
        .bp-ship { offset-path: path('M34 92 C 70 60, 130 60, 166 86'); animation: bp-sail 6s linear infinite; }
        @keyframes bp-sail { from{offset-distance:0%} to{offset-distance:100%} }
        .bp-alert { transform-origin:center; animation: bp-alert 6s infinite; }
        @keyframes bp-alert { 0%,30%{opacity:0;transform:scale(.4)} 36%,52%{opacity:1;transform:scale(1)} 60%,100%{opacity:0;transform:scale(1.6)} }
        .bp-mag { animation: bp-mag 6s ease-in-out infinite; }
        @keyframes bp-mag { 0%,34%{transform:translate(40px,40px);opacity:0} 44%,58%{transform:translate(0,0);opacity:1} 66%,100%{transform:translate(-30px,40px);opacity:0} }
        .bp-ok { animation: bp-ok 6s infinite; }
        @keyframes bp-ok { 0%,58%{stroke:var(--violet);stroke-opacity:.35} 64%,96%{stroke:#3ccf6e;stroke-opacity:1} 100%{stroke:var(--violet);stroke-opacity:.35} }
        .bp-wave { animation: bp-wave 3s ease-in-out infinite alternate; }
        @keyframes bp-wave { to{transform:translateX(-8px)} }
      `}</style>
            {/* ocean */}
            <g className="bp-wave" stroke={VIOLET} strokeOpacity=".3" strokeWidth="2" fill="none" strokeLinecap="round">
                <path d="M60 118 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0" />
                <path d="M70 132 q8 -5 16 0 t16 0 t16 0 t16 0" />
            </g>
            {/* continents */}
            <path d="M8 70 q10 -16 30 -12 q12 4 10 18 q-2 16 -14 22 q-16 6 -24 -6 q-6 -10 -2 -22z" fill={GRAPHITE} />
            <path d="M156 64 q14 -10 30 -4 q10 6 6 20 q-4 14 -18 18 q-14 2 -20 -10 q-4 -14 2 -24z" fill={GRAPHITE} />
            <text x="28" y="84" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="13" fill={VOLT}>US</text>
            <text x="174" y="82" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="13" fill={VOLT}>EU</text>
            {/* route */}
            <path className="bp-ok" d="M34 92 C 70 60, 130 60, 166 86" fill="none" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
            {/* tanker */}
            <g className="bp-ship">
                <rect x="-9" y="-5" width="18" height="7" rx="3" fill={INK} />
                <rect x="-3" y="-10" width="7" height="5" rx="1" fill={VOLT} />
            </g>
            {/* anomaly */}
            <g className="bp-alert">
                <circle cx="100" cy="64" r="11" fill="#ff5c7a" fillOpacity=".25" />
                <path d="M100 56 l8 14 h-16z" fill="#ff5c7a" />
                <rect x="99" y="60" width="2" height="5" fill="#fff" />
                <rect x="99" y="66.5" width="2" height="2" fill="#fff" />
            </g>
            <g className="bp-mag">
                <circle cx="104" cy="60" r="12" fill={VOLT} fillOpacity=".25" stroke={INK} strokeWidth="3" />
                <line x1="113" y1="69" x2="122" y2="78" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            </g>
            {/* RCA badge */}
            <rect x="72" y="14" width="56" height="20" rx="7" fill={INK} />
            <text x="100" y="28.5" textAnchor="middle" fontFamily="var(--font-vt323)" fontSize="15" fill={VOLT}>RCA −95%</text>
        </svg>
    );
}

export const experienceArt: Record<string, () => React.JSX.Element> = {
    bp: BPLogistics,
    nexgrow: Nexgrow,
    rag: Biltzen,
    redpanda: RedPanda,
    streamly: Streamly,
};
