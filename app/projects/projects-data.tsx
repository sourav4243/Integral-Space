import type { ReactNode } from "react";
import { Cpu, Database, FileVideo, Layers, Music, Network, Smartphone, Terminal, Wallet } from "lucide-react";

export type Project = {
    id: number;
    title: string;
    desc: string;
    tech: string[];
    status: string;
    type: string;
    links: { github: string; demo: string };
    icon: ReactNode;
};

// Shared by /projects (comic design) and the hidden /projects-2 (original design), so both
// always list the same projects.
export const projects: Project[] = [
    {
        id: 0,
        title: "sift-video",
        desc: "Semantic video search system that indexes audio and visual content to enable timestamp-accurate retrieval inside videos using natural language queries.",
        tech: ["C++", "Rust", "FFmpeg", "whisper.cpp", "CLIP", "VectorDB", "Docker"],
        status: "RUNNING",
        type: "SYSTEMS",
        links: { github: "https://github.com/sourav4243/sift-video", demo: "" },
        icon: <FileVideo size={36} />
    },
    {
        id: 1,
        title: "CHIP8_Emulator",
        desc: "A low-level CHIP-8 virtual machine implemented from scratch in C++. Includes full CPU emulation, opcode decoding, memory/register management, timers, input handling, and SDL-based rendering.",
        tech: ["C++", "SDL3", "Bitwise Operations", "Emulation"],
        status: "COMPLETED",
        type: "SYSTEMS",
        links: { github: "https://github.com/sourav4243/chip8-emulator", demo: "" },
        icon: <Cpu size={36} />
    },
    {
        id: 2,
        title: "Ray_Tracer",
        desc: "A physically-based rendering engine built from scratch in C++. Features BVH acceleration, global illumination, and material systems.",
        tech: ["C++", "Linear Algebra"],
        status: "RUNNING",
        type: "ENGINEERING",
        links: { github: "https://github.com/sourav4243/rayTracer", demo: "" },
        icon: <Cpu size={36} />
    },
    {
        id: 3,
        title: "TheFlowMind",
        desc: "Collaborative mind-mapping tool with a digital canvas. Real-time syncing and infinite whiteboard capabilities.",
        tech: ["Next.js", "Liveblocks", "Convex", "Tailwind"],
        status: "COMPLETED",
        type: "WEB_APP",
        links: { github: "https://github.com/sourav4243/TheFlowMind", demo: "https://the-flow-mind.vercel.app/" },
        icon: <Layers size={36} />
    },
    {
        id: 4,
        title: "Integral_Space",
        desc: "The retro portfolio you are looking at right now. Designed as a web-based operating system.",
        tech: ["Next.js", "Framer Motion", "TypeScript"],
        status: "LIVE",
        type: "FRONTEND",
        links: { github: "https://github.com/sourav4243", demo: "/" },
        icon: <Terminal size={36} />
    },
    {
        id: 5,
        title: "MyKeyboard",
        desc: "A custom Android keyboard built with Kotlin. Focuses on privacy, speed, and custom layout configurations.",
        tech: ["Kotlin", "Android SDK", "XML"],
        status: "ARCHIVED",
        type: "MOBILE",
        links: { github: "https://github.com/sourav4243/myKeyboard", demo: "" },
        icon: <Smartphone size={36} />
    },
    {
        id: 6,
        title: "Federated_Learning",
        desc: "A simulation framework demonstrating privacy-preserving AI training. Models are trained locally on independent nodes and aggregated globally without data sharing.",
        tech: ["Python", "Scikit-Learn", "XGBoost", "Next.js"],
        status: "COMPLETED",
        type: "AI_RESEARCH",
        links: { github: "https://github.com/sourav4243/federated-learning-simulation", demo: "" },
        icon: <Network size={36} />
    },
    {
        id: 7,
        title: "CineMaa",
        desc: "A content-based movie recommendation system. Uses vectorization and cosine similarity to analyze metadata and suggest similar films.",
        tech: ["Python", "Jupyter", "Scikit-Learn"],
        status: "COMPLETED",
        type: "AI_ML",
        links: { github: "https://github.com/sourav4243/CineMaa", demo: "" },
        icon: <Database size={36} />
    },
    {
        id: 8,
        title: "Music_Player",
        desc: "A lightweight, offline audio player focusing on minimalism and high-fidelity playback.",
        tech: ["HTML", "CSS", "Vanilla JS"],
        status: "COMPLETED",
        type: "MEDIA",
        links: { github: "https://github.com/sourav4243/A-Music-Player", demo: "" },
        icon: <Music size={36} />
    },
    {
        id: 9,
        title: "PennyWise",
        desc: "A smart expense tracker application designed to help users manage finances, visualize spending habits, and plan budgets effectively.",
        tech: ["Kotlin", "Android SDK", "Firebase", "Gemini-AI"],
        status: "COMPLETED",
        type: "FINTECH",
        links: { github: "https://github.com/sourav4243/PennyWise", demo: "" },
        icon: <Wallet size={36} />
    },
];
