"use client";

import { useEffect, useRef, useState } from "react";
import { getAccessToken, getValidToken } from "./spotify-token";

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

export default function useSpotifyPlayer() {
    const [state, setState] = useState<PlayerState>({
        isReady: false,
        deviceId: null,
        isPlaying: false,
        currentTrack: null,
        position: 0,
        duration: 0,
        error: null,
    });

    const playerRef = useRef<any>(null);
    const initializedRef = useRef(false);

    useEffect(() => {
        if (initializedRef.current) return;

        const token = getAccessToken();

        if (!token) {
            setState((s) => ({
                ...s,
                error: "Not authenticated with Spotify",
            }));
            return;
        }

        initializedRef.current = true;

        const initializePlayer = () => {
            if (!window.Spotify || playerRef.current) {
                return;
            }

            const player =
                new window.Spotify.Player({
                    name: "PMPL FM",
                    getOAuthToken: async (
                        cb: (token: string) => void
                    ) => {
                        try {
                            const accessToken = await getValidToken();
                            cb(accessToken);
                        } catch {
                            setState((s) => ({
                                ...s,
                                error:
                                    "Spotify session expired. Please reconnect Spotify.",
                            }));
                        }
                    },
                    volume: 0.8,
                });

            playerRef.current = player;

            player.addListener(
                "initialization_error",
                ({ message }: any) => {
                    console.error(
                        "Spotify initialization error:",
                        message
                    );

                    setState((s) => ({
                        ...s,
                        error:
                            "Spotify could not initialize the browser player.",
                    }));
                }
            );

            player.addListener(
                "authentication_error",
                ({ message }: any) => {
                    console.error(
                        "Spotify authentication error:",
                        message
                    );

                    setState((s) => ({
                        ...s,
                        error:
                            "Spotify authentication failed. Please reconnect Spotify.",
                    }));
                }
            );

            player.addListener(
                "account_error",
                ({ message }: any) => {
                    console.error(
                        "Spotify account error:",
                        message
                    );

                    setState((s) => ({
                        ...s,
                        error:
                            "Spotify Premium is required for PMPL FM.",
                    }));
                }
            );

            player.addListener(
                "playback_error",
                ({ message }: any) => {
                    console.warn(
                        "Spotify playback warning:",
                        message
                    );
                }
            );

            player.addListener(
                "player_state_changed",
                (stateObj: any) => {
                    if (!stateObj) return;

                    const current =
                        stateObj.track_window
                            ?.current_track;

                    setState((s) => ({
                        ...s,
                        isPlaying:
                            !stateObj.paused,
                        position:
                            stateObj.position || 0,
                        duration:
                            stateObj.duration || 0,
                        currentTrack: current
                            ? {
                                id: current.id,
                                name: current.name,
                                artist:
                                    current.artists
                                        ?.map(
                                            (a: any) =>
                                                a.name
                                        )
                                        .join(", ") ||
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
                    }));
                }
            );

            player.addListener(
                "ready",
                ({ device_id }: any) => {
                    console.log(
                        "🎵 PMPL FM Spotify device ready:",
                        device_id
                    );

                    setState((s) => ({
                        ...s,
                        isReady: true,
                        deviceId: device_id,
                        error: null,
                    }));
                }
            );

            player.addListener(
                "not_ready",
                ({ device_id }: any) => {
                    console.warn(
                        "Spotify device offline:",
                        device_id
                    );

                    setState((s) => ({
                        ...s,
                        isReady: false,
                        deviceId: null,
                    }));
                }
            );

            player.connect().then(
                (success: boolean) => {
                    console.log(
                        "Spotify player connection:",
                        success
                    );

                    if (!success) {
                        setState((s) => ({
                            ...s,
                            error:
                                "Could not connect to Spotify player.",
                        }));
                    }
                }
            );
        };

        if (window.Spotify) {
            initializePlayer();
        } else {
            window.onSpotifyWebPlaybackSDKReady =
                initializePlayer;

            const existingScript =
                document.querySelector(
                    'script[src="https://sdk.scdn.co/spotify-player.js"]'
                );

            if (!existingScript) {
                const script =
                    document.createElement("script");

                script.src =
                    "https://sdk.scdn.co/spotify-player.js";

                script.async = true;

                document.body.appendChild(script);
            }
        }

        return () => {
            if (playerRef.current) {
                playerRef.current.disconnect();
                playerRef.current = null;
            }

            window.onSpotifyWebPlaybackSDKReady =
                undefined;

            initializedRef.current = false;
        };
    }, []);

    const togglePlay = async () => {
        if (!playerRef.current) return;

        try {
            await playerRef.current.togglePlay();
        } catch (error) {
            console.warn(
                "Unable to toggle playback:",
                error
            );
        }
    };

    const nextTrack = async () => {
        if (!playerRef.current) return;

        try {
            await playerRef.current.nextTrack();
        } catch (error) {
            console.warn(
                "Unable to play next track:",
                error
            );
        }
    };

    const previousTrack = async () => {
        if (!playerRef.current) return;

        try {
            await playerRef.current.previousTrack();
        } catch (error) {
            console.warn(
                "Unable to play previous track:",
                error
            );
        }
    };

    const seek = async (
        positionMs: number
    ) => {
        if (!playerRef.current) return;

        try {
            await playerRef.current.seek(
                positionMs
            );
        } catch (error) {
            console.warn(
                "Unable to seek playback:",
                error
            );
        }
    };

    return {
        state,
        actions: {
            togglePlay,
            nextTrack,
            previousTrack,
            seek,
        },
    };
}