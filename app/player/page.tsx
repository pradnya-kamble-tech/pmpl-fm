"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import MusicPlayer from "@/components/MusicPlayer";
import { Righteous } from "next/font/google";

const righteous = Righteous({ weight: "400", subsets: ["latin"] });

function PlayerContent() {
  const searchParams = useSearchParams();
  const vibe = searchParams.get("vibe") || "Chill";

  const isRainy = vibe.toLowerCase() === "rainy";

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">

      {/* ── Wallpaper — sharp, no blur ── */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/assets/images/wallpaper.jpg')" }}
      />

      {/* ── Rain tint when rainy ── */}
      {isRainy && (
        <div className="absolute inset-0 bg-sky-950/30 mix-blend-multiply" />
      )}

      {/* ── Gradient overlay for readability ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25" />

      {/* ── Content ── */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* Branding */}
          <div className="mb-7 text-center text-white animate-slide-up">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-white/60 drop-shadow-sm">
              पुणे की हसीन शाम
            </p>
            <h1 className={`${righteous.className} text-6xl tracking-widest drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] mb-3`}>
              Punekar FM
            </h1>
            <p className="mt-2 text-sm font-semibold tracking-wider text-white/60">
              VIBE • {vibe.toUpperCase()}
            </p>
          </div>

          {/* The Player Logic + Animations */}
          <MusicPlayer context={{ destination: "Pune", weather: isRainy ? "Rainy" : "Sunny", time: "Day", vibe }} />

          {/* Back link */}
          <div className="mt-10 text-center animate-fade-in relative z-20">
            <button
              onClick={() => (window.location.href = "/")}
              className="text-xs text-white/35 hover:text-white/70 transition underline underline-offset-4"
            >
              ← Change vibe
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}

export default function PlayerPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-black text-white">
          <p className="animate-pulse text-sm text-white/60">Loading your vibe...</p>
        </main>
      }
    >
      <PlayerContent />
    </Suspense>
  );
}