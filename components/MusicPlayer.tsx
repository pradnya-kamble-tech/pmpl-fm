"use client";

import { useMemo } from "react";
import { getPlaylistForContext } from "@/lib/music-context";
import YouTubePlayer from "./YouTubePlayer";

export interface JourneyContext {
  destination: string;
  weather: string;
  time: string;
  vibe: string;
}

/* -------------------------------------------------- */
/* Rain animation                                     */
/* -------------------------------------------------- */

function RainOverlay() {
  const drops = Array.from(
    { length: 42 },
    (_, index) => ({
      id: index,
      left: `${(index * 37) % 100}%`,
      delay: `${(index * 0.17) % 2.5}s`,
      duration: `${0.65 + ((index * 13) % 80) / 100}s`,
      opacity: 0.12 + ((index * 7) % 35) / 100,
    })
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {drops.map((drop) => (
        <span
          key={drop.id}
          className="absolute -top-24 h-16 w-px rotate-[14deg] bg-white"
          style={{
            left: drop.left,
            opacity: drop.opacity,
            animation: "pmplRainFall var(--rain-duration) linear infinite",
            animationDelay: drop.delay,
            ["--rain-duration" as string]: drop.duration,
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------- */
/* Floating notes                                    */
/* -------------------------------------------------- */

function FloatingNotes() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <span className="absolute left-[12%] top-[30%] text-lg text-white/20 animate-pmplNote1">
        ♪
      </span>
      <span className="absolute right-[12%] top-[45%] text-xl text-white/15 animate-pmplNote2">
        ♫
      </span>
      <span className="absolute left-[25%] bottom-[12%] text-sm text-white/15 animate-pmplNote3">
        ♪
      </span>
    </div>
  );
}

/* -------------------------------------------------- */
/* Main player                                       */
/* -------------------------------------------------- */

export default function MusicPlayer({
  context,
}: {
  context: JourneyContext;
}) {
  const playlist = useMemo(
    () => getPlaylistForContext(context),
    [context]
  );

  const isRainy = context.weather?.toLowerCase().trim() === "rainy";

  return (
    <>
      {/* Atmospheric effects rendered relative to body/wrapper via absolute positioning */}
      {isRainy && <RainOverlay />}
      <FloatingNotes />

      {/* YouTube Player */}
      <YouTubePlayer playlist={playlist} />

      {/* Local animations - Now uses global selector to apply to LocalPlayer's visualizer */}
      <style jsx global>{`
        @keyframes pmplRainFall {
          0% { transform: translate3d(0, -90px, 0) rotate(14deg); }
          100% { transform: translate3d(-90px, 110vh, 0) rotate(14deg); }
        }

        @keyframes pmplBar1 {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        @keyframes pmplBar2 {
          0%, 100% { transform: scaleY(0.55); }
          50% { transform: scaleY(0.9); }
        }
        @keyframes pmplBar3 {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(0.8); }
        }
        @keyframes pmplBar4 {
          0%, 100% { transform: scaleY(0.45); }
          50% { transform: scaleY(1); }
        }

        @keyframes pmplNote1 {
          0%, 100% { transform: translateY(0); opacity: 0.12; }
          50% { transform: translateY(-14px); opacity: 0.3; }
        }
        @keyframes pmplNote2 {
          0%, 100% { transform: translateY(0); opacity: 0.08; }
          50% { transform: translateY(-18px); opacity: 0.25; }
        }
        @keyframes pmplNote3 {
          0%, 100% { transform: translateY(0); opacity: 0.08; }
          50% { transform: translateY(-10px); opacity: 0.22; }
        }

        .animate-pmplBar1 { animation: pmplBar1 0.8s ease-in-out infinite; transform-origin: bottom; }
        .animate-pmplBar2 { animation: pmplBar2 0.65s ease-in-out infinite; transform-origin: bottom; }
        .animate-pmplBar3 { animation: pmplBar3 0.95s ease-in-out infinite; transform-origin: bottom; }
        .animate-pmplBar4 { animation: pmplBar4 0.55s ease-in-out infinite; transform-origin: bottom; }
        .animate-pmplNote1 { animation: pmplNote1 4s ease-in-out infinite; }
        .animate-pmplNote2 { animation: pmplNote2 5s ease-in-out infinite; }
        .animate-pmplNote3 { animation: pmplNote3 4.5s ease-in-out infinite; }
      `}</style>
    </>
  );
}