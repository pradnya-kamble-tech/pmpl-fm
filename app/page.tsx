"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import SpotifyConnectButton from "@/components/SpotifyConnectButton";

export default function Home() {
  const router =
    useRouter();

  const [
    destination,
    setDestination,
  ] = useState("College");

  const [
    weather,
    setWeather,
  ] = useState("Sunny");

  const [
    time,
    setTime,
  ] = useState("Morning");

  const [
    vibe,
    setVibe,
  ] = useState("Chill");

  function createJourney() {
    const accessToken =
      localStorage.getItem(
        "spotify_access_token"
      );

    const refreshToken =
      localStorage.getItem(
        "spotify_refresh_token"
      );

    if (
      !accessToken &&
      !refreshToken
    ) {
      alert(
        "Please connect Spotify first."
      );

      return;
    }

    const params =
      new URLSearchParams({
        destination,
        weather,
        time,
        vibe,
      });

    router.push(
      `/player?${params.toString()}`
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('/assets/images/wallpaper.jpg')",
          filter:
            "blur(7px)",
        }}
      />

      <div className="absolute inset-0 bg-black/45" />

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/70" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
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

          <div className="mb-4 rounded-[28px] border border-white/20 bg-black/45 p-5 shadow-2xl backdrop-blur-xl">
            <SpotifyConnectButton />
          </div>

          <div className="rounded-[28px] border border-white/20 bg-black/45 p-6 shadow-2xl backdrop-blur-xl">
            <div className="mb-6">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/50">
                Build your journey
              </p>

              <p className="mt-2 text-xl font-semibold text-white">
                What should Pune sound like today?
              </p>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Where are you going?
              </label>

              <select
                value={
                  destination
                }
                onChange={(
                  event
                ) =>
                  setDestination(
                    event.target
                      .value
                  )
                }
                className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
              >
                <option className="bg-zinc-900">
                  College
                </option>

                <option className="bg-zinc-900">
                  Office
                </option>

                <option className="bg-zinc-900">
                  Home
                </option>

                <option className="bg-zinc-900">
                  Cafe
                </option>

                <option className="bg-zinc-900">
                  City
                </option>

                <option className="bg-zinc-900">
                  Travel
                </option>
              </select>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Weather
              </label>

              <select
                value={weather}
                onChange={(
                  event
                ) =>
                  setWeather(
                    event.target
                      .value
                  )
                }
                className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
              >
                <option className="bg-zinc-900">
                  Sunny
                </option>

                <option className="bg-zinc-900">
                  Rainy
                </option>

                <option className="bg-zinc-900">
                  Cloudy
                </option>

                <option className="bg-zinc-900">
                  Cold
                </option>
              </select>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Time
              </label>

              <select
                value={time}
                onChange={(
                  event
                ) =>
                  setTime(
                    event.target
                      .value
                  )
                }
                className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
              >
                <option className="bg-zinc-900">
                  Morning
                </option>

                <option className="bg-zinc-900">
                  Afternoon
                </option>

                <option className="bg-zinc-900">
                  Evening
                </option>

                <option className="bg-zinc-900">
                  Night
                </option>
              </select>
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/60">
                Your vibe
              </label>

              <select
                value={vibe}
                onChange={(
                  event
                ) =>
                  setVibe(
                    event.target
                      .value
                  )
                }
                className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-white outline-none backdrop-blur-md"
              >
                <option className="bg-zinc-900">
                  Chill
                </option>

                <option className="bg-zinc-900">
                  Energetic
                </option>

                <option className="bg-zinc-900">
                  Happy
                </option>

                <option className="bg-zinc-900">
                  Romantic
                </option>

                <option className="bg-zinc-900">
                  Focus
                </option>

                <option className="bg-zinc-900">
                  Nostalgic
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={
                createJourney
              }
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

          <p className="mt-5 text-center text-xs text-white/45">
            Powered by Spotify • Made for Pune journeys
          </p>
        </div>
      </div>
    </main>
  );
}