"use client";

import { useState } from "react";

import {
  createSpotifyAuthUrl,
} from "@/lib/spotify-auth";

export default function SpotifyConnectButton() {
  const [loading, setLoading] =
    useState(false);

  const connectSpotify =
    async () => {
      try {
        setLoading(true);

        const authUrl =
          await createSpotifyAuthUrl();

        window.location.assign(
          authUrl
        );
      } catch (error) {
        console.error(
          "Spotify authorization error:",
          error
        );

        setLoading(false);

        alert(
          error instanceof Error
            ? error.message
            : "Unable to connect to Spotify."
        );
      }
    };

  return (
    <button
      type="button"
      onClick={connectSpotify}
      disabled={loading}
      className="w-full rounded-2xl bg-white px-5 py-4 font-bold text-black transition-all duration-300 hover:scale-[1.02] hover:bg-white/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading
        ? "CONNECTING TO SPOTIFY..."
        : "🎵 CONNECT SPOTIFY"}
    </button>
  );
}