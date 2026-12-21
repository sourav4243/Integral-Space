// Hand-built comic / New York art for /projects-2: everything is SVG or CSS, no image files.
import styles from "./comic.module.css";

/* ---------- Skyline ---------- */

// Small seeded random generator, so the skyline is identical on the server and in the
// browser (no hydration mismatch) and looks the same on every visit.
function seeded(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const W = 1440;
const H = 600;

type Layer = {
    buildings: string;      // one path for every building outline in the layer
    windows: string;        // one path for all steady lit windows
    twinkles: { x: number; y: number; w: number; h: number; delay: number }[];
    details: string;        // antennas, water-tower legs, etc. (stroked)
};

function buildLayer(opts: {
    seed: number; minW: number; maxW: number; minH: number; maxH: number;
    gap: number; litChance: number; windowW: number; windowH: number;
    waterTowers?: boolean; antennas?: boolean;
}): Layer {
    const rand = seeded(opts.seed);
    let buildings = "";
    let windows = "";
    let details = "";
    const twinkles: Layer["twinkles"] = [];
    let x = -30;

    while (x < W + 30) {
        const w = Math.round(opts.minW + rand() * (opts.maxW - opts.minW));
        const h = Math.round(opts.minH + rand() * (opts.maxH - opts.minH));
        const top = H - h;
        const roof = rand();

        if (roof < 0.25 && w > 50) {
            // Setback tower: a narrower block stacked on top.
            const inset = Math.round(w * 0.2);
            const extra = Math.round(20 + rand() * 40);
            buildings += `M${x} ${H}V${top}H${x + inset}V${top - extra}H${x + w - inset}V${top}H${x + w}V${H}Z`;
        } else {
            buildings += `M${x} ${H}V${top}H${x + w}V${H}Z`;
        }

        if (opts.antennas && roof > 0.82) {
            const ax = x + Math.round(w * (0.3 + rand() * 0.4));
            details += `M${ax} ${top}V${top - 18 - Math.round(rand() * 22)}`;
        }

        if (opts.waterTowers && roof > 0.45 && roof < 0.8 && w > 34) {
            // Classic NYC rooftop water tower: legs, barrel, cone roof.
            const tx = x + Math.round(w * 0.25 + rand() * w * 0.3);
            const tw = 16;
            const legs = 10;
            details += `M${tx + 2} ${top}V${top - legs}M${tx + tw - 2} ${top}V${top - legs}M${tx + 2} ${top}L${tx + tw - 2} ${top - legs}`;
            buildings += `M${tx} ${top - legs}V${top - legs - 16}H${tx + tw}V${top - legs}Z`;
            buildings += `M${tx - 2} ${top - legs - 16}L${tx + tw / 2} ${top - legs - 27}L${tx + tw + 2} ${top - legs - 16}Z`;
        }

        // Windows on a grid; only lit ones are drawn.
        const colStep = opts.windowW + 5;
        const rowStep = opts.windowH + 7;
        for (let wy = top + 10; wy < H - 14; wy += rowStep) {
            for (let wx = x + 6; wx < x + w - opts.windowW - 4; wx += colStep) {
                const r = rand();
                if (r < opts.litChance * 0.12) {
                    twinkles.push({ x: wx, y: wy, w: opts.windowW, h: opts.windowH, delay: Math.round(rand() * 80) / 10 });
                } else if (r < opts.litChance) {
                    windows += `M${wx} ${wy}h${opts.windowW}v${opts.windowH}h-${opts.windowW}Z`;
                }
            }
        }

        x += w + opts.gap;
    }
    return { buildings, windows, twinkles, details };
}

const FAR = buildLayer({ seed: 11, minW: 40, maxW: 90, minH: 210, maxH: 360, gap: 2, litChance: 0, windowW: 3, windowH: 5 });
const MID = buildLayer({ seed: 42, minW: 44, maxW: 110, minH: 150, maxH: 300, gap: 4, litChance: 0.16, windowW: 4, windowH: 6, antennas: true });
const NEAR = buildLayer({ seed: 7, minW: 60, maxW: 150, minH: 60, maxH: 170, gap: 0, litChance: 0.22, windowW: 6, windowH: 8, waterTowers: true });

/** Art-deco spire tower (a generic landmark silhouette). */
function SpireTower({ x, fill }: { x: number; fill: string }) {
    const base = H;
    return (
        <path
            fill={fill}
            d={`M${x} ${base}V250H${x + 10}V200H${x + 20}V150H${x + 30}V110H${x + 36}V60H${x + 40}V8H${x + 42}V60H${x + 46}V110H${x + 52}V150H${x + 62}V200H${x + 72}V250H${x + 82}V${base}Z`}
        />
    );
}

/** Tower with a stacked-arch crown (a generic landmark silhouette). */
function CrownTower({ x, fill, glow }: { x: number; fill: string; glow: string }) {
    const w = 70;
    return (
        <g>
            <path fill={fill} d={`M${x} ${H}V200H${x + w}V${H}Z`} />
            {[0, 1, 2, 3].map(i => {
                const inset = i * 8;
                const r = (w - inset * 2) / 2;
                const y = 200 - i * 22;
                return <path key={i} fill={fill} d={`M${x + inset} ${y}A${r} ${r} 0 0 1 ${x + w - inset} ${y}V${y + 4}H${x + inset}Z`} />;
            })}
            <path fill={glow} opacity={0.7} d={`M${x + 26} 120l9-24l9 24z M${x + 16} 150l6-16l6 16z M${x + 48} 150l6-16l6 16z`} />
            <path stroke={fill} strokeWidth={3} d={`M${x + w / 2} 96V40`} />
        </g>
    );
}

export function Skyline({ className = "" }: { className?: string }) {
    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMidYMax slice"
            className={className}
            aria-hidden="true"
        >
            {/* Far layer: hazy silhouettes */}
            <path d={FAR.buildings} fill="#232c63" opacity={0.85} />
            <SpireTower x={1010} fill="#1b2352" />

            {/* Mid layer */}
            <CrownTower x={230} fill="#141a40" glow="#ffd166" />
            <path d={MID.buildings} fill="#141a40" />
            <path d={MID.details} stroke="#141a40" strokeWidth={2} />
            <path d={MID.windows} fill="#ffd166" opacity={0.75} />
            {MID.twinkles.map((t, i) => (
                <rect key={i} x={t.x} y={t.y} width={t.w} height={t.h} fill="#ffe8a3"
                    className={styles.twinkle} style={{ animationDelay: `${t.delay}s` }} />
            ))}

            {/* Near layer: rooftops with water towers */}
            <path d={NEAR.buildings} fill="#080b1f" />
            <path d={NEAR.details} stroke="#080b1f" strokeWidth={2.5} />
            <path d={NEAR.windows} fill="#ffb84d" opacity={0.85} />
            {NEAR.twinkles.map((t, i) => (
                <rect key={i} x={t.x} y={t.y} width={t.w} height={t.h} fill="#ffd27a"
                    className={styles.twinkle} style={{ animationDelay: `${t.delay}s` }} />
            ))}
        </svg>
    );
}

export function Searchlights() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            <div className={styles.beam} style={{ left: "18%" }} />
            <div className={`${styles.beam} ${styles.beamB}`} style={{ left: "62%" }} />
        </div>
    );
}

/* ---------- Comic pieces ---------- */

/** Spiky comic explosion with a sound effect inside ("THWIP!", "POW!"). */
export function Burst({ text, fill = "#facc15", size = 140, className = "", textClassName = "" }: {
    text: string; fill?: string; size?: number; className?: string; textClassName?: string;
}) {
    const points = 14;
    const pts = Array.from({ length: points * 2 }, (_, i) => {
        const r = i % 2 === 0 ? 50 : 34 + (i % 4 === 1 ? 4 : 0);
        const a = (Math.PI * i) / points - Math.PI / 2;
        return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    return (
        <div className={`relative ${className}`} style={{ width: size, height: size }} aria-hidden="true">
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible">
                <polygon points={pts} fill="#000" transform="translate(3 3)" />
                <polygon points={pts} fill={fill} stroke="#000" strokeWidth={2.5} strokeLinejoin="round" />
            </svg>
            <span className={`absolute inset-0 flex items-center justify-center -rotate-6 ${textClassName}`}>{text}</span>
        </div>
    );
}

/** Radiating "action lines" drawn behind something that just appeared. */
export function ActionLines({ className = "", color = "#fff" }: { className?: string; color?: string }) {
    const n = 44;
    return (
        <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: n }, (_, i) => {
                const a = (i / n) * Math.PI * 2 + (i % 3) * 0.02;
                const spread = 0.012 + (i % 5) * 0.004;
                const inner = 38 + (i % 4) * 6;
                const outer = 160;
                const p = (ang: number, r: number) => `${(Math.cos(ang) * r).toFixed(1)},${(Math.sin(ang) * r).toFixed(1)}`;
                return <polygon key={i} points={`${p(a, inner)} ${p(a - spread, outer)} ${p(a + spread, outer)}`} fill={color} />;
            })}
        </svg>
    );
}

/** Quarter spider web for a corner. Rotate it to fit other corners. */
export function WebCorner({ className = "", color = "rgba(255,255,255,0.7)" }: { className?: string; color?: string }) {
    const spokes = [0, 18, 36, 54, 72, 90];
    const rings = [14, 26, 40, 56];
    const pt = (deg: number, r: number) => {
        const a = (deg * Math.PI) / 180;
        // Rounded so server and browser produce identical markup (no hydration mismatch).
        return [Math.round(Math.cos(a) * r * 100) / 100, Math.round(Math.sin(a) * r * 100) / 100];
    };
    return (
        <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
            <g stroke={color} strokeWidth={1} fill="none">
                {spokes.map(d => {
                    const [x, y] = pt(d, 60);
                    return <line key={d} x1={0} y1={0} x2={x} y2={y} />;
                })}
                {rings.map(r => (
                    <path key={r} d={spokes.map((d, i) => {
                        const [x, y] = pt(d, r);
                        if (i === 0) return `M${x} ${y}`;
                        const [px, py] = pt(d - 9, r * 0.86);
                        return `Q${px} ${py} ${x} ${y}`;
                    }).join(" ")} />
                ))}
            </g>
        </svg>
    );
}
