"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DESTINATIONS = ["College", "Office", "Home", "Market", "Station", "Long Ride", "Exploring Pune"];
const WEATHERS = ["Sunny", "Rainy", "Cloudy", "Cold", "Hot"];
const TIMES = ["Morning", "Afternoon", "Evening", "Night"];
const VIBES = ["Chill", "Energetic", "Nostalgic", "Romantic", "Focus", "Road Trip"];

export default function JourneyForm() {
  const router = useRouter();

  const [destination, setDestination] = useState(DESTINATIONS[0]);
  const [weather, setWeather] = useState(WEATHERS[0]);
  const [time, setTime] = useState(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Morning";
    if (hour >= 12 && hour < 17) return "Afternoon";
    if (hour >= 17 && hour < 20) return "Evening";
    return "Night";
  });
  const [vibe, setVibe] = useState(VIBES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      destination,
      weather,
      time,
      vibe,
    });
    router.push(`/player?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-md bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">PMPL FM</h2>
        <p className="text-white/70 italic text-sm">Tell us about your journey.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
            Destination
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full bg-black/40 text-white rounded-xl py-3 px-4 outline-none border border-white/10 focus:border-white/30 transition appearance-none"
          >
            {DESTINATIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-neutral-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
            Weather
          </label>
          <select
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            className="w-full bg-black/40 text-white rounded-xl py-3 px-4 outline-none border border-white/10 focus:border-white/30 transition appearance-none"
          >
            {WEATHERS.map((opt) => (
              <option key={opt} value={opt} className="bg-neutral-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
            Time
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-black/40 text-white rounded-xl py-3 px-4 outline-none border border-white/10 focus:border-white/30 transition appearance-none"
          >
            {TIMES.map((opt) => (
              <option key={opt} value={opt} className="bg-neutral-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
            Vibe
          </label>
          <select
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            className="w-full bg-black/40 text-white rounded-xl py-3 px-4 outline-none border border-white/10 focus:border-white/30 transition appearance-none"
          >
            {VIBES.map((opt) => (
              <option key={opt} value={opt} className="bg-neutral-900">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition duration-300 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transform hover:-translate-y-1"
        >
          CREATE MY FM &rarr;
        </button>
      </form>
    </div>
  );
}
