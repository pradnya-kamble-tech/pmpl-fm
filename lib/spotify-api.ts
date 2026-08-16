import { JourneyContext } from "@/components/MusicPlayer";
import { getSearchQueriesForContext } from "./music-context";
import { getValidToken } from "./spotify-token";

export interface SpotifyTrack {
    id: string;
    uri: string;
    name: string;
    artist: string;
    albumArt: string;
    durationMs: number;
}

export async function getTracksForContext(
    context: JourneyContext
): Promise<SpotifyTrack[]> {
    const token = await getValidToken();

    const queries = getSearchQueriesForContext(context);

    const allTracks: SpotifyTrack[] = [];
    const seenIds = new Set<string>();

    for (const query of queries) {
        try {
            const q = encodeURIComponent(query);

            const res = await fetch(
                `https://api.spotify.com/v1/search?q=${q}&type=track&limit=10`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (res.status === 401) {
                throw new Error(
                    "Spotify session expired. Please reconnect Spotify."
                );
            }

            if (!res.ok) {
                const errorText = await res.text();

                console.warn(
                    `Spotify search failed for "${query}":`,
                    res.status,
                    errorText
                );

                continue;
            }

            const data = await res.json();

            const items = data?.tracks?.items || [];

            for (const item of items) {
                if (!item?.id) continue;

                if (item.is_playable === false) continue;

                if (seenIds.has(item.id)) continue;

                seenIds.add(item.id);

                allTracks.push({
                    id: item.id,
                    uri: item.uri,
                    name: item.name,

                    artist:
                        item.artists
                            ?.map(
                                (artist: { name: string }) =>
                                    artist.name
                            )
                            .join(", ") ||
                        "Unknown Artist",

                    albumArt:
                        item.album?.images?.[0]?.url ||
                        "/assets/images/wallpaper.jpg",

                    durationMs: item.duration_ms || 0,
                });
            }
        } catch (error) {
            if (
                error instanceof Error &&
                (error.message.includes("session expired") ||
                    error.message.includes("Not authenticated"))
            ) {
                throw error;
            }

            console.error(
                `Error searching query "${query}":`,
                error
            );
        }
    }

    if (allTracks.length === 0) {
        throw new Error(
            "No songs found for this Pune vibe. Try another vibe."
        );
    }

    // Keep the playlist varied without creating an excessively large queue.
    return allTracks
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);
}

export async function playTracksOnDevice(
    deviceId: string,
    uris: string[]
) {
    const token = await getValidToken();

    if (!deviceId) {
        throw new Error(
            "Spotify player device is not ready."
        );
    }

    if (!uris.length) {
        throw new Error(
            "No songs were found for this journey."
        );
    }

    /*
     * IMPORTANT:
     * Transfer Spotify playback to the PMPL FM
     * browser player before starting the queue.
     */
    const transferResponse = await fetch(
        "https://api.spotify.com/v1/me/player",
        {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
                device_ids: [deviceId],
                play: false,
            }),
        }
    );

    if (
        !transferResponse.ok &&
        transferResponse.status !== 204
    ) {
        const errorText =
            await transferResponse.text();

        console.error(
            "Spotify device transfer failed:",
            transferResponse.status,
            errorText
        );

        throw new Error(
            "Could not connect PMPL FM to Spotify playback."
        );
    }

    /*
     * Small delay gives Spotify time to register
     * the browser player as the active device.
     */
    await new Promise((resolve) =>
        setTimeout(resolve, 500)
    );

    /*
     * Start the selected tracks.
     */
    const response = await fetch(
        `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(
            deviceId
        )}`,
        {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
                uris,
            }),
        }
    );

    if (response.status === 401) {
        throw new Error(
            "Spotify session expired. Please reconnect Spotify."
        );
    }

    if (response.status === 403) {
        throw new Error(
            "Spotify blocked playback. A Spotify Premium account is required."
        );
    }

    if (!response.ok) {
        const errorText =
            await response.text();

        console.error(
            "Spotify playback failed:",
            response.status,
            errorText
        );

        throw new Error(
            `Spotify playback failed (${response.status}).`
        );
    }

    console.log(
        "🎵 PMPL FM playback started successfully."
    );
}