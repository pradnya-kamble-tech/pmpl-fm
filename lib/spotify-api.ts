import { JourneyContext } from "@/components/MusicPlayer";
import { getPlaylistForContext } from "./music-context";
import { getValidToken } from "./spotify-token";

/**
 * Plays a curated playlist on the PMPL FM browser player using context_uri.
 * This is cleaner than individual track URIs — Spotify handles the queue.
 */
export async function playContextPlaylist(
    deviceId: string,
    context: JourneyContext
): Promise<string> {
    const token = await getValidToken();

    if (!deviceId) {
        throw new Error("Spotify player device is not ready.");
    }

    const playlistId = getPlaylistForContext(context).id || "";
    const contextUri = `spotify:playlist:${playlistId}`;

    // Transfer playback to PMPL FM browser player
    const transferResponse = await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ device_ids: [deviceId], play: false }),
    });

    if (!transferResponse.ok && transferResponse.status !== 204) {
        console.error("Spotify device transfer failed:", transferResponse.status, await transferResponse.text());
        throw new Error("Could not connect PMPL FM to Spotify playback.");
    }

    // Give Spotify time to register the device
    await new Promise((r) => setTimeout(r, 600));

    // Play the playlist from a random offset for freshness
    const offset = { position: Math.floor(Math.random() * 30) };

    const playResponse = await fetch(
        `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ context_uri: contextUri, offset }),
        }
    );

    if (playResponse.status === 401) {
        throw new Error("Spotify session expired. Please reconnect Spotify.");
    }
    if (playResponse.status === 403) {
        throw new Error("Spotify Premium is required to play music in PMPL FM.");
    }
    if (!playResponse.ok && playResponse.status !== 204) {
        const errorText = await playResponse.text();
        console.error("Spotify playback failed:", playResponse.status, errorText);
        throw new Error(`Spotify playback failed (${playResponse.status}).`);
    }

    console.log("🎵 PMPL FM playlist started:", contextUri);
    return playlistId;
}