"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import MusicPlayer from "@/components/MusicPlayer";

function PlayerContent() {
  const searchParams = useSearchParams();
  const destination = searchParams.get("destination") || "College";
  const weather = searchParams.get("weather") || "Sunny";
  const time = searchParams.get("time") || "Morning";
  const vibe = searchParams.get("vibe") || "Chill";

  const isRainy = weather.toLowerCase() === "rainy";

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
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.45em] text-white/60">
              Pune • PMPL
            </p>
            <h1 className="text-5xl font-black tracking-tight drop-shadow-2xl md:text-6xl">
              PMPL FM
            </h1>
            <p className="mt-2 text-sm text-white/60">
              {vibe} • {weather} • {time} • {destination}
            </p>
          </div>

          {/* Player card */}
          <div className="glass rounded-[32px] p-5 shadow-2xl animate-slide-up-d1 md:p-7">
            <MusicPlayer context={{ destination, weather, time, vibe }} />
          </div>

          {/* Back link */}
          <div className="mt-5 text-center animate-fade-in">
            <button
              onClick={() => (window.location.href = "/")}
              className="text-xs text-white/35 hover:text-white/70 transition underline underline-offset-4"
            >
              ← Change journey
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
          <p className="animate-pulse text-sm text-white/60">Loading your journey...</p>
        </main>
      }
    >
      <PlayerContent />
    </Suspense>
  );
}