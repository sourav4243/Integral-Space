"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { useSpideyAudio } from "../../hooks/spidey-audio";
import { projects } from "../projects/projects-data";
import { ActionLines, Burst, Searchlights, Skyline } from "./art";
import { CaseFileTile } from "./CaseFileTile";
import { IssuePanel, type Entry } from "./IssuePanel";
import styles from "./comic.module.css";
import { useComicSfx } from "./sfx";
import {
    ARMS, ARM_MAX_DEG, ARM_MIN_DEG, BODY_CLIP, GARGOYLE_CLIP, SPIDEY_ASPECT, SPIDEY_PIVOT,
    aimArms, clamp, clamp01, easeInCubic, easeOutCubic, lerp, rigPose, type Point,
} from "./spidey";
import { bangers, kalam, luckiest } from "./theme";

// Web timing: shoot out to the tile, hold while the page is pulled in, then let go.
const SHOOT_MS = 170;
const HEAVE_MS = 520;   // hardest part of the pull, right after the web connects
const RELEASE_MS = 950;
const RETRACT_MS = 180;
const MAX_MS = 2600;

// His body lean is a damped spring: he leans into the shot, heaves back while pulling (more
// for a longer web), then wobbles back upright. Positive = clockwise = leaning back.
const LEAN_STIFFNESS = 140;
const LEAN_DAMPING = 13;
const LEAN_FORWARD_DEG = 3;
const LEAN_BACK_MIN_DEG = 4;
const LEAN_BACK_EXTRA_DEG = 7;
const LEAN_MAX_DEG = 14;
const SHIFT_PER_DEG = 0.7; // px his body slides back per degree of lean

// His forearms swing around the elbows on a stiffer spring, so they snap onto the web's line.
const ARM_STIFFNESS = 520;
const ARM_DAMPING = 34;

// Below this width the issue opens full screen over the roster.
const OVERLAY_QUERY = "(max-width: 1023px)";

const SPIDEY_SIZES = "(min-width: 1280px) 238px, (min-width: 1024px) 170px, (min-width: 768px) 125px, 85px";

type Spring = { value: number; velocity: number };

function stepSpring(s: Spring, target: number, stiffness: number, damping: number, dt: number) {
    s.velocity += (stiffness * (target - s.value) - damping * s.velocity) * dt;
    s.value += s.velocity * dt;
}

const settled = (s: Spring) => Math.abs(s.value) < 0.08 && Math.abs(s.velocity) < 1;

export default function ProjectsComic() {
    const reducedMotion = useReducedMotion() ?? false;
    const [entry, setEntry] = useState<Entry | null>(null);
    const [shooting, setShooting] = useState(false);
    const [burst, setBurst] = useState<(Point & { n: number }) | null>(null);
    const [hasPicked, setHasPicked] = useState(false);
    const [landedN, setLandedN] = useState(-1);

    const spideyRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const armRefs = useRef<(HTMLDivElement | null)[]>([]);
    const webRef = useRef<SVGSVGElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const rafRef = useRef(0);
    const openIdRef = useRef<number | null>(null);
    const openCountRef = useRef(0);
    const { playThwip } = useSpideyAudio();
    const { playStretch, playSlap, playSnap, cityOn, toggleCity } = useComicSfx();

    const activeIndex = entry ? projects.findIndex(p => p.id === entry.id) : -1;
    const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;

    const open = (id: number, from: DOMRect | null) => {
        openIdRef.current = id;
        openCountRef.current += 1;
        setEntry({ id, from, n: openCountRef.current });
    };

    const close = () => {
        openIdRef.current = null;
        setEntry(null);
    };

    // Shoot a web at a tile and pull its issue in. Everything is recomputed every frame from
    // what's on screen (his box, the tile, then the page's tape), so the web stays attached at
    // any screen size, zoom level or scroll position. His forearms swing so that elbow, palm
    // and web stay on one straight line, as when you haul on a rope.
    const webIn = (tile: HTMLElement, id: number) => {
        if (openIdRef.current === id) return;
        openIdRef.current = id;
        setHasPicked(true);
        playThwip();
        cancelAnimationFrame(rafRef.current);

        const svg = webRef.current;
        const spidey = spideyRef.current;
        const body = bodyRef.current;
        const armEls = armRefs.current;
        if (!svg || !spidey || !body || reducedMotion) {
            open(id, tile.getBoundingClientRect());
            return;
        }

        const strands = Array.from(svg.querySelectorAll<SVGLineElement>("line"));
        setShooting(true);
        svg.style.opacity = "1";

        let opened = false;
        let released = false;
        let start = -1;  // set from the first frame's timestamp
        let last = -1;
        const lean: Spring = { value: 0, velocity: 0 };
        const arms: Spring[] = ARMS.map(() => ({ value: 0, velocity: 0 }));

        const tick = (now: number) => {
            if (start < 0) start = last = now;
            const t = now - start;
            const dt = Math.min(0.033, (now - last) / 1000);
            last = now;

            const box = spidey.getBoundingClientRect();
            const tr = tile.getBoundingClientRect();
            const tilePoint = { x: tr.left + tr.width * 0.72, y: tr.top + tr.height / 2 };

            if (!opened && t >= SHOOT_MS) {
                opened = true;
                setBurst({ ...tilePoint, n: now });
                open(id, tr);
            }

            const tape = opened ? anchorRef.current?.getBoundingClientRect() : undefined;
            const target = tape && tape.width > 0 ? { x: tape.left + tape.width / 2, y: tape.top + tape.height / 2 } : tilePoint;
            const holding = t < RELEASE_MS;

            // --- Arms: aim along the web while holding it, then relax back to the drawn pose.
            const shift = lean.value * SHIFT_PER_DEG;
            const wanted = aimArms(box, lean.value, shift, target);
            const aim = wanted.map(d => clamp(d, ARM_MIN_DEG, ARM_MAX_DEG));
            arms.forEach((s, i) => stepSpring(s, holding ? aim[i] : 0, ARM_STIFFNESS, ARM_DAMPING, dt));

            // --- Body: lean away from the web; if the arms can't swing far enough on their
            // own, he throws more of his body into it.
            const pivot = { x: box.left + SPIDEY_PIVOT.x * box.width, y: box.top + SPIDEY_PIVOT.y * box.height };
            const away = target.x < pivot.x ? 1 : -1;
            const tension = clamp01(Math.hypot(target.x - pivot.x, target.y - pivot.y) / Math.hypot(window.innerWidth, window.innerHeight) / 0.7);
            const overreach = Math.max(...wanted.map((d, i) => d - aim[i]));
            const backDeg = clamp(LEAN_BACK_MIN_DEG + LEAN_BACK_EXTRA_DEG * tension + Math.max(0, overreach), 0, LEAN_MAX_DEG);
            let leanTarget = 0;
            if (t < SHOOT_MS) leanTarget = -LEAN_FORWARD_DEG * away;
            else if (t < HEAVE_MS) leanTarget = backDeg * away;
            else if (holding) leanTarget = backDeg * 0.6 * away;
            stepSpring(lean, leanTarget, LEAN_STIFFNESS, LEAN_DAMPING, dt);

            const newShift = lean.value * SHIFT_PER_DEG;
            body.style.transform = `translateX(${newShift}px) rotate(${lean.value}deg)`;
            armEls.forEach((el, i) => { if (el) el.style.transform = `rotate(${arms[i].value}deg)`; });

            // --- The web letting go (the slap plays when the page lands: see onLand)
            if (!released && t >= RELEASE_MS) {
                released = true;
                playSnap();
            }

            // --- Web: straight out of each palm
            const pose = rigPose(box, lean.value, newShift, arms.map(s => s.value));
            let reach = t < SHOOT_MS ? easeOutCubic(t / SHOOT_MS) : 1;
            if (!holding) reach = 1 - easeInCubic(clamp01((t - RELEASE_MS) / RETRACT_MS));
            strands.forEach((line, i) => {
                const palm = pose[Math.floor(i / 2)].palm;
                line.setAttribute("x1", String(palm.x));
                line.setAttribute("y1", String(palm.y));
                line.setAttribute("x2", String(lerp(palm.x, target.x, reach)));
                line.setAttribute("y2", String(lerp(palm.y, target.y, reach)));
            });
            if (t > RELEASE_MS + RETRACT_MS) svg.style.opacity = "0";

            const still = settled(lean) && arms.every(settled);
            if ((t < RELEASE_MS + RETRACT_MS || !still) && t < MAX_MS) {
                rafRef.current = requestAnimationFrame(tick);
            } else {
                svg.style.opacity = "0";
                body.style.transform = "";
                armEls.forEach(el => { if (el) el.style.transform = ""; });
                setShooting(false);
            }
        };
        rafRef.current = requestAnimationFrame(tick);

        // The web goes taut just after it connects.
        window.setTimeout(() => playStretch(0.5), SHOOT_MS + 40);
    };

    useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

    // Esc closes the open issue.
    useEffect(() => {
        if (!entry) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                openIdRef.current = null;
                setEntry(null);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [entry]);


    return (
        // The page itself never scrolls: only the roster of case files does.
        <div className="relative h-dvh w-full overflow-hidden flex flex-col text-white select-none">
            {/* ---------- City at night ---------- */}
            <div className={`fixed inset-0 z-0 ${styles.sky}`} aria-hidden="true">
                <div className={`absolute left-[7%] top-[9%] w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 ${styles.moon}`} />
                <Searchlights />
                <Skyline className="absolute bottom-0 left-0 w-full h-[48vh] min-h-[300px]" />
            </div>
            <div className={`fixed inset-0 z-10 pointer-events-none ${styles.halftone}`} aria-hidden="true" />
            <div className="fixed inset-0 z-10 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55))]" aria-hidden="true" />

            {/* ---------- Spidey on his gargoyle ---------- */}
            <div className="fixed right-0 top-2 lg:-top-4 xl:-top-6 z-70 lg:z-40 pointer-events-none">
                <div ref={spideyRef} className="relative h-[150px] md:h-[220px] lg:h-[300px] xl:h-[420px]" style={{ aspectRatio: SPIDEY_ASPECT }}>
                    {/* At rest */}
                    <Image
                        src="/projects-assets/best_so_far_sitting.png"
                        alt="Spider-Man crouching on a gargoyle"
                        fill
                        sizes={SPIDEY_SIZES}
                        preload
                        className={`object-contain object-right-top drop-shadow-[0_18px_18px_rgba(0,0,0,0.8)] ${shooting ? "opacity-0" : "opacity-100"}`}
                    />
                    {/* Shooting: a cut-out puppet. The gargoyle stays put, his body leans from the
                        feet, and his forearms swing from the elbows to follow the web. */}
                    <div className={`absolute inset-0 drop-shadow-[0_18px_18px_rgba(0,0,0,0.8)] ${shooting ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
                        <Image src="/projects-assets/rig/spidey-body.webp" alt="" fill sizes={SPIDEY_SIZES} loading="eager"
                            className="object-contain" style={{ clipPath: GARGOYLE_CLIP }} />
                        <div ref={bodyRef} className="absolute inset-0 will-change-transform"
                            style={{ transformOrigin: `${SPIDEY_PIVOT.x * 100}% ${SPIDEY_PIVOT.y * 100}%` }}>
                            <Image src="/projects-assets/rig/spidey-body.webp" alt="" fill sizes={SPIDEY_SIZES} loading="eager"
                                className="object-contain" style={{ clipPath: BODY_CLIP }} />
                            {/* Right arm first, so the nearer left arm draws over it */}
                            {[1, 0].map(i => (
                                <div key={ARMS[i].key} ref={el => { armRefs.current[i] = el; }} className="absolute inset-0 will-change-transform"
                                    style={{ transformOrigin: `${ARMS[i].elbow.x * 100}% ${ARMS[i].elbow.y * 100}%` }}>
                                    <Image src={ARMS[i].src} alt="" fill sizes={SPIDEY_SIZES} loading="eager" className="object-contain" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Speech bubble (desktop): invites the first pick, then fades out once and stays gone,
                so it never flickers during a pull or covers the page. */}
            <div className="hidden lg:block fixed top-20 xl:top-24 right-[175px] xl:right-[245px] z-40 pointer-events-none" aria-live="polite">
                <AnimatePresence mode="wait">
                    {!hasPicked && (
                        <motion.div
                            key="pick"
                            initial={reducedMotion ? false : { scale: 0.6, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: "spring", damping: 14, stiffness: 260 }}
                            className={`${bangers.className} relative max-w-[220px] bg-white text-black border-[3px] border-black rounded-[50%/45%] px-6 py-4 text-lg leading-tight tracking-wide text-center shadow-[4px_4px_0_#000]`}
                        >
                            Pick a case file. I&apos;ll web it in!
                            <span className="absolute -right-3 top-1/2 w-0 h-0 border-y-[10px] border-y-transparent border-l-18 border-l-black" />
                            <span className="absolute -right-[7px] top-1/2 mt-[3px] w-0 h-0 border-y-[7px] border-y-transparent border-l-12 border-l-white" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ---------- Masthead ---------- */}
            <header className="relative z-30 shrink-0 px-4 sm:px-6 lg:px-10 pt-6 pr-[100px] md:pr-[140px] lg:pr-10">
                <div className="flex flex-wrap items-center gap-3">
                    <Link href="/" className={`${bangers.className} inline-flex items-center gap-2 px-3 py-1.5 bg-[#facc15] text-black border-[3px] border-black text-lg tracking-wider shadow-[3px_3px_0_#000] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#000] active:translate-y-0.5 active:shadow-none transition-all`}>
                        <ArrowLeft size={18} strokeWidth={3} /> BACK TO BASE
                    </Link>
                    <button
                        type="button"
                        onClick={toggleCity}
                        aria-pressed={cityOn}
                        aria-label="City sounds"
                        className={`${bangers.className} inline-flex items-center gap-2 px-3 py-1.5 border-[3px] border-black text-lg tracking-wider shadow-[3px_3px_0_#000] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#000] active:translate-y-0.5 active:shadow-none transition-all ${cityOn ? "bg-[#e63946] text-white" : "bg-white text-black"}`}
                    >
                        {cityOn ? <Volume2 size={18} strokeWidth={3} /> : <VolumeX size={18} strokeWidth={3} />}
                        <span className="hidden sm:inline" aria-hidden="true">CITY SOUNDS</span>
                        <span className="sm:hidden" aria-hidden="true">CITY</span>
                    </button>
                </div>

                {/* Phones: under the buttons. Desktop: centred across the top. */}
                <h1
                    className={`${luckiest.className} ${styles.letteringBig} mt-4 uppercase text-white leading-[0.95] text-[32px] sm:text-5xl
                        lg:absolute lg:top-5 lg:left-1/2 lg:-translate-x-1/2 lg:mt-0 lg:whitespace-nowrap lg:text-5xl xl:text-6xl`}
                    style={{ transform: "skewX(-6deg)" }}
                >
                    <span className="text-[#facc15]">The</span> Project <br className="lg:hidden" />Files
                </h1>
            </header>

            {/* ---------- Roster: the only thing that scrolls ---------- */}
            <main className="relative z-30 flex-1 min-h-0 flex flex-col px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8">
                <p className={`${bangers.className} shrink-0 mb-2 self-start bg-black/70 border-2 border-white/20 px-3 py-1 text-sm tracking-[0.2em] text-[#facc15]`}>
                    TAP OR SWIPE A FILE → SPIDEY WEBS IT IN
                </p>
                <section
                    aria-label="Case files"
                    className={`${styles.rosterScroll} flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-ml-10 lg:pl-10 lg:mr-0 lg:pr-16 lg:w-[396px] xl:w-[460px]`}
                >
                    <ul className="flex flex-col gap-4 pt-3 pb-24 pr-3">
                        {projects.map((project, index) => (
                            <li key={project.id}>
                                <CaseFileTile
                                    project={project}
                                    index={index}
                                    isActive={entry?.id === project.id}
                                    showHint={!hasPicked && index === 0}
                                    reducedMotion={reducedMotion}
                                    onActivate={(tile) => webIn(tile, project.id)}
                                />
                            </li>
                        ))}
                    </ul>
                </section>
            </main>

            {/* ---------- The open issue ----------
                Phones/tablets: full screen over the roster.
                Desktop: pinned beside the roster; scrolling the roster never moves it. */}
            <div className={`${entry ? "fixed" : "hidden"} inset-0 z-60 bg-[#070b24]/95
                lg:block lg:fixed lg:inset-auto lg:z-30 lg:bg-transparent lg:top-[104px] lg:bottom-0 lg:left-[392px] lg:right-[170px] xl:left-[480px] xl:right-[260px]`}>
                {entry && landedN === entry.n && !reducedMotion && (
                    // Bursts out from behind the page the moment it lands, not when it leaves the tile.
                    <motion.div
                        key={entry.n}
                        className="absolute inset-0 overflow-hidden pointer-events-none"
                        initial={{ opacity: 0.9, scale: 0.6 }}
                        animate={{ opacity: 0, scale: 1.25 }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                        aria-hidden="true"
                    >
                        <ActionLines className="w-full h-full" color="rgba(255,255,255,0.5)" />
                    </motion.div>
                )}

                <div
                    className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pt-[172px] md:pt-[242px] pb-16 lg:px-6 lg:pt-6 lg:pb-10"
                    // Phones/tablets: tapping anywhere around the open page closes it.
                    onClick={(e) => {
                        if (entry && window.matchMedia(OVERLAY_QUERY).matches && !(e.target as Element).closest("article")) close();
                    }}
                >
                    {entry && activeProject && (
                        <button
                            type="button"
                            onClick={close}
                            className={`${bangers.className} lg:hidden absolute top-6 left-4 inline-flex items-center gap-2 px-3 py-1.5 bg-[#facc15] text-black border-[3px] border-black text-lg tracking-wider shadow-[3px_3px_0_#000] active:translate-y-0.5 active:shadow-none`}
                        >
                            <ArrowLeft size={18} strokeWidth={3} /> BACK TO FILES
                        </button>
                    )}

                    <div className="min-h-full flex flex-col lg:justify-center">
                        {entry && activeProject ? (
                            <IssuePanel
                                key={entry.n}
                                project={activeProject}
                                index={activeIndex}
                                entry={entry}
                                reducedMotion={reducedMotion}
                                anchorRef={anchorRef}
                                onLand={() => {
                                    setLandedN(entry.n);
                                    playSlap();
                                }}
                            />
                        ) : (
                            <Cover />
                        )}
                    </div>
                </div>
            </div>

            {/* ---------- Web + THWIP! ---------- */}
            <svg ref={webRef} className="fixed inset-0 w-full h-full z-80 pointer-events-none opacity-0" aria-hidden="true">
                {ARMS.map(arm => (
                    <g key={arm.key}>
                        <line stroke="#fff" strokeWidth={4} strokeLinecap="round" style={{ filter: "drop-shadow(2px 2px 0 #000)" }} />
                        <line stroke="#0b1026" strokeWidth={1.2} strokeDasharray="4 7" />
                    </g>
                ))}
            </svg>

            {burst && !reducedMotion && (
                <motion.div
                    key={burst.n}
                    className="fixed z-80 pointer-events-none"
                    style={{ left: burst.x - 60, top: burst.y - 60 }}
                    initial={{ scale: 0, rotate: -25, opacity: 1 }}
                    animate={{ scale: [0, 1.25, 1, 1], rotate: [-25, 6, 0, 0], opacity: [1, 1, 1, 0] }}
                    transition={{ duration: 0.85, times: [0, 0.25, 0.5, 1] }}
                >
                    <Burst text="THWIP!" size={120} fill="#ffffff" textClassName={`${bangers.className} text-[#e63946] text-3xl tracking-wide`} />
                </motion.div>
            )}
        </div>
    );
}

/** Desktop placeholder before any case file is picked. */
function Cover() {
    return (
        <div className="hidden lg:flex relative mx-auto w-full max-w-2xl min-h-[360px] xl:aspect-4/3 flex-col items-center justify-center gap-4 border-4 border-black bg-[#fdf6e3] shadow-[12px_12px_0_#000] overflow-hidden text-center px-10">
            <div className={`absolute inset-0 ${styles.dots} opacity-60`} />
            <ActionLines className="absolute inset-0 w-full h-full" color="rgba(230,57,70,0.12)" />
            <Burst text={`${projects.length} CASES!`} size={200} fill="#facc15" className="relative shrink-0 scale-75 xl:scale-100 -my-6 xl:my-0" textClassName={`${bangers.className} text-black text-4xl tracking-wide`} />
            <p className={`${bangers.className} relative text-black text-3xl xl:text-4xl tracking-wide leading-none`}>
                WHICH CASE WILL SPIDEY CRACK FIRST?
            </p>
            <p className={`${kalam.className} relative text-black/70 text-xl font-bold`}>
                ← Pick a file from the roster.
            </p>
        </div>
    );
}
