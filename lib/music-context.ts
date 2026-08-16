import type { JourneyContext } from "@/components/MusicPlayer";

export interface PMPLPlaylist {
  id: string;
  name: string;
}

const YOUTUBE_PLAYLISTS = {
  chill: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  energetic: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  happy: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  romantic: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  focus: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  nostalgic: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  rainy: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  morning: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  afternoon: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  evening: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  night: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  college: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
  office: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  home: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  cafe: "PLs9OWUC0914UQc82DJGGdiaa2Raqy92ue",
  city: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  travel: "PLs9OWUC0914WDTaldAPxydE77cfZoOlBG",
  fallback: "PLs9OWUC0914VHSiPET56FI67yRnqtLUJP",
} as const;

function getPlaylistName(playlistId: string): string {
  if (playlistId === YOUTUBE_PLAYLISTS.chill) return "Pune Chill";
  if (playlistId === YOUTUBE_PLAYLISTS.energetic) return "Pune Energy";
  return "Pune Soundtrack";
}

/**
 * Selects a curated YouTube playlist based on the user's journey.
 */
export function getPlaylistForContext(context: JourneyContext): PMPLPlaylist {
  const vibe = context.vibe?.toLowerCase().trim();
  const weather = context.weather?.toLowerCase().trim();
  const time = context.time?.toLowerCase().trim();
  const destination = context.destination?.toLowerCase().trim();

  let playlistId: string = YOUTUBE_PLAYLISTS.fallback;

  // Rough priority: Vibe -> Weather -> Time -> Destination -> Fallback
  if (vibe && vibe in YOUTUBE_PLAYLISTS) {
    playlistId = YOUTUBE_PLAYLISTS[vibe as keyof typeof YOUTUBE_PLAYLISTS];
  } else if (weather && weather in YOUTUBE_PLAYLISTS) {
    playlistId = YOUTUBE_PLAYLISTS[weather as keyof typeof YOUTUBE_PLAYLISTS];
  } else if (time && time in YOUTUBE_PLAYLISTS) {
    playlistId = YOUTUBE_PLAYLISTS[time as keyof typeof YOUTUBE_PLAYLISTS];
  } else if (destination && destination in YOUTUBE_PLAYLISTS) {
    playlistId = YOUTUBE_PLAYLISTS[destination as keyof typeof YOUTUBE_PLAYLISTS];
  }

  return {
    id: playlistId,
    name: getPlaylistName(playlistId),
  };
}