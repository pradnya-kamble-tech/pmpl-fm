"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/* Floating particle dots rendered purely in CSS */
const PARTICLES = [
  { size: 4, top: "10%", left: "8%", animClass: "animate-float1" },
  { size: 3, top: "25%", left: "85%", animClass: "animate-float2" },
  { size: 5, top: "55%", left: "5%", animClass: "animate-float3" },
  { size: 3, top: "70%", left: "90%", animClass: "animate-float4" },
  { size: 4, top: "40%", left: "92%", animClass: "animate-float5" },
  { size: 6, top: "80%", left: "15%", animClass: "animate-float6" },
  { size: 3, top: "18%", left: "50%", animClass: "animate-float2" },
  { size: 4, top: "88%", left: "60%", animClass: "animate-float5" },
  { size: 2, top: "35%", left: "30%", animClass: "animate-float1" },
  { size: 3, top: "62%", left: "72%", animClass: "animate-float3" },
];

const SELECT_OPTIONS = {
  destination: ["College", "Office", "Home", "Cafe", "City", "Travel"],
  weather: ["Sunny", "Rainy", "Cloudy", "Cold"],
  time: ["Morning", "Afternoon", "Evening", "Night"],
  vibe: ["Chill", "Energetic", "Happy", "Romantic", "Focus", "Nostalgic"],
};

export default function Home() {
  const router = useRouter();

  const [destination, setDestination] = useState("College");
  const [weather, setWeather] = useState("Sunny");
  const [time, setTime] = useState("Morning");
  const [vibe, setVibe] = useState("Chill");

  function createJourney() {
    const params = new URLSearchParams({ destination, weather, time, vibe });
    router.push(`/player?${params.toString()}`);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">

      {/* ── Blurred wallpaper ── */}
      <div
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/images/wallpaper.jpg')",
          filter: "blur(10px) brightness(0.55)",
        }}
      />

      {/* ── Dark gradient veil ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/75" />

      {/* ── Floating particles ── */}
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className={`absolute rounded-full bg-white/25 ${p.animClass}`}
          style={{ width: p.size, height: p.size, top: p.top, left: p.left }}
        />
      ))}

      {/* ── Content ── */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">

          {/* Heading */}
          <div className="mb-8 text-center text-white animate-slide-up">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.4em] text-white/60">
              Pune • PMPL • Music
            </p>
            <h1 className="text-6xl font-black tracking-tight drop-shadow-2xl">
              PMPL FM
            </h1>
            <p className="mt-3 text-sm italic text-white/70">
              Your Pune journey has a soundtrack.
            </p>
          </div>

          {/* ── Journey Form (no login needed!) ── */}
          <div className="glass rounded-[28px] p-6 shadow-2xl animate-slide-up-d1">

            <div className="mb-6 animate-slide-up-d2">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/45">
                Build your journey
              </p>
              <p className="mt-1.5 text-xl font-semibold text-white">
                What should Pune sound like today?
              </p>
            </div>

            {/* Form fields */}
            {([
              { label: "Where are you going?", value: destination, set: setDestination, key: "destination", delay: "animate-slide-up-d2" },
              { label: "Weather", value: weather, set: setWeather, key: "weather", delay: "animate-slide-up-d3" },
              { label: "Time of day", value: time, set: setTime, key: "time", delay: "animate-slide-up-d4" },
              { label: "Your vibe", value: vibe, set: setVibe, key: "vibe", delay: "animate-slide-up-d5" },
            ] as const).map(({ label, value, set, key, delay }) => (
              <div key={key} className={`mb-4 ${delay}`}>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/50">
                  {label}
                </label>
                <select
                  value={value}
                  onChange={(e) => (set as (v: string) => void)(e.target.value)}
                  className="select-field"
                >
                  {SELECT_OPTIONS[key as keyof typeof SELECT_OPTIONS].map(opt => (
                    <option key={opt} className="bg-zinc-900">{opt}</option>
                  ))}
                </select>
              </div>
            ))}

            {/* CTA */}
            <div className="mt-6 animate-slide-up-d6">
              <button
                onClick={createJourney}
                className="btn-shimmer group w-full rounded-2xl px-5 py-4 font-bold text-black transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span className="flex items-center justify-center gap-3">
                  CREATE MY JOURNEY
                  <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                </span>
              </button>
            </div>

          </div>

          <p className="mt-5 text-center text-xs text-white/35 animate-fade-in">
            🎵 Free for everyone • No Premium needed • Made for Pune journeys
          </p>

        </div>
      </div>
    </main>
  );
}