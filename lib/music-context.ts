export interface JourneyContext {
    destination: string;
    weather: string;
    time: string;
    vibe: string;
  }
  
  /*
   * PMPL FM CURATED PLAYLIST SOURCE
   *
   * No Spotify search.
   * No random song search.
   * No generic Bollywood/Top 50.
   *
   * These playlists are used directly as Spotify
   * playback contexts.
   *
   * Six malformed/incomplete IDs supplied by the user
   * were intentionally excluded.
   */
  
  const PLAYLIST_IDS = [
    "2WSYEu7YAR0FfeXOp8iUGP",
    "27ywATBl5BAZ7mD9CgD9cq",
    "3nyh4kwsuHsTIedASCOhT7",
    "2HcHd7HMQUqKY0zacrHOjF",
    "1eQ2qqs4cTHcHGsCYZMMEy",
  
    "7urdeTyz4ZWYJXYMlIMhoJ",
    "29jNe6xOkmlD9v3yCRSR30",
    "02uXGKglrYZD67gcyxkvTd",
    "1IvEH3HDObcFnkFW6zeWvM",
    "2c1rFQcPmMWdJcOSChEgaa",
  
    "0i2S0eEdftTrmLKueMWUKX",
    "37i9dQZF1EIf55lEZDJxQM",
    "16agPH9DknDtGEIspYNL66",
    "1aSqxe3N92sUFtjYaI2nJZ",
    "7i6MPPkIcrMjqtNnZ6cYlP",
  
    "37i9dQZF1DWXLh1BUkKuEw",
    "0cvndIowysBCgrRt7EJhlr",
    "0zc6Hq9OIAengtGG6a3lfs",
    "7cPjdagbwxLbT76i62jSmf",
    "2VInJrpDJ67aiCIDDY7WQP",
  
    "37i9dQZF1DWSoLBQNkZBKc",
    "37i9dQZF1DWVq1SXCH6uFn",
    "5l39g8wnCtpoWFNjZdFvp4",
    "7sTkp2X5Aq84v9w9UtfkaF",
    "2E5fAFlrE1N5ZaBIHFH8vl",
  
    "0mewvSrUdFGchG49eFObUw",
    "0i2S0eEdftTrmLKueMWUKX",
    "4nqbYFYZOCospBb4miwHWy",
    "76xIlROxxYoQH2Ipfi2TU5",
    "3X6owB59lIEZjEQrm4AZRq",
  
    "2QqHnHHy7d9UJhklTGZCVb",
  ].filter(
    (id, index, array) =>
      id.length === 22 &&
      array.indexOf(id) === index
  );
  
  const VIBE_ORDER = [
    "chill",
    "energetic",
    "happy",
    "romantic",
    "focus",
    "nostalgic",
  ];
  
  const VIBE_LABELS: Record<
    string,
    string
  > = {
    chill: "Pune Chill",
    energetic: "Pune Energy",
    happy: "Pune Feel Good",
    romantic: "Pune Soft Romantic",
    focus: "Pune Focus",
    nostalgic: "Pune Nostalgia",
  };
  
  function hashString(
    value: string
  ): number {
    let hash = 0;
  
    for (
      let index = 0;
      index < value.length;
      index++
    ) {
      hash =
        (hash * 31 +
          value.charCodeAt(index)) >>>
        0;
    }
  
    return hash;
  }
  
  export function getPlaylistForContext(
    context: JourneyContext
  ) {
    const vibe =
      context.vibe
        ?.toLowerCase()
        .trim() || "chill";
  
    const vibeIndex =
      VIBE_ORDER.indexOf(vibe);
  
    const safeVibeIndex =
      vibeIndex >= 0
        ? vibeIndex
        : 0;
  
    /*
     * 30 playlists / 6 vibes = 5 playlists
     * per vibe.
     *
     * This means Chill and Romantic do not
     * randomly pull from the same pool.
     */
  
    const playlistsPerVibe = 5;
  
    const start =
      safeVibeIndex *
      playlistsPerVibe;
  
    const end =
      start + playlistsPerVibe;
  
    const vibePlaylists =
      PLAYLIST_IDS.slice(
        start,
        end
      );
  
    const seed = [
      context.destination,
      context.weather,
      context.time,
      context.vibe,
    ]
      .join("|")
      .toLowerCase();
  
    const selectedIndex =
      hashString(seed) %
      vibePlaylists.length;
  
    const id =
      vibePlaylists[selectedIndex];
  
    return {
      id,
      uri: `spotify:playlist:${id}`,
      name:
        VIBE_LABELS[vibe] ||
        "Pune Curated",
    };
  }
  
  export function getPlaylistUrl(
    playlistId: string
  ): string {
    return `https://open.spotify.com/playlist/${playlistId}`;
  }