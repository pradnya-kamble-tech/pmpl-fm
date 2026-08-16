"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getValidSpotifyAccessToken,
  refreshSpotifyAccessToken,
} from "./spotify-auth";

declare global {
  interface Window {
    Spotify: any;
    onSpotifyWebPlaybackSDKReady?: () => void;
  }
}

interface PlayerState {
  isReady: boolean;
  deviceId: string | null;
  isPlaying: boolean;
  currentTrack: any | null;
  position: number;
  duration: number;
  error: string | null;
}

let spotifySdkPromise:
  | Promise<void>
  | null = null;

function loadSpotifySDK(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error(
        "Spotify SDK is browser-only."
      )
    );
  }

  if (window.Spotify) {
    return Promise.resolve();
  }

  if (spotifySdkPromise) {
    return spotifySdkPromise;
  }

  spotifySdkPromise =
    new Promise(
      (
        resolve,
        reject
      ) => {
        const existingScript =
          document.querySelector(
            'script[src="https://sdk.scdn.co/spotify-player.js"]'
          );

        const previousCallback =
          window.onSpotifyWebPlaybackSDKReady;

        window.onSpotifyWebPlaybackSDKReady =
          () => {
            previousCallback?.();
            resolve();
          };

        if (existingScript) {
          return;
        }

        const script =
          document.createElement(
            "script"
          );

        script.src =
          "https://sdk.scdn.co/spotify-player.js";

        script.async = true;

        script.onerror = () => {
          reject(
            new Error(
              "Could not load Spotify Web Playback SDK."
            )
          );
        };

        document.body.appendChild(
          script
        );
      }
    );

  return spotifySdkPromise;
}

export default function useSpotifyPlayer() {
  const [state, setState] =
    useState<PlayerState>({
      isReady: false,
      deviceId: null,
      isPlaying: false,
      currentTrack: null,
      position: 0,
      duration: 0,
      error: null,
    });

  const playerRef =
    useRef<any>(null);

  const cancelledRef =
    useRef(false);

  const refreshAttemptRef =
    useRef(false);

  useEffect(() => {
    cancelledRef.current =
      false;

    async function initialize() {
      try {
        /*
         * This also refreshes an expired
         * access token automatically.
         */
        await getValidSpotifyAccessToken();

        if (
          cancelledRef.current
        ) {
          return;
        }

        await loadSpotifySDK();

        if (
          cancelledRef.current ||
          !window.Spotify
        ) {
          return;
        }

        if (playerRef.current) {
          return;
        }

        const player =
          new window.Spotify.Player({
            name: "PMPL FM",

            getOAuthToken: async (
              callback: (
                token: string
              ) => void
            ) => {
              try {
                const token =
                  await getValidSpotifyAccessToken();

                callback(token);
              } catch (error) {
                console.error(
                  "Spotify token error:",
                  error
                );

                callback("");
              }
            },

            volume: 0.8,

            enableMediaSession: true,
          });

        playerRef.current =
          player;

        player.addListener(
          "initialization_error",
          ({
            message,
          }: any) => {
            console.error(
              "Spotify initialization error:",
              message
            );

            setState(
              (current) => ({
                ...current,
                error:
                  `Spotify initialization error: ${message}`,
              })
            );
          }
        );

        player.addListener(
          "authentication_error",
          async ({
            message,
          }: any) => {
            console.error(
              "Spotify authentication error:",
              message
            );

            /*
             * One automatic refresh attempt.
             */
            if (
              !refreshAttemptRef.current
            ) {
              refreshAttemptRef.current =
                true;

              try {
                await refreshSpotifyAccessToken();

                await player.disconnect();

                await player.connect();

                setState(
                  (current) => ({
                    ...current,
                    error: null,
                  })
                );

                return;
              } catch (error) {
                console.error(
                  "Spotify token refresh failed:",
                  error
                );
              }
            }

            setState(
              (current) => ({
                ...current,
                error:
                  "Spotify authentication failed. Please reconnect Spotify.",
              })
            );
          }
        );

        player.addListener(
          "account_error",
          ({
            message,
          }: any) => {
            console.error(
              "Spotify account error:",
              message
            );

            setState(
              (current) => ({
                ...current,
                error:
                  "Spotify Premium is required for PMPL FM playback.",
              })
            );
          }
        );

        player.addListener(
          "playback_error",
          ({
            message,
          }: any) => {
            console.warn(
              "Spotify playback error:",
              message
            );
          }
        );

        player.addListener(
          "autoplay_failed",
          () => {
            console.warn(
              "Spotify autoplay was blocked by the browser."
            );
          }
        );

        player.addListener(
          "player_state_changed",
          (
            spotifyState: any
          ) => {
            if (!spotifyState) {
              return;
            }

            const current =
              spotifyState
                .track_window
                ?.current_track;

            setState(
              (previous) => ({
                ...previous,

                isPlaying:
                  !spotifyState.paused,

                position:
                  spotifyState.position ||
                  0,

                duration:
                  spotifyState.duration ||
                  0,

                currentTrack:
                  current
                    ? {
                        id:
                          current.id,

                        uri:
                          current.uri,

                        name:
                          current.name,

                        artist:
                          current.artists
                            ?.map(
                              (
                                artist: any
                              ) =>
                                artist.name
                            )
                            .join(
                              ", "
                            ) ||
                          "Unknown Artist",

                        albumArt:
                          current.album
                            ?.images?.[0]
                            ?.url ||
                          "/assets/images/wallpaper.jpg",

                        durationMs:
                          current.duration_ms ||
                          0,
                      }
                    : null,
              })
            );
          }
        );

        player.addListener(
          "ready",
          ({
            device_id,
          }: any) => {
            console.log(
              "🎵 PMPL FM Spotify device ready:",
              device_id
            );

            setState(
              (current) => ({
                ...current,

                isReady: true,

                deviceId:
                  device_id,

                error: null,
              })
            );
          }
        );

        player.addListener(
          "not_ready",
          ({
            device_id,
          }: any) => {
            console.warn(
              "Spotify device went offline:",
              device_id
            );

            setState(
              (current) => ({
                ...current,

                isReady: false,

                deviceId: null,
              })
            );
          }
        );

        const connected =
          await player.connect();

        if (!connected) {
          setState(
            (current) => ({
              ...current,

              error:
                "Could not connect to Spotify player.",
            })
          );
        }
      } catch (error) {
        console.error(
          "Spotify player initialization failed:",
          error
        );

        setState(
          (current) => ({
            ...current,

            error:
              error instanceof Error
                ? error.message
                : "Spotify authentication failed. Please reconnect Spotify.",
          })
        );
      }
    }

    initialize();

    return () => {
      cancelledRef.current =
        true;

      if (playerRef.current) {
        playerRef.current.disconnect();

        playerRef.current =
          null;
      }
    };
  }, []);

  const activateElement =
    async () => {
      if (
        !playerRef.current
      ) {
        return;
      }

      try {
        await playerRef.current.activateElement();
      } catch (error) {
        console.warn(
          "Spotify activateElement failed:",
          error
        );
      }
    };

  const togglePlay =
    async () => {
      if (
        !playerRef.current
      ) {
        return;
      }

      try {
        await playerRef.current.togglePlay();
      } catch (error) {
        console.warn(
          "Spotify toggle play failed:",
          error
        );
      }
    };

  const nextTrack =
    async () => {
      if (
        !playerRef.current ||
        !state.isReady
      ) {
        return;
      }

      try {
        await playerRef.current.nextTrack();
      } catch (error) {
        console.warn(
          "Spotify next track failed:",
          error
        );
      }
    };

  const previousTrack =
    async () => {
      if (
        !playerRef.current ||
        !state.isReady
      ) {
        return;
      }

      try {
        await playerRef.current.previousTrack();
      } catch (error) {
        console.warn(
          "Spotify previous track failed:",
          error
        );
      }
    };

  const seek =
    async (
      positionMs: number
    ) => {
      if (
        !playerRef.current ||
        !state.isReady
      ) {
        return;
      }

      try {
        await playerRef.current.seek(
          positionMs
        );
      } catch (error) {
        console.warn(
          "Spotify seek failed:",
          error
        );
      }
    };

  return {
    state,

    actions: {
      activateElement,
      togglePlay,
      nextTrack,
      previousTrack,
      seek,
    },
  };
}