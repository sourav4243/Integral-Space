"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Jersey_10 } from "next/font/google";

const pixel = Jersey_10({ subsets: ["latin"], weight: "400" });


type Particle = {
  id: number;
  angle: number;
  distance: number;
  delay: number;
  scale: number;
  char: string;
  color: string;
};

// Generate 10 random particles for a burst. Called once per click (not during render),
// so a burst keeps the same shape for its whole animation.
const makeParticles = (): Particle[] =>
  Array.from({ length: 10 }).map((_, i) => ({
    id: i,
    angle: (i * 60) + Math.random() * 30, // Spread out in a circle
    distance: 30 + Math.random() * 30,    // Random travel distance
    delay: Math.random() * 0.1,           // Random start time
    scale: 1 + Math.random() * 0.5,     // Random size
    char: ["✦", "★", "✨", "•"][Math.floor(Math.random() * 4)], // Random shape
    color: ["text-yellow-300", "text-cyan-300", "text-pink-300", "text-white"][Math.floor(Math.random() * 4)]
  }));

const GlitterBurst = ({ x, y, particles }: { x: number; y: number; particles: Particle[] }) => {
  return (
    <div 
      className="absolute pointer-events-none z-50" 
      style={{ left: x, top: y }}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className={`absolute text-sm ${p.color}`}
          style={{
            transform: `scale(${p.scale})`,
            animation: `sparkle-fly 1.8s ease-out forwards`,
            animationDelay: `${p.delay}s`,
            "--tw-translate-x": `${Math.cos(p.angle * (Math.PI / 180)) * p.distance}px`,
            "--tw-translate-y": `${Math.sin(p.angle * (Math.PI / 180)) * p.distance}px`,
          } as React.CSSProperties}
        >
          {p.char}
        </span>
      ))}
    </div>
  );
};

const CLOUDINARY_URLS: Record<number, string> = {
  1: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796793/skt1_ceafsx.jpg",
  2: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796849/skt8_d9acgd.jpg",
  3: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796818/skt4_vm7qj5.jpg",
  4: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796813/skt3_limgik.jpg",
  5: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796833/skt5_gnx1ih.jpg",
  6: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796855/skt9_ty8vq2.jpg",
  7: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796826/skt6_t0obnv.jpg",
  8: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796838/skt7_lee07s.jpg",
  9: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796804/skt2_lvzedk.jpg",
  10: "https://res.cloudinary.com/dk8hb1vdy/image/upload/q_auto,f_auto/v1776796864/skt10_agsmy9.jpg",
};

export default function ArtistCorner() {
  const TOTAL_SKETCHES = 10;
  const [currentIndex, setCurrentIndex] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [glitters, setGlitters] = useState<{id: number, x: number, y: number, particles: Particle[]}[]>([]);
  const [failedIndices, setFailedIndices] = useState<Set<number>>(new Set());

  // Silently preload all Cloudinary sketches into the browser cache
  useEffect(() => {
    Object.values(CLOUDINARY_URLS).forEach((url) => {
      const img = new window.Image();
      img.src = url;
    });
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newGlitter = { id: Date.now(), x, y, particles: makeParticles() };
    setGlitters((prev) => [...prev, newGlitter]);

    // Remove the glitter burst after animation (2 second)
    setTimeout(() => {
      setGlitters((prev) => prev.filter((g) => g.id !== newGlitter.id));
    }, 2000);

    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev % TOTAL_SKETCHES) + 1);
      setIsAnimating(false);
    }, 150);
  };

  const handleImageError = () => {
    setFailedIndices((prev) => {
      const next = new Set(prev);
      next.add(currentIndex);
      return next;
    });
  };

  const currentSrc = failedIndices.has(currentIndex) 
    ? `/sketches/skt${currentIndex}.jpg` 
    : CLOUDINARY_URLS[currentIndex];

  return (
    <div 
      onClick={handleClick}
      className="relative mt-4 group cursor-pointer select-none"
    >
      <style jsx global>{`
        @keyframes sparkle-fly {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(var(--tw-translate-x), var(--tw-translate-y)) scale(0);
          }
        }
      `}</style>

      {/* Glitter layer: renders on top of everything */}
      {glitters.map((g) => (
        <GlitterBurst key={g.id} x={g.x} y={g.y} particles={g.particles} />
      ))}

      {/* Backing Paper */}
      <div className="absolute inset-0 bg-slate-200 rotate-2 rounded-sm border border-gray-400 shadow-sm transition-all duration-300 group-hover:rotate-3"></div>
      
      {/* Main Paper */}
      <div 
        className={`
          relative bg-white p-2 -rotate-1 shadow-xl border border-gray-300 
          flex flex-col items-center transition-all duration-200 ease-in-out
          ${isAnimating ? "scale-95 opacity-80" : "scale-100 opacity-100 hover:rotate-0"}
        `}
      >
        {/* Tape */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-4 bg-yellow-200/80 rotate-1 shadow-sm z-10 backdrop-blur-[1px]"></div>

        <div className="w-full bg-slate-50 border border-slate-100 overflow-hidden relative flex justify-center">
             <Image 
                src={currentSrc}
                alt={`Sketch #${currentIndex}`}
                width={500}
                height={500}
                className="w-48 sm:w-56 lg:w-[18vw] h-48 sm:h-56 lg:h-[18vw] object-contain"
                priority
                draggable={false}
                unoptimized={true}
                onError={handleImageError}
             />
        </div>

        <div className={`${pixel.className} text-xl text-slate-800 mt-2 self-start w-full flex justify-between items-end`}>
           <span className="text-slate-600">
             #sketch_{String(currentIndex).padStart(2, '0')}
           </span>
           <span className="text-xs font-sans text-slate-400 mb-1">
             (tap)
           </span>
        </div>
        <div className="absolute bottom-6 right-2 text-xl hover:scale-125 transition-transform z-20 drop-shadow-md">
        ❣️
      </div>
      </div>

      <div className="absolute -bottom-4 right-2 text-3xl hover:scale-125 transition-transform z-20 drop-shadow-md">
        ✨
      </div>
      <div className="absolute -top-2 -left-2 text-2xl -rotate-45 z-20 text-slate-400">
        📎
      </div>

    </div>
  );
}