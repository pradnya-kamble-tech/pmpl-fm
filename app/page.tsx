"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSpotifyAuthUrl } from "@/lib/spotify-auth";
import { getAccessToken, isTokenExpired, clearTokens } from "@/lib/spotify-token";

type AuthStatus = "checking" | "unauthenticated" | "authenticated";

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

  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");
  const [destination, setDestination] = useState("College");
  const [weather, setWeather] = useState("Sunny");
  const [time, setTime] = useState("Morning");
  const [vibe, setVibe] = useState("Chill");
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const token = getAccessToken();
    if (token && !isTokenExpired()) {
      setAuthStatus("authenticated");
    } else {
      clearTokens();
      setAuthStatus("unauthenticated");
    }
  }, []);

  async function handleConnectSpotify() {
    setIsConnecting(true);
    try {
      const url = await createSpotifyAuthUrl();
      window.location.href = url;
    } catch (err) {
      console.error("Failed to create Spotify auth URL:", err);
      setIsConnecting(false);
    }
  }

  function handleDisconnect() {
    clearTokens();
    setAuthStatus("unauthenticated");
  }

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

          {/* ── Checking ── */}
          {authStatus === "checking" && (
            <div className="glass rounded-[28px] p-8 text-center animate-fade-in">
              <p className="text-white/50 animate-pulse text-sm">Loading...</p>
            </div>
          )}

          {/* ── Unauthenticated ── */}
          {authStatus === "unauthenticated" && (
            <div className="glass rounded-[28px] p-8 text-center animate-slide-up-d1 shadow-2xl">
              <div className="mb-7">
                <div className="text-5xl mb-4">🎧</div>
                <p className="text-xl font-bold text-white mb-2">
                  Connect Spotify to start
                </p>
                <p className="text-sm text-white/50 leading-relaxed">
                  PMPL FM plays curated playlists from Spotify.<br />
                  Spotify Premium is required.
                </p>
              </div>

              <button
                onClick={handleConnectSpotify}
                disabled={isConnecting}
                className="animate-pulse-glow w-full rounded-2xl bg-[#1DB954] px-5 py-4 font-bold text-black transition-all duration-300 hover:scale-[1.02] hover:bg-[#1ed760] active:scale-[0.98] disabled:opacity-60"
              >
                {isConnecting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    Connecting...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-3 text-sm">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                    </svg>
                    Connect with Spotify
                  </span>
                )}
              </button>
            </div>
          )}

          {/* ── Authenticated — Journey Form ── */}
          {authStatus === "authenticated" && (
            <div className="glass rounded-[28px] p-6 shadow-2xl animate-slide-up-d1">

              {/* Connected badge */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#1DB954] animate-pulse" />
                  <span className="text-xs font-semibold text-[#1DB954]">
                    Spotify Connected
                  </span>
                </div>
                <button
                  onClick={handleDisconnect}
                  className="text-xs text-white/30 hover:text-white/60 transition"
                >
                  Disconnect
                </button>
              </div>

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
          )}

          <p className="mt-5 text-center text-xs text-white/35 animate-fade-in">
            Powered by Spotify • Made for Pune journeys
          </p>

        </div>
      </div>
    </main>
  );
}