"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSpotifyAuthUrl } from "@/lib/spotify-auth";
import { getAccessToken, isTokenExpired, clearTokens } from "@/lib/spotify-token";

type AuthStatus = "checking" | "unauthenticated" | "authenticated";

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
      // Clear stale tokens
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

      {/* ================= BACKGROUND ================= */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/images/wallpaper.jpg')",
          filter: "blur(7px)",
        }}
      />

      {/* Dark layer */}
      <div className="absolute inset-0 bg-black/45" />

      {/* Soft vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/70" />

      {/* ================= CONTENT ================= */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10">

        <div className="w-full max-w-md">

          {/* Heading */}
          <div className="mb-7 text-center text-white">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-white/70">
              Pune • PMPL • Music
            </p>
            <h1 className="text-5xl font-black tracking-tight drop-shadow-2xl">
              PMPL FM
            </h1>
            <p className="mt-3 text-sm italic text-white/80">
              Your Pune journey has a soundtrack.
            </p>
          </div>

          {/* ================= CHECKING STATUS ================= */}
          {authStatus === "checking" && (
            <div className="rounded-[28px] border border-white/20 bg-black/45 p-8 shadow-2xl backdrop-blur-xl text-center">
              <p className="text-white/60 animate-pulse text-sm">Loading...</p>
            </div>
          )}

          {/* ================= NOT AUTHENTICATED ================= */}
          {authStatus === "unauthenticated" && (
            <div className="rounded-[28px] border border-white/20 bg-black/45 p-8 shadow-2xl backdrop-blur-xl text-center">
              <div className="mb-6">
                <div className="text-5xl mb-4">🎧</div>
                <p className="text-xl font-semibold text-white mb-2">
                  Connect Spotify to start
                </p>
                <p className="text-sm text-white/55">
                  PMPL FM uses Spotify to curate your Pune soundtrack.
                  A Spotify Premium account is required.
                </p>
              </div>

              <button
                onClick={handleConnectSpotify}
                disabled={isConnecting}
                className="w-full rounded-2xl bg-[#1DB954] px-5 py-4 font-bold text-black transition-all duration-300 hover:scale-[1.02] hover:bg-[#1ed760] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isConnecting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                    Connecting...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-3">
                    {/* Spotify logo SVG */}
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                    </svg>
                    Connect with Spotify
                  </span>
                )}
              </button>
            </div>
          )}

          {/* ================= AUTHENTICATED — JOURNEY FORM ================= */}
          {authStatus === "authenticated" && (
            <div className="rounded-[28px] border border-white/20 bg-black/45 p-6 shadow-2xl backdrop-blur-xl">

              {/* Connected badge */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#1DB954]" />
                  <span className="text-xs text-[#1DB954] font-semibold">Spotify Connected</span>
                </div>
                <button
                  onClick={handleDisconnect}
                  className="text-xs text-white/35 hover:text-white/70 transition"
                >
                  Disconnect
                </button>
              </div>

              <div className="mb-6">
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/50">
                  Build your journey
                </p>
                <p className="mt-2 text-xl font-semibold text-white">
                  What should Pune sound like today?
                </p>
              </div>

              {/* Destination */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                  Where are you going?
                </label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
                >
                  <option className="bg-zinc-900">College</option>
                  <option className="bg-zinc-900">Office</option>
                  <option className="bg-zinc-900">Home</option>
                  <option className="bg-zinc-900">Cafe</option>
                  <option className="bg-zinc-900">City</option>
                  <option className="bg-zinc-900">Travel</option>
                </select>
              </div>

              {/* Weather */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                  Weather
                </label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
                >
                  <option className="bg-zinc-900">Sunny</option>
                  <option className="bg-zinc-900">Rainy</option>
                  <option className="bg-zinc-900">Cloudy</option>
                  <option className="bg-zinc-900">Cold</option>
                </select>
              </div>

              {/* Time */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                  Time
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
                >
                  <option className="bg-zinc-900">Morning</option>
                  <option className="bg-zinc-900">Afternoon</option>
                  <option className="bg-zinc-900">Evening</option>
                  <option className="bg-zinc-900">Night</option>
                </select>
              </div>

              {/* Vibe */}
              <div className="mb-6">
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                  Your vibe
                </label>
                <select
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
                >
                  <option className="bg-zinc-900">Chill</option>
                  <option className="bg-zinc-900">Energetic</option>
                  <option className="bg-zinc-900">Happy</option>
                  <option className="bg-zinc-900">Romantic</option>
                  <option className="bg-zinc-900">Focus</option>
                  <option className="bg-zinc-900">Nostalgic</option>
                </select>
              </div>

              {/* Button */}
              <button
                onClick={createJourney}
                className="group w-full rounded-2xl bg-white px-5 py-4 font-bold text-black transition-all duration-300 hover:scale-[1.02] hover:bg-white/90 active:scale-[0.98]"
              >
                <span className="flex items-center justify-center gap-3">
                  CREATE MY JOURNEY
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </button>

            </div>
          )}

          <p className="mt-5 text-center text-xs text-white/45">
            Powered by Spotify • Made for Pune journeys
          </p>

        </div>
      </div>
    </main>
  );
}