"use client";

import {
  getValidSpotifyAccessToken,
  refreshSpotifyAccessToken,
} from "./spotify-auth";

async function spotifyFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  let token =
    await getValidSpotifyAccessToken();

  let response =
    await fetch(url, {
      ...options,

      headers: {
        ...(options.headers || {}),
        Authorization:
          `Bearer ${token}`,
      },
    });

  /*
   * If the current token is rejected,
   * refresh once and retry.
   */

  if (response.status === 401) {
    token =
      await refreshSpotifyAccessToken();

    response =
      await fetch(url, {
        ...options,

        headers: {
          ...(options.headers || {}),
          Authorization:
            `Bearer ${token}`,
        },
      });
  }

  return response;
}

export async function playPlaylistOnDevice(
  deviceId: string,
  playlistUri: string
): Promise<void> {
  if (!deviceId) {
    throw new Error(
      "Spotify player device is not ready."
    );
  }

  if (!playlistUri) {
    throw new Error(
      "No Spotify playlist was selected."
    );
  }

  /*
   * Transfer playback to PMPL FM.
   */
  const transferResponse =
    await spotifyFetch(
      "https://api.spotify.com/v1/me/player",
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",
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
    const text =
      await transferResponse.text();

    console.error(
      "Spotify transfer error:",
      transferResponse.status,
      text
    );

    throw new Error(
      "Could not connect PMPL FM to Spotify playback."
    );
  }

  /*
   * Give Spotify time to register
   * the browser player.
   */
  await new Promise(
    (resolve) =>
      setTimeout(resolve, 800)
  );

  /*
   * Explicitly turn shuffle OFF.
   */
  const shuffleResponse =
    await spotifyFetch(
      `https://api.spotify.com/v1/me/player/shuffle?state=false&device_id=${encodeURIComponent(
        deviceId
      )}`,
      {
        method: "PUT",
      }
    );

  if (
    !shuffleResponse.ok &&
    shuffleResponse.status !== 204
  ) {
    console.warn(
      "Could not disable Spotify shuffle:",
      shuffleResponse.status
    );
  }

  await new Promise(
    (resolve) =>
      setTimeout(resolve, 250)
  );

  /*
   * Start the actual playlist context.
   *
   * This plays the playlist itself rather than
   * searching Spotify for random matching tracks.
   */
  const response =
    await spotifyFetch(
      `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(
        deviceId
      )}`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          context_uri:
            playlistUri,

          offset: {
            position: 0,
          },

          position_ms: 0,
        }),
      }
    );

  if (
    response.status === 403
  ) {
    throw new Error(
      "Spotify blocked playback. A Spotify Premium account is required."
    );
  }

  if (
    response.status === 404
  ) {
    throw new Error(
      "This Spotify playlist is unavailable."
    );
  }

  if (!response.ok) {
    const text =
      await response.text();

    console.error(
      "Spotify playback error:",
      response.status,
      text
    );

    throw new Error(
      `Spotify playback failed (${response.status}).`
    );
  }

  console.log(
    "🎵 PMPL FM playlist playback started."
  );
}