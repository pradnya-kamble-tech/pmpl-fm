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

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">

      {/* ================= SAME WALLPAPER — SHARP ================= */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/assets/images/wallpaper.jpg')",
        }}
      />

      {/* Very subtle readability overlay.
          NO BLUR HERE. */}
      <div className="absolute inset-0 bg-black/15" />

      {/* Bottom readability gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />

      {/* ================= CONTENT ================= */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10">

        <div className="w-full max-w-3xl">

          {/* Top branding */}
          <div className="mb-8 text-center text-white">

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.4em] text-white/70">
              Pune • PMPL
            </p>

            <h1 className="text-5xl font-black tracking-tight drop-shadow-2xl md:text-6xl">
              PMPL FM
            </h1>

            <p className="mt-3 text-sm text-white/75">
              {vibe} • {weather} • {time} • {destination}
            </p>

          </div>

          {/* Music player */}
          <div className="rounded-[32px] border border-white/20 bg-black/45 p-5 shadow-2xl backdrop-blur-md md:p-7">

            <MusicPlayer
              context={{
                destination,
                weather,
                time,
                vibe,
              }}
            />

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
          Loading your journey...
        </main>
      }
    >
      <PlayerContent />
    </Suspense>
  );
}