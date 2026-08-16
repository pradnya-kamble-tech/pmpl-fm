import type { JourneyContext } from "@/components/MusicPlayer";

export interface PMPLPlaylist {
  id: string;
  name: string;
}

// These are directly assigned from the user's specific YT links so every vibe is unique.
const YOUTUBE_PLAYLISTS = {
  chill: "RDhZdtlcuIgOg",
  energetic: "RDVlyLyBqNvVE",
  happy: "RDSPVlbJUdAOY",
  romantic: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  focus: "RDItzf85sP3mM",
  nostalgic: "RDtwMWmXp9mu4",
  rainy: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  fallback: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
} as const;

function getPlaylistName(playlistId: string): string {
  if (playlistId === YOUTUBE_PLAYLISTS.chill) return "Pune Chill";
  if (playlistId === YOUTUBE_PLAYLISTS.energetic) return "Pune Energy";
  if (playlistId === YOUTUBE_PLAYLISTS.happy) return "Pune Joy";
  if (playlistId === YOUTUBE_PLAYLISTS.romantic) return "Pune Romance";
  if (playlistId === YOUTUBE_PLAYLISTS.focus) return "Pune Focus";
  if (playlistId === YOUTUBE_PLAYLISTS.nostalgic) return "Pune Nostalgia";
  if (playlistId === YOUTUBE_PLAYLISTS.rainy) return "Pune Rain";
  return "Pune Soundtrack";
}

/**
 * Selects a curated YouTube playlist based on the user's journey.
 */
export function getPlaylistForContext(context: JourneyContext): PMPLPlaylist {
  const vibe = context.vibe?.toLowerCase().trim();

  let playlistId: string = YOUTUBE_PLAYLISTS.fallback;

  // We only rely on Vibe now since we removed the rest of the form!
  if (vibe && vibe in YOUTUBE_PLAYLISTS) {
    playlistId = YOUTUBE_PLAYLISTS[vibe as keyof typeof YOUTUBE_PLAYLISTS];
  }

  return {
    id: playlistId,
    name: getPlaylistName(playlistId),
  };
}