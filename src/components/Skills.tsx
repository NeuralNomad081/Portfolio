"use client";
import { useRef, useState } from "react";
import { skills } from "@/lib/data";
import RubikCube from "./RubikCube";

type Tile = { name: string; icon?: string; stat?: string };

type Face = {
    key: string;
    label: string;
    rot: { x: number; y: number };
    tiles: Tile[];
};

const si = (slug: string) => `https://cdn.simpleicons.org/${slug}`;

const faces: Face[] = [
    {
        key: "AI & LLM",
        label: "AI & LLM",
        rot: { x: -18, y: 0 },
        tiles: [
            { name: "Anthropic", icon: si("anthropic") },
            { name: "Gemini", icon: si("googlegemini") },
            { name: "LangChain", icon: si("langchain") },
            { name: "LangGraph", icon: si("langgraph") },
            { name: "MCP", icon: si("modelcontextprotocol") },
            { name: "AWS Bedrock", icon: "/aws-logo.png" },
            { name: "RAG", stat: "RAG" },
            { name: "Agents", stat: "AGT" },
            { name: "n8n", icon: si("n8n") },
        ],
    },
    {
        key: "Languages",
        label: "Languages & frontend",
        rot: { x: -18, y: -90 },
        tiles: [
            { name: "Python", icon: si("python") },
            { name: "TypeScript", icon: si("typescript") },
            { name: "JavaScript", icon: si("javascript") },
            { name: "C++", icon: si("cplusplus") },
            { name: "SQL", icon: si("postgresql") },
            { name: "Bash", icon: si("gnubash") },
            { name: "React", icon: si("react") },
            { name: "Next.js", icon: si("nextdotjs") },
            { name: "Tailwind CSS", icon: si("tailwindcss") },
        ],
    },
    {
        key: "Backend",
        label: "Backend",
        rot: { x: -18, y: -180 },
        tiles: [
            { name: "FastAPI", icon: si("fastapi") },
            { name: "Redis", icon: si("redis") },
            { name: "Celery", icon: si("celery") },
            { name: "REST", stat: "REST" },
            { name: "WebSockets", icon: si("socketdotio") },
            { name: "SSE", stat: "SSE" },
            { name: "Async I/O", stat: "async" },
            { name: "Microservices", stat: "µsvc" },
            { name: "Python", icon: si("python") },
        ],
    },
    {
        key: "Cloud & DevOps",
        label: "Cloud & DevOps",
        rot: { x: -18, y: 90 },
        tiles: [
            { name: "AWS", icon: "/aws-logo.png" },
            { name: "Azure", icon: "/azure-logo.png" },
            { name: "Google Cloud", icon: si("googlecloud") },
            { name: "Docker", icon: si("docker") },
            { name: "Kubernetes", icon: si("kubernetes") },
            { name: "Vercel", icon: si("vercel") },
            { name: "GitHub Actions", icon: si("githubactions") },
            { name: "CI/CD", stat: "CI/CD" },
            { name: "GPU", stat: "GPU" },
        ],
    },
    {
        key: "impact",
        label: "Impact",
        rot: { x: -90, y: 0 },
        tiles: [
            { name: "Anomaly investigation time", stat: "−95%" },
            { name: "Research automated", stat: "80%" },
            { name: "Organic views in 90 days", stat: "100k" },
            { name: "NLU accuracy", stat: "+40%" },
            { name: "Python", icon: si("python") },
            { name: "Data reliability", stat: "+60%" },
            { name: "RAG answer precision", stat: "+25%" },
            { name: "Uptime on WhatsApp agents", stat: "99.9%" },
            { name: "Manual overhead cut", stat: "−60%" },
        ],
    },
    {
        key: "Data & Vector",
        label: "Data & vector",
        rot: { x: 90, y: 0 },
        tiles: [
            { name: "PostgreSQL", icon: si("postgresql") },
            { name: "pgvector", stat: "pgv" },
            { name: "MongoDB", icon: si("mongodb") },
            { name: "FAISS", stat: "FAISS" },
            { name: "pandas", icon: si("pandas") },
            { name: "Pinecone", stat: "PC" },
            { name: "PowerBI", stat: "BI" },
            { name: "SQLite", icon: si("sqlite") },
            { name: "Redis", icon: si("redis") },
        ],
    },
];

const tabs = faces;

export default function Skills() {
    const [rot, setRot] = useState(faces[0].rot);
    const [active, setActive] = useState(faces[0].key);
    const [dragging, setDragging] = useState(false);
    const [interactKey, setInteractKey] = useState(0);
    const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

    const onDown = (e: React.PointerEvent) => {
        (e.target as Element).setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
        setDragging(true);
        setInteractKey((k) => k + 1);
    };
    const onMove = (e: React.PointerEvent) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        const dy = e.clientY - drag.current.y;
        setRot({
            x: Math.max(-90, Math.min(90, drag.current.rx - dy * 0.5)),
            y: drag.current.ry + dx * 0.5,
        });
    };
    const onUp = () => {
        drag.current = null;
        setDragging(false);
    };

    const select = (f: Face) => {
        setActive(f.key);
        setInteractKey((k) => k + 1);
        // Rotate the shortest way to the target yaw.
        const turns = Math.round((rot.y - f.rot.y) / 360);
        setRot({ x: f.rot.x, y: f.rot.y + turns * 360 });
    };

    const activeFace = faces.find((f) => f.key === active)!;

    return (
        <section id="skills" className="scroll-mt-24 px-5 py-28 md:px-10">
            <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1fr_1.1fr]">
                <div>
                    <h2 className="font-display text-5xl md:text-6xl font-extrabold tracking-[-0.04em] text-ink">
                        The skill cube
                    </h2>
                    <p className="mt-4 max-w-[46ch] text-lg text-muted">
                        Everything I work with, on six sides. It solves itself; drag it to spin it, or pick a side.
                    </p>

                    <div role="tablist" aria-label="Skill groups" className="mt-8 flex flex-wrap gap-2">
                        {tabs.map((f) => (
                            <button
                                key={f.key}
                                role="tab"
                                aria-selected={active === f.key}
                                onClick={() => select(f)}
                                className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors ${
                                    active === f.key
                                        ? "bg-ink text-bg border-ink"
                                        : "bg-surface text-muted border-line hover:text-ink"
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-ink" aria-live="polite">
                        {activeFace.key === "impact"
                            ? activeFace.tiles
                                  .filter((t) => t.stat)
                                  .map((t) => (
                                      <li key={t.name} className="text-lg">
                                          <span className="font-pixel text-2xl text-violet">{t.stat}</span>{" "}
                                          <span className="text-muted">{t.name.toLowerCase()}</span>
                                      </li>
                                  ))
                            : (skills[activeFace.key as keyof typeof skills] ?? [])
                                  .concat(activeFace.key === "Languages" ? skills.Frontend : [])
                                  .map((name) => (
                                      <li key={name} className="text-lg">
                                          {name}
                                      </li>
                                  ))}
                    </ul>
                </div>

                <div className="flex justify-center py-10">
                    <div
                        className="relative [--size:15rem] [--c:5rem] sm:[--size:19rem] sm:[--c:6.333rem] touch-none cursor-grab active:cursor-grabbing"
                        style={{ width: "var(--size)", height: "var(--size)", perspective: "1100px" }}
                        onPointerDown={onDown}
                        onPointerMove={onMove}
                        onPointerUp={onUp}
                        onPointerCancel={onUp}
                        aria-hidden
                    >
                        <div
                            className="absolute inset-0"
                            style={{
                                transformStyle: "preserve-3d",
                                transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
                                transition: dragging ? "none" : "transform 0.8s cubic-bezier(.2,.8,.2,1.1)",
                            }}
                        >
                            <RubikCube faces={faces.map((f) => f.tiles)} interactKey={interactKey} />
                        </div>
                        {/* ground shadow */}
                        <div className="pointer-events-none absolute -bottom-16 left-1/2 h-8 w-[80%] -translate-x-1/2 rounded-[50%] bg-[rgb(var(--shadow-rgb)/0.25)] blur-xl" />
                    </div>
                </div>
            </div>
        </section>
    );
}
