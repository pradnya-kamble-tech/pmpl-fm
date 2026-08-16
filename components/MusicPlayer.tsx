"use client";

import { useEffect, useState } from "react";
import Equalizer from "./Equalizer";
import { getTracksForContext, playTracksOnDevice } from "@/lib/spotify-api";
import useSpotifyPlayer from "@/lib/spotify-player";

export interface JourneyContext {
    destination: string;
    weather: string;
    time: string;
    vibe: string;
}

export default function MusicPlayer({ context }: { context: JourneyContext }) {
    const { state: playerState, actions } = useSpotifyPlayer();

    const [isSearching, setIsSearching] = useState(false);
    const [autoplayBlocked, setAutoplayBlocked] = useState(true);
    const [hasStarted, setHasStarted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Derive display values from state
    const isPlaying = playerState.isPlaying;
    const currentTrack = playerState.currentTrack;
    const isReady = playerState.isReady;

    const handleStartJourney = async () => {
        setAutoplayBlocked(false);
        setHasStarted(true);

        if (playerState.deviceId) {
            startContextPlayback(playerState.deviceId);
        }
    };

    // When device ID becomes ready, if we already clicked start, play tracks
    useEffect(() => {
        if (playerState.deviceId && hasStarted && !currentTrack && !isSearching) {
            startContextPlayback(playerState.deviceId);
        }
    }, [playerState.deviceId, hasStarted]);

    const startContextPlayback = async (deviceId: string) => {
        try {
            setIsSearching(true);
            setErrorMessage(null);

            const tracks = await getTracksForContext(context);

            if (tracks.length === 0) {
                setErrorMessage("We couldn't find the perfect soundtrack. Try another vibe.");
                setIsSearching(false);
                return;
            }

            await playTracksOnDevice(deviceId, tracks.map(t => t.uri));
            setIsSearching(false);
        } catch (err: any) {
            console.error(err);
            setErrorMessage(err.message || "Failed to start playback. Check if Spotify Premium is active.");
            setIsSearching(false);
        }
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const m = Math.floor(totalSeconds / 60);
        const s = Math.floor(totalSeconds % 60);
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    const isAuthError = (msg: string | null) =>
        !!msg && (msg.toLowerCase().includes("auth") || msg.toLowerCase().includes("session") || msg.toLowerCase().includes("not authenticated"));

    if (playerState.error) {
        return (
            <div className="w-full bg-black/60 backdrop-blur-md rounded-3xl p-8 border border-red-500/30 text-center">
                <p className="text-red-400 mb-4">{playerState.error}</p>
                {isAuthError(playerState.error) ? (
                    <button
                        onClick={() => window.location.href = "/"}
                        className="px-6 py-3 bg-[#1DB954] hover:bg-[#1ed760] rounded-full text-black font-bold text-sm"
                    >
                        Connect Spotify
                    </button>
                ) : (
                    <button
                        onClick={() => window.location.href = "/"}
                        className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm"
                    >
                        Return Home
                    </button>
                )}
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="w-full bg-black/60 backdrop-blur-md rounded-3xl p-8 border border-red-500/30 text-center">
                <p className="text-red-400 mb-4">{errorMessage}</p>
                {isAuthError(errorMessage) ? (
                    <button
                        onClick={() => window.location.href = "/"}
                        className="px-6 py-3 bg-[#1DB954] hover:bg-[#1ed760] rounded-full text-black font-bold text-sm"
                    >
                        Connect Spotify
                    </button>
                ) : (
                    <button
                        onClick={() => window.location.href = "/"}
                        className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm"
                    >
                        Change Vibe
                    </button>
                )}
            </div>
        );
    }

    // Handle Autoplay Block UI
    if (autoplayBlocked) {
        return (
            <div className="w-full flex flex-col items-center justify-center py-10">
                {!isReady && <p className="text-white/50 text-sm mb-6 animate-pulse">Initializing PMPL FM Player...</p>}
                <button
                    onClick={handleStartJourney}
                    className="group relative px-8 py-4 bg-emerald-600 rounded-full text-white font-bold text-lg tracking-wide shadow-[0_0_20px_rgba(16,185,129,0.4)] transition hover:scale-105 hover:bg-emerald-500 hover:shadow-[0_0_40px_rgba(16,185,129,0.6)]"
                >
                    START JOURNEY 🎧
                    <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-20 blur-md group-hover:opacity-40 transition" />
                </button>
            </div>
        );
    }

    if (isSearching || (hasStarted && !currentTrack)) {
        return (
            <div className="w-full flex justify-center py-10">
                <p className="text-emerald-400 text-lg animate-pulse">Curating your Pune journey...</p>
            </div>
        );
    }

    const progressPercent = playerState.duration > 0
        ? (playerState.position / playerState.duration) * 100
        : 0;

    return (
        <div className="w-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 shadow-2xl flex flex-col items-center">

            {/* Vinyl Art Container */}
            <div className={`relative mb-8 w-64 h-64 sm:w-72 sm:h-72 rounded-full overflow-hidden border-4 ${isPlaying ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-pulse-slow' : 'border-white/10'} transition-all duration-700`}>
                {/* Glow */}
                {isPlaying && (
                    <div className="absolute inset-0 bg-emerald-500 mix-blend-overlay opacity-20 animate-spin-slow z-10" />
                )}

                {/* Album Art */}
                <img
                    src={currentTrack?.albumArt || "/api/placeholder/400/400"}
                    alt="Album Art"
                    className={`w-full h-full object-cover rounded-full ${isPlaying ? 'animate-spin-slow' : ''}`}
                    style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
                />

                {/* Vinyl Center Hole */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="w-12 h-12 bg-black rounded-full border border-zinc-800 flex justify-center items-center">
                        <div className="w-2 h-2 bg-zinc-700 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Info & EQ */}
            <div className="w-full flex items-center justify-between mb-6 px-2 gap-4">
                <div className="flex-1 min-w-0">
                    <h2 className="text-2xl font-bold text-white truncate max-w-full">
                        {currentTrack?.name || "Ready to play"}
                    </h2>
                    <p className="text-white/60 truncate max-w-full">
                        {currentTrack?.artist || "PMPL FM"}
                    </p>
                </div>
                <div className="flex-shrink-0">
                    <Equalizer isPlaying={isPlaying} />
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full mb-8" onClick={(e) => {
                if (!playerState.duration) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const newPercent = clickX / rect.width;
                actions.seek(Math.floor(playerState.duration * newPercent));
            }}>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden cursor-pointer">
                    <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
                <div className="flex justify-between text-xs text-white/40 mt-2 font-mono">
                    <span>{formatTime(playerState.position)}</span>
                    <span>{formatTime(playerState.duration)}</span>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-6 w-full">
                <button className="text-white/40 hover:text-white transition">
                    {/* Placeholder for shuffle to balance UI */}
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" /></svg>
                </button>

                <button onClick={actions.previousTrack} className="text-white/60 hover:text-white transition">
                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" /></svg>
                </button>

                <button
                    onClick={actions.togglePlay}
                    className="w-16 h-16 bg-white shrink-0 rounded-full flex items-center justify-center text-black hover:scale-105 transition shadow-[0_0_15px_rgba(255,255,255,0.3)] mx-2"
                >
                    {isPlaying ? (
                        <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                    ) : (
                        <svg className="w-8 h-8 fill-current ml-1" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                    )}
                </button>

                <button onClick={actions.nextTrack} className="text-white/60 hover:text-white transition">
                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" /></svg>
                </button>

                <button className="text-white/40 hover:text-white transition" title="Queue">
                    {/* Queue icon */}
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z" /></svg>
                </button>
            </div>

        </div>
    );
}
