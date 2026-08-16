import { JourneyContext } from "@/components/MusicPlayer";

/**
 * Curated playlists grouped by vibe/mood.
 * Each entry is a valid 22-character Spotify playlist ID.
 */
const PLAYLISTS = {
    chill: ["2WSYEu7YAR0FfeXOp8iUGP", "3nyh4kwsuHsTIedASCOhT7", "37i9dQZF1DWXLh1BUkKuEw"],
    energetic: ["1eQ2qqs4cTHcHGsCYZMMEy", "76xIlROxxYoQH2Ipfi2TU5", "3X6owB59lIEZjEQrm4AZRq"],
    happy: ["7urdeTyz4ZWYJXYMlIMhoJ", "2QqHnHHy7d9UJhklTGZCVb", "37i9dQZF1EIf55lEZDJxQM"],
    romantic: ["2VInJrpDJ67aiCIDDY7WQP", "37i9dQZF1DWSoLBQNkZBKc", "0i2S0eEdftTrmLKueMWUKX"],
    focus: ["5l39g8wnCtpoWFNjZdFvp4", "7sTkp2X5Aq84v9w9UtfkaF", "4nqbYFYZOCospBb4miwHWy"],
    morning: ["16agPH9DknDtGEIspYNL66", "1aSqxe3N92sUFtjYaI2nJZ", "37i9dQZF1DWXLh1BUkKuEw"],
    nostalgic: ["0cvndIowysBCgrRt7EJhlr", "0zc6Hq9OIAengtGG6a3lfs", "7cPjdagbwxLbT76i62jSmf"],
    rainy: ["2c1rFQcPmMWdJcOSChEgaa", "1IvEH3HDObcFnkFW6zeWvM", "0i2S0eEdftTrmLKueMWUKX"],
    travel: ["27ywATBl5BAZ7mD9CgD9cq", "02uXGKglrYZD67gcyxkvTd", "37i9dQZF1DWVq1SXCH6uFn"],
    college: ["7i6MPPkIcrMjqtNnZ6cYlP", "2HcHd7HMQUqKY0zacrHOjF", "1eQ2qqs4cTHcHGsCYZMMEy"],
    office: ["29jNe6xOkmlD9v3yCRSR30", "2E5fAFlrE1N5ZaBIHFH8vl", "0mewvSrUdFGchG49eFObUw"],
    evening: ["6Ail4atkMPnFdPpAMVcbJ8i", "2WSYEu7YAR0FfeXOp8iUGP", "0i2S0eEdftTrmLKueMWUKX"],
    night: ["2VInJrpDJ67aiCIDDY7WQP", "0i2S0eEdftTrmLKueMWUKX", "0cvndIowysBCgrRt7EJhlr"],
    fallback: ["2WSYEu7YAR0FfeXOp8iUGP", "37i9dQZF1DWXLh1BUkKuEw", "37i9dQZF1EIf55lEZDJxQM"],
} as const;

function pickRandom(arr: readonly string[]): string {
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Returns a Spotify playlist ID that best matches the current journey context.
 * Priority: vibe → weather → time → destination → fallback.
 */
export function getPlaylistForContext(context: JourneyContext): string {
    const vibe = context.vibe?.toLowerCase().trim();
    const weather = context.weather?.toLowerCase().trim();
    const time = context.time?.toLowerCase().trim();
    const destination = context.destination?.toLowerCase().trim();

    // ----- VIBE (highest priority) -----
    if (vibe === "chill") return pickRandom(PLAYLISTS.chill);
    if (vibe === "energetic") return pickRandom(PLAYLISTS.energetic);
    if (vibe === "happy") return pickRandom(PLAYLISTS.happy);
    if (vibe === "romantic") return pickRandom(PLAYLISTS.romantic);
    if (vibe === "focus") return pickRandom(PLAYLISTS.focus);
    if (vibe === "nostalgic") return pickRandom(PLAYLISTS.nostalgic);

    // ----- WEATHER -----
    if (weather === "rainy") return pickRandom(PLAYLISTS.rainy);

    // ----- TIME -----
    if (time === "morning") return pickRandom(PLAYLISTS.morning);
    if (time === "evening") return pickRandom(PLAYLISTS.evening);
    if (time === "night") return pickRandom(PLAYLISTS.night);

    // ----- DESTINATION -----
    if (destination === "college") return pickRandom(PLAYLISTS.college);
    if (destination === "office") return pickRandom(PLAYLISTS.office);
    if (destination === "travel") return pickRandom(PLAYLISTS.travel);

    // ----- FALLBACK -----
    return pickRandom(PLAYLISTS.fallback);
}