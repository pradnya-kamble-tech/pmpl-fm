import type { JourneyContext } from "@/components/MusicPlayer";

export interface PMPLPlaylist {
  id?: string;
  videoIds?: string[];
  name: string;
}

// Utility to randomly select a source from the provided pool
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// New mood-based configuration matching the exact requested sources
const SOURCES = {
  romantic: [
    { id: "RDOo5tqEWm-jM", name: "Pune Romance" },
    { id: "RDVlyLyBqNvVE", name: "Pune Romance" },
    { id: "RDSPVlbJUdAOY", name: "Pune Romance" },
    { id: "RD9T-Zbxg9X_4", name: "Pune Romance" },
    { id: "RDDK_UsATwoxI", name: "Pune Romance" }
  ],
  chill: [
    { id: "RDDK_UsATwoxI", name: "Pune Chill" },
    { id: "RDmt9xg0mmt28", name: "Pune Chill" },
    { id: "RDi1o1p_DD6TU", name: "Pune Chill" }
  ],
  happy: [
    { id: "PLXVyeVgQgGOymi0MOddagfMuCOfMtjXYE", name: "Pune Joy" },
    { id: "PLrAVuwXuwYjra056LcYb8Mn2xGz1ulu63", name: "Pune Joy" },
    { id: "RDcaySD0OJJvk", name: "Pune Joy" }
  ],
  energetic: [
    { id: "RDakjdj6iHttY", name: "Pune Energy" },
    { id: "RDkl8T6tsOZJk", name: "Pune Energy" },
    { id: "RDsOhESxhibAM", name: "Pune Energy" }
  ],
  focus: [
    { id: "RDEMzBQ6yqsE0", name: "Pune Focus" },
    { id: "RDNuwSE9Qh7rw", name: "Pune Focus" },
    { id: "RDcxEv8whJhfI", name: "Pune Focus" }
  ],
  nostalgic: [
    {
      // Individual videos combined into an ad-hoc playback queue
      videoIds: ["96zqryiNR-E", "oj9j7KCCX48", "BNfAf4To73c", "6x6WMkX0_-0"],
      name: "Pune Nostalgia"
    }
  ],
  rainy: [
    { id: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP", name: "Pune Rain" },
    { id: "RDUiuVUnePfGs", name: "Pune Rain" },
    { id: "RD9T-Zbxg9X_4", name: "Pune Rain" },
    { id: "RDOo5tqEWm-jM", name: "Pune Rain" }
  ]
};

/**
 * Selects a curated YouTube playlist sequence based on the user's journey.
 */
export function getPlaylistForContext(context: JourneyContext): PMPLPlaylist {
  const vibe = context.vibe?.toLowerCase().trim();
  const weather = context.weather?.toLowerCase().trim();

  // Primary mapping - direct vibes
  if (vibe === "romantic") return pickRandom(SOURCES.romantic);
  if (vibe === "chill") return pickRandom(SOURCES.chill);
  if (vibe === "happy") return pickRandom(SOURCES.happy);
  if (vibe === "energetic") return pickRandom(SOURCES.energetic);
  if (vibe === "focus") return pickRandom(SOURCES.focus);
  if (vibe === "nostalgic" || vibe === "nostalgia") return pickRandom(SOURCES.nostalgic);

  // Fallback weather logic (for Rainy weather if mood didn't win)
  if (weather === "rainy") return pickRandom(SOURCES.rainy);

  // Final absolute fallback (Defaults to chill)
  return pickRandom(SOURCES.chill);
}