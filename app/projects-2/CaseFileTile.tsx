"use client";

import { motion, useAnimate, type PanInfo } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { Project } from "../projects/projects-data";
import { WebCorner } from "./art";
import styles from "./comic.module.css";
import { bangers, stampFor, tileColor } from "./theme";

const SWIPE_DISTANCE = 60;

type Props = {
    project: Project;
    index: number;
    isActive: boolean;
    showHint: boolean;
    reducedMotion: boolean;
    onActivate: (tile: HTMLElement) => void;
};

/**
 * One project in the roster: a slanted comic panel. Tap it, press Enter, or swipe it to the
 * right, and Spidey webs it in.
 */
export function CaseFileTile({ project, index, isActive, showHint, reducedMotion, onActivate }: Props) {
    const [scope, animate] = useAnimate<HTMLButtonElement>();
    const color = tileColor(index);
    const isYellow = color === "#f5b700";
    const stamp = stampFor(project.status);

    const activate = () => {
        if (!scope.current) return;
        onActivate(scope.current);
        if (!reducedMotion) {
            // The web yanks the tile toward Spidey, then it springs back into the roster.
            animate(scope.current, { x: [0, 34, 0], rotate: [0, 1.5, 0] }, { duration: 0.5, ease: "easeOut" });
        }
    };

    const handleDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > 500) activate();
    };

    return (
        <motion.button
            ref={scope}
            type="button"
            drag={reducedMotion ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.04, right: 0.55 }}
            dragSnapToOrigin
            onDragEnd={handleDragEnd}
            onTap={activate}
            // framer-motion already turns Enter into a tap; Space is the other key buttons answer to.
            onKeyDown={(e) => {
                if (e.key === " ") {
                    e.preventDefault();
                    activate();
                }
            }}
            aria-pressed={isActive}
            aria-label={`${project.title}: ${project.type.replace("_", " ").toLowerCase()}, ${stamp.label.toLowerCase()}`}
            className="group relative block w-full text-left touch-pan-y select-none outline-none focus-visible:ring-4 focus-visible:ring-yellow-300"
            style={{ skewX: -6 }}
        >
            <div
                className={`relative overflow-hidden border-4 border-black transition-[transform,box-shadow] duration-200 motion-safe:group-hover:translate-x-1.5 motion-safe:group-active:scale-[0.98] ${isActive ? "shadow-[10px_10px_0_#000]" : "shadow-[6px_6px_0_#000] group-hover:shadow-[8px_8px_0_#000]"}`}
                style={{ backgroundColor: color }}
            >
                <div className={`absolute inset-0 ${isYellow ? styles.dots : styles.dotsLight} opacity-70`} />
                <WebCorner className="absolute -top-1 -right-1 w-14 h-14 opacity-80" color={isYellow ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.75)"} />

                {/* Active: webbed to Spidey */}
                {isActive && <div className="absolute inset-0 border-4 border-white pointer-events-none" />}

                <div className="relative flex items-center gap-3 px-5 py-3.5" style={{ transform: "skewX(6deg)" }}>
                    <span className="min-w-0 flex-1">
                        <span className={`${bangers.className} ${styles.lettering} block text-2xl sm:text-[28px] leading-none tracking-wide uppercase truncate`}>
                            {project.title}
                        </span>
                        <span className={`${bangers.className} mt-1 flex items-center gap-2 text-sm tracking-widest ${isYellow ? "text-black/80" : "text-white/90"}`}>
                            {project.type.replace("_", " ")}
                            <span className="inline-block w-2 h-2 rounded-full border border-black" style={{ backgroundColor: stamp.color }} />
                            <span className="opacity-80">{stamp.label}</span>
                        </span>
                    </span>

                    {/* Swipe cue */}
                    <span className={`shrink-0 flex ${isYellow ? "text-black" : "text-white"} ${showHint ? styles.nudge : "opacity-40 group-hover:opacity-90"}`} aria-hidden="true">
                        <ChevronRight size={22} strokeWidth={3} className="-mr-3" />
                        <ChevronRight size={22} strokeWidth={3} />
                    </span>
                </div>
            </div>
        </motion.button>
    );
}
