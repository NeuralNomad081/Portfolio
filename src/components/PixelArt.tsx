/**
 * Chunky extruded pixel sprites, drawn as SVG.
 * Each sprite is a grid of chars; '.' is empty, every other char maps to a fill.
 */
const DISC = [
    "....XXXX....",
    "..XXXXXXXX..",
    ".XXXXXXXXXX.",
    ".XXXXXXXXXX.",
    "XXXXXXXXXXXX",
    "XXXXXXXXXXXX",
    "XXXXXXXXXXXX",
    "XXXXXXXXXXXX",
    ".XXXXXXXXXX.",
    ".XXXXXXXXXX.",
    "..XXXXXXXX..",
    "....XXXX....",
];

function stamp(base: string[], marks: [number, number][], ch = "O") {
    const g = base.map((r) => r.split(""));
    marks.forEach(([x, y]) => (g[y][x] = ch));
    return g.map((r) => r.join(""));
}

export const SPRITES = {
    smiley: stamp(DISC, [
        [4, 3], [4, 4], [7, 3], [7, 4],
        [3, 7], [4, 8], [5, 8], [6, 8], [7, 8], [8, 7],
    ]),
    brackets: stamp(DISC, [
        [4, 3], [3, 4], [2, 5], [2, 6], [3, 7], [4, 8],
        [7, 3], [8, 4], [9, 5], [9, 6], [8, 7], [7, 8],
    ]),
    cursor: [
        "O...........",
        "OO..........",
        "OXO.........",
        "OXXO........",
        "OXXXO.......",
        "OXXXXO......",
        "OXXXXXO.....",
        "OXXXXXXO....",
        "OXXXXXXXO...",
        "OXXXXOOOOO..",
        "OXXOXXO.....",
        "OXO.OXXO....",
        "OO...OXXO...",
        "......OO....",
    ],
} as const;

type Props = {
    sprite: readonly string[];
    face: string;
    mark: string;
    side: string;
    depth?: number;
    className?: string;
    title?: string;
};

export default function PixelArt({ sprite, face, mark, side, depth = 3, className, title }: Props) {
    const w = sprite[0].length;
    const h = sprite.length;
    const cells: { x: number; y: number; c: string }[] = [];
    sprite.forEach((row, y) =>
        row.split("").forEach((c, x) => {
            if (c !== ".") cells.push({ x, y, c });
        })
    );
    // Extrude toward bottom-right in quarter-pixel steps.
    const layers = Array.from({ length: depth * 4 }, (_, i) => (depth * 4 - i) / 4);

    return (
        <svg
            viewBox={`0 0 ${w + depth} ${h + depth}`}
            className={className}
            shapeRendering="crispEdges"
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
        >
            {title && <title>{title}</title>}
            {layers.map((o) => (
                <g key={o} transform={`translate(${o} ${o})`} fill={side}>
                    {cells.map(({ x, y }) => (
                        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} />
                    ))}
                </g>
            ))}
            {cells.map(({ x, y, c }) => (
                <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === "X" ? face : mark} />
            ))}
        </svg>
    );
}
