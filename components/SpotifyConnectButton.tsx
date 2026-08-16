"use client";

import { createSpotifyAuthUrl } from "@/lib/spotify-auth";

export default function SpotifyConnectButton() {
  const connectSpotify = async () => {
    try {
      const authUrl = await createSpotifyAuthUrl();

      window.location.href = authUrl;
    } catch (error) {
      console.error("Spotify authorization error:", error);
      alert("Unable to connect to Spotify.");
    }
  };

  return (
    <button
      onClick={connectSpotify}
      className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-black shadow-lg transition hover:scale-105"
    >
      🎵 Connect Spotify
    </button>
  );
}