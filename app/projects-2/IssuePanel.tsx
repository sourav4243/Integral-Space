"use client";

import { useAnimate } from "framer-motion";
import Link from "next/link";
import { useLayoutEffect, type Ref } from "react";
import { ExternalLink, Github } from "lucide-react";
import type { Project } from "../projects/projects-data";
import { ActionLines, Burst } from "./art";
import styles from "./comic.module.css";
import { bangers, kalam, luckiest, tileColor } from "./theme";

export type Entry = {
    id: number;
    /** Where the tile was when Spidey webbed it; the page flies in from there. */
    from: DOMRect | null;
    /** Increments on every open, so each one replays its entrance. */
    n: number;
};

type Props = {
    project: Project;
    index: number;
    entry: Entry;
    reducedMotion: boolean;
    anchorRef: Ref<HTMLDivElement>;
};

const SPRING = { type: "spring", damping: 16, stiffness: 120 } as const;

/** Lets long names like CHIP8_Emulator wrap after the underscore instead of mid-word. */
function breakableTitle(title: string) {
    const parts = title.split("_");
    return parts.map((part, i) => (
        <span key={i}>{part}{i < parts.length - 1 && <>_<wbr /></>}</span>
    ));
}

/** The selected project, laid out as a comic book page. */
export function IssuePanel({ project, index, entry, reducedMotion, anchorRef }: Props) {
    const [scope, animate] = useAnimate<HTMLElement>();
    const color = tileColor(index);
    const isExternalDemo = project.links.demo.startsWith("http");

    // Entrance: pulled in from the tile by the web.
    useLayoutEffect(() => {
        const el = scope.current;
        if (!el) return;
        if (reducedMotion || !entry.from) {
            animate(el, { opacity: [0, 1] }, { duration: 0.15 });
            return;
        }
        const to = el.getBoundingClientRect();
        const from = entry.from;
        animate(el, {
            x: [from.left + from.width / 2 - (to.left + to.width / 2), 0],
            y: [from.top - to.top, 0],
            scale: [Math.min(1, from.width / to.width), 1],
            rotate: [-5, 0],
            opacity: [0.4, 1],
        }, SPRING);
    }, [entry, reducedMotion, animate, scope]);

    return (
        <article
            ref={scope}
            className="relative mx-auto w-full max-w-2xl bg-black border-4 border-black p-2 shadow-[12px_12px_0_#000] origin-top"
            aria-labelledby={`issue-${project.id}-title`}
        >
            {/* Tape at the top: the web attaches here */}
            <div ref={anchorRef} className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-8 bg-white/70 border-2 border-black/20 rotate-2 z-20" />

            <div className="grid gap-2">
                {/* Title panel */}
                <section className="relative overflow-hidden border-2 border-black px-4 pt-9 pb-6 sm:px-6" style={{ backgroundColor: color }}>
                    <div className={`absolute inset-0 ${styles.dotsLight}`} />
                    <ActionLines className="absolute -inset-10 w-[calc(100%+5rem)] h-[calc(100%+5rem)] opacity-15" color="#000" />
                    <h2
                        id={`issue-${project.id}-title`}
                        className={`${luckiest.className} ${styles.letteringBig} relative text-white uppercase leading-[0.95] wrap-anywhere sm:wrap-normal ${project.title.length > 12 ? "text-[28px]" : "text-4xl"} sm:text-5xl lg:text-[44px] xl:text-6xl`}
                        style={{ transform: "skewX(-8deg) rotate(-2deg)" }}
                    >
                        {breakableTitle(project.title)}
                    </h2>
                </section>

                {/* Story panel */}
                <section className="relative bg-[#fdf6e3] border-2 border-black p-4 sm:p-5">
                    <p className={`${kalam.className} text-black text-lg leading-snug font-bold`}>
                        {project.desc}
                    </p>
                </section>

                {/* Powers panel */}
                <section className="relative bg-[#0f1b3d] border-2 border-black p-4 overflow-hidden">
                    <div className={`absolute inset-0 ${styles.dotsLight} opacity-40`} />
                    <h3 className={`${bangers.className} ${styles.lettering} relative text-2xl tracking-widest mb-3`}>POWERS:</h3>
                    <ul className="relative flex flex-wrap gap-3">
                        {project.tech.map((t, i) => {
                            const chip = tileColor(index + i + 1);
                            return (
                                <li
                                    key={t}
                                    className={`${bangers.className} px-3 py-1 text-lg tracking-wider border-[3px] border-black shadow-[3px_3px_0_#000] ${chip === "#f5b700" ? "text-black" : "text-white"}`}
                                    style={{ backgroundColor: chip, transform: `rotate(${((i % 3) - 1) * 1.5}deg)` }}
                                >
                                    {t}
                                </li>
                            );
                        })}
                    </ul>
                </section>

                {/* Action panel */}
                {(project.links.github || project.links.demo) && (
                    <section className="relative bg-[#fdf6e3] border-2 border-black p-4 flex flex-wrap items-center gap-4">
                        {project.links.github && (
                            <Link href={project.links.github} target="_blank" rel="noreferrer"
                                className={`${bangers.className} relative inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black border-4 border-black text-xl tracking-wider shadow-[4px_4px_0_#000] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000] active:translate-y-0.5 active:shadow-none transition-all`}>
                                <Github size={20} strokeWidth={3} /> READ THE SOURCE!
                            </Link>
                        )}
                        {project.links.demo && (
                            <Link href={project.links.demo} target={isExternalDemo ? "_blank" : undefined} rel={isExternalDemo ? "noreferrer" : undefined}
                                className={`${bangers.className} group relative inline-flex items-center gap-2 px-5 py-2.5 bg-[#e63946] text-white border-4 border-black text-xl tracking-wider shadow-[4px_4px_0_#000] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000] active:translate-y-0.5 active:shadow-none transition-all`}>
                                <ExternalLink size={20} strokeWidth={3} /> SEE IT LIVE!
                                <Burst text="POW!" size={54} fill="#facc15"
                                    className="absolute! -top-7 -right-7 scale-0 group-hover:scale-100 transition-transform"
                                    textClassName={`${bangers.className} text-black text-sm`} />
                            </Link>
                        )}
                    </section>
                )}
            </div>
        </article>
    );
}
