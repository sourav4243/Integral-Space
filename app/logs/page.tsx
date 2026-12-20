"use client";

import Link from "next/link";
import { 
  ArrowLeft, GitCommit, Copy, Code,
  ChevronDown, GitBranch, User, Menu, Search, 
  Plus, Inbox, CircleDot, GitPullRequest, 
  PlayCircle, Layout, Book, Shield, LineChart, Settings 
} from "lucide-react";
import { motion } from "framer-motion";
import { useSyncExternalStore } from "react";

const commitGroups = [
  {
    date: "May 12, 2026", 
    commits: [
      { id: "7f3c91d", message: "project(TimeCapsule): Built a minimal GTK time-capsule app with timer/stopwatch support and published it to AUR", author: "sourav4243", timestamp: "2026-05-12T16:30:00", verified: true }
    ]
  },
  {
    date: "Apr 09, 2026", 
    commits: [
      { id: "b8df4c0", message: "Shortlisted(Internship): Got shortlisted among 12 students to be able to give OA of adobe (1 lakh/month) ", author: "sourav4243", timestamp: "2026-04-09T16:40:00", verified: true }
    ]
  },
  {
    date: "Apr 09, 2026", 
    commits: [
      { id: "cc0257a", message: "Shortlisted(Hackathon): Cleared round 2 of Deloitte hacksplosion. One of 3 teams selected from muj. One of 60 teams selected all over India", author: "sourav4243", timestamp: "2026-04-09T15:39:00", verified: true }
    ]
  },
  {
    date: "Mar 08, 2026", 
    commits: [
      { id: "a8014be", message: "project(LitSync): Release LitSync v1.0.0", author: "sourav4243", timestamp: "2026-03-08T23:48:00", verified: true }
    ]
  },
  {
    date: "Feb 15, 2026", 
    commits: [
      { id: "f92c7a1", message: "docs(research): draft ray tracer architecture and performance analysis paper", author: "sourav4243", timestamp: "2026-02-15T23:48:00", verified: true }
    ]
  },
  {
    date: "Feb 10, 2026", 
    commits: [
      { id: "82ced24", message: "feat(rayTracer): add multi-thread rendering", author: "sourav4243", timestamp: "2026-02-10T01:50:00", verified: true}
    ]
  },
  {
    date: "Feb 5, 2026", 
    commits: [
      { id: "de3fec0", message: "feat(rayTracer): apply longest axis split in BVH", author: "sourav4243", timestamp: "2026-02-05T19:34:00", verified: true}
    ]
  },
  {
    date: "Feb 3, 2026", 
    commits: [
      { id: "aef06c9", message: "cp: start solving problems on CodeForces", author: "sourav4243", timestamp: "2026-02-03T23:15:00", verified: false}
    ]
  },
  {
    date: "Jan 25, 2026",
    commits: [
      { id: "cd11e0a", message: "feat(sift-video): add full video-to-transcript pipeline in sift-video project", author:"sourav4243", timestamp: "2026-01-25T19:00:00", verified: true}
    ]
  },
  {
    date: "Jan 17, 2026",
    commits: [
      { id: "be903df", message: "feat(sift-video): start new project sift-video", author:"sourav4243", timestamp: "2026-01-17T14:56:00", verified: true}
    ]
  },
  {
    date: "Jan 12, 2026",
    commits: [
      { id: "9de4f01", message: "feat: work on BVH acceleration in the RayTracer project", author:"sourav4243", timestamp: "2026-01-12T22:56:00", verified: true}
    ]
  },
  {
    date: "Jan 7, 2026",
    commits: [
      { id: "e29ad3b", message: "chore(todo): solve 5 leetcode ques daily", author:"sourav4243", timestamp: "2026-01-07T08:10:00", verified: true}
    ]
  },
  {
    date: "Jan 3, 2026",
    commits: [
      { id: "d12fa10", message: "feat: add db to cgg", author: "sourav4243", timestamp: "2026-01-03T23:07:00", verified: true }
    ]
  },
  {
    date: "Jan 2, 2026",
    commits: [
      { id: "a7f2d9c", message: "contrib: added SQLite schema migrations through PR", author: "sourav4243", timestamp: "2026-01-02T16:40:00", verified: true }
    ]
  },
  {
    date: "Dec 30, 2025",
    commits: [
      { id: "c3e8a41", message: "feat(frontend): build React + Tailwind dashboard for original vs AI-processed article comparison", author: "sourav4243", timestamp: "2025-12-30T20:29:00", verified: true }
    ]
  },
  {
    date: "Dec 29, 2025",
    commits: [
      { id: "7b92fd1", message: "feat(automation): enrich articles using search-based scraping and LLM rewriting", author: "sourav4243", timestamp: "2025-12-29T20:12:00", verified: true },
      { id: "e41a9c2", message: "feat(backend): scraped BeyondChats blogs and exposed article CRUD APIs", author: "sourav4243", timestamp: "2025-12-29T18:52:00", verified: true }
    ]
  },

  {
    date: "Dec 22, 2025",
    commits: [
      { id: "c3a91f4", message: "chore(learning): start deep learning", author: "sourav4243", timestamp: "2025-12-22T22:59:00", verified: true }
    ]
  },

  {
    date: "Dec 20, 2025",
    commits: [
      { id: "01dc0f6", message: "feat(emulator): complete CHIP-8 emulator with SDL3 rendering, input handling, and ROM execution", author: "sourav4243", timestamp: "2025-12-20T19:08:00", verified: true },
      { id: "beaeffe", message: "feat(emulator): implement ROM loading logic and text-based debug rendering in CHIP-8 emulator", author: "sourav4243", timestamp: "2025-12-20T10:31:00", verified: true }
    ]
  },
  {
    date: "Dec 19, 2025",
    commits: [
      { id: "e83ac1f", message: "feat(cpu): implement opcode fetch-decode-execute cycle with core CHIP-8 instructions", author: "sourav4243", timestamp: "2025-12-19T07:00:00", verified: true }
    ]
  },
  {
    date: "Dec 17, 2025",
    commits: [
      { id: "b7e4c2a", message: "feat: initialize CHIP-8 virtual machine emulator", author: "sourav4243", timestamp: "2025-12-17T21:33:00", verified: true }
    ]
  },

];

// Current time, rounded to the minute so the snapshot stays stable between ticks.
// Returns null on the server, so the static HTML shows a placeholder instead of a stale time.
const subscribeToMinuteTick = (onTick: () => void) => {
  const timer = setInterval(onTick, 60000);
  return () => clearInterval(timer);
};
const getCurrentMinute = () => Math.floor(Date.now() / 60000) * 60000;
const getServerMinute = () => null;

function formatTimeAgo(timestamp: string, now: number) {
  const past = new Date(timestamp);
  const diffInSeconds = Math.floor((now - past.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return "just now";
  }
  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
  return past.toLocaleDateString();
}

function TimeAgo({ timestamp }: { timestamp: string }) {
  const now = useSyncExternalStore(subscribeToMinuteTick, getCurrentMinute, getServerMinute);
  return <span>{now === null ? "loading..." : formatTimeAgo(timestamp, now)}</span>;
}

export default function Logs() {
  return (
    <div className="min-h-screen w-full bg-[#0d1117] font-sans text-[#e6edf3] overflow-x-hidden">
      
      <header className="bg-[#010409] border-b border-[#30363d] text-[#e6edf3]">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <button className="p-1.5 border border-[#30363d] rounded-md text-[#7d8590] hover:text-[#e6edf3]">
                    <Menu size={16} />
                </button>
                <div className="flex items-center gap-2 text-sm md:text-md whitespace-nowrap">
                   <Link href="https://github.com/sourav4243?tab=repositories" target="_blank" className="hover:text-[#58a6ff]">sourav4243</Link>
                   <span className="text-[#7d8590]">/</span>
                   <Link href="/" className="font-bold hover:text-[#58a6ff]">Integral-Space</Link>
                   <span className="hidden sm:inline-block px-2 py-0.5 text-xs border border-[#30363d] rounded-full text-[#7d8590] font-medium ml-2">Public</span>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center bg-[#0d1117] border border-[#30363d] rounded-md px-2 py-1 text-xs text-[#7d8590] w-48 lg:w-64">
                    <Search size={14} className="mr-2" />
                    <span>Type <kbd className="border border-[#30363d] px-1 rounded text-[10px] mx-1">/</kbd> to search</span>
                </div>

                <div className="md:flex items-center gap-2 md:gap-4 text-[#e6edf3] hidden">
                    <div className="h-8 w-px bg-[#30363d] mx-1 hidden md:block"></div>
                    <button className="text-[#e6edf3] hover:text-[#7d8590]"><Plus size={16} /></button>
                    <button className="text-[#e6edf3] hover:text-[#7d8590]"><CircleDot size={16} /></button>
                    <button className="text-[#e6edf3] hover:text-[#7d8590]"><GitPullRequest size={16} /></button>
                    <button className="text-[#e6edf3] hover:text-[#7d8590]"><Inbox size={16} /></button>
                    <div className="w-5 h-5 rounded-full bg-gray-600 border border-[#e6edf3] ml-1"></div>
                </div>
            </div>
        </div>

        <div className="px-4 pt-2 overflow-x-auto scrollbar-hide">
            <div className="flex gap-1 text-sm min-w-max">
               <NavItem icon={<Code size={16}/>} label="Code" active />
               <NavItem icon={<CircleDot size={16}/>} label="Issues" />
               <NavItem icon={<GitPullRequest size={16}/>} label="Pull requests" />
               <NavItem icon={<PlayCircle size={16}/>} label="Actions" />
               <NavItem icon={<Layout size={16}/>} label="Projects" />
               <NavItem icon={<Book size={16}/>} label="Wiki" />
               <NavItem icon={<Shield size={16}/>} label="Security" />
               <NavItem icon={<LineChart size={16}/>} label="Insights" />
               <NavItem icon={<Settings size={16}/>} label="Settings" />
            </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="p-4 md:p-8 lg:p-12 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <h1 className="text-2xl font-semibold">Commits</h1>
            <div className="flex items-center gap-2">
                    <button className="px-3 py-1.5 bg-[#21262d] border border-[#30363d] rounded-md text-sm font-medium text-[#c9d1d9] hover:bg-[#30363d] hover:border-[#8b949e] transition-all flex items-center gap-2">
                    <GitBranch size={16} className="text-[#7d8590]" />
                    main
                    <ChevronDown size={14} className="text-[#7d8590]" />
                    </button>
                    <div className="h-4 w-px bg-[#30363d] mx-1"></div>
                    <Link href="/" className="px-3 py-1.5 text-[#58a6ff] hover:underline text-sm flex items-center gap-1">
                    <ArrowLeft size={14}/> Go back
                    </Link>
            </div>
        </div>

        <div className="relative pl-0 md:pl-4">
            <div className="absolute left-[7px] md:left-2.5 top-0 bottom-0 w-0.5 bg-[#30363d] z-0 hidden md:block"></div>
            {commitGroups.map((group, groupIndex) => (
                <div key={groupIndex} className="relative z-10 mb-8">
                    <div className="flex items-center gap-2 mb-2.5 md:-ml-5">
                        <div className="w-8 h-8 rounded-full bg-[#0d1117] flex items-center justify-center shrink-0 z-20">
                            <GitCommit size={20} className="text-[#7d8590]" />
                        </div>
                        <span className="text-md font-medium text-[#7d8590]">Commits on {group.date}</span>
                    </div>

                    <div className="border border-[#30363d] rounded-md bg-[#0d1117] overflow-hidden shadow-sm">
                        {group.commits.map((commit, i) => (
                            <motion.div 
                                key={commit.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="group flex flex-col md:flex-row md:items-center justify-between p-3 md:p-4 hover:bg-[#161b22] border-b border-[#30363d] last:border-0 transition-colors gap-3 md:gap-0"
                            >
                                <div className="flex flex-col gap-1 min-w-0">
                                    <div className="text-[15px] font-semibold text-[#e6edf3] hover:text-[#58a6ff] cursor-pointer truncate pr-4">
                                        {commit.message}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#7d8590]">
                                        <div className="w-4 h-4 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden">
                                           <User size={12} className="text-slate-300"/>
                                        </div>
                                        <span className="font-bold text-[#e6edf3]">{commit.author}</span>
                                        <span>authored <TimeAgo timestamp={commit.timestamp} /></span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0 self-start md:self-auto mt-2 md:mt-0">
                                    <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-1.5 text-[#7d8590] hover:text-[#58a6ff] hover:bg-[#1f242c] rounded-md"><Copy size={14} /></button>
                                        <button className="p-1.5 text-[#7d8590] hover:text-[#58a6ff] hover:bg-[#1f242c] rounded-md"><Code size={14} /></button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {commit.verified && (
                                            <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full border border-[rgba(63,185,80,0.4)] text-[#3fb950] text-xs font-medium">
                                                <span className="text-[10px]">Verified</span>
                                            </div>
                                        )}
                                        <div className="flex items-center font-mono text-xs text-[#7d8590]">
                                            <span className="p-1 px-2 bg-transparent border-0 md:border border-[#30363d] rounded-md hover:text-[#58a6ff] hover:border-[#8b949e] cursor-pointer transition-colors">
                                                {commit.id}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <div className="text-center py-5 text-[#30363d] text-sm select-none">
            {`Buttons are not working? lol it's just a static page`}
        </div>
      </div>
      <style jsx global>{`
        html, body {
            background-color: #0d1117; /* Matches the GitHub Dark color so overscroll looks seamless */
        }
      `}</style>
    </div>
  );
}

function NavItem({ icon, label, active }: { icon: React.ReactNode, label: string, active?: boolean }) {
    return (
        <div className={`
            flex items-center gap-2 px-3 py-2 border-b-2 transition-all cursor-pointer whitespace-nowrap
            ${active 
                ? 'border-[#f78166] text-[#e6edf3] font-semibold' 
                : 'border-transparent text-[#e6edf3] hover:bg-[#161b22] hover:border-[#8b949e]/50 rounded-t-md'}
        `}>
            <span className={active ? "text-[#e6edf3]" : "text-[#7d8590]"}>
                {icon}
            </span>
            <span>{label}</span>
        </div>
    )
}