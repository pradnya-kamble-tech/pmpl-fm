"use client";

import { useEffect, useState, useRef } from "react";
import Equalizer from "./Equalizer";
import { playContextPlaylist } from "@/lib/spotify-api";
import useSpotifyPlayer from "@/lib/spotify-player";

export interface JourneyContext {
    destination: string;
    weather: string;
    time: string;
    vibe: string;
}

/* ------------------------------------------------------------------ */
/* Rain overlay                                                         */
/* ------------------------------------------------------------------ */
function RainOverlay() {
    const drops = [
        { left: "5%", animClass: "animate-rain1", opacity: 0.35 },
        { left: "15%", animClass: "animate-rain2", opacity: 0.25 },
        { left: "25%", animClass: "animate-rain3", opacity: 0.40 },
        { left: "38%", animClass: "animate-rain4", opacity: 0.30 },
        { left: "48%", animClass: "animate-rain5", opacity: 0.35 },
        { left: "60%", animClass: "animate-rain6", opacity: 0.20 },
        { left: "72%", animClass: "animate-rain7", opacity: 0.30 },
        { left: "85%", animClass: "animate-rain8", opacity: 0.25 },
    ];
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
            {drops.map((d, i) => (
                <div
                    key={i}
                    className={`absolute top-0 w-[1.5px] rounded-full bg-sky-300 ${d.animClass}`}
                    style={{ left: d.left, height: "80px", opacity: d.opacity }}
                />
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Floating music notes                                                 */
/* ------------------------------------------------------------------ */
function FloatingNotes() {
    const notes = [
        { char: "♪", animClass: "animate-note1", left: "15%", bottom: "20%" },
        { char: "♫", animClass: "animate-note2", left: "75%", bottom: "30%" },
        { char: "♩", animClass: "animate-note3", left: "45%", bottom: "15%" },
    ];
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
            {notes.map((n, i) => (
                <span
                    key={i}
                    className={`absolute text-emerald-400 text-xl select-none ${n.animClass}`}
                    style={{ left: n.left, bottom: n.bottom, opacity: 0.5 }}
                >
                    {n.char}
                </span>
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Main player                                                          */
/* ------------------------------------------------------------------ */
export default function MusicPlayer({ context }: { context: JourneyContext }) {
    const { state: playerState, actions } = useSpotifyPlayer();

    const [isStarting, setIsStarting] = useState(false);
    const [autoplayBlocked, setAutoplayBlocked] = useState(true);
    const [hasStarted, setHasStarted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [trackKey, setTrackKey] = useState(0); // for track-in animation

    const isPlaying = playerState.isPlaying;
    const currentTrack = playerState.currentTrack;
    const isReady = playerState.isReady;
    const isRainy = context.weather?.toLowerCase() === "rainy";

    /* Track change → trigger slide-in animation */
    const prevTrackId = useRef<string | null>(null);
    useEffect(() => {
        if (currentTrack?.id && currentTrack.id !== prevTrackId.current) {
            prevTrackId.current = currentTrack.id;
            setTrackKey(k => k + 1);
        }
    }, [currentTrack?.id]);

    const handleStartJourney = async () => {
        setAutoplayBlocked(false);
        setHasStarted(true);
        if (playerState.deviceId) {
            startPlayback(playerState.deviceId);
        }
    };

    useEffect(() => {
        if (playerState.deviceId && hasStarted && !currentTrack && !isStarting) {
            startPlayback(playerState.deviceId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playerState.deviceId, hasStarted]);

    const startPlayback = async (deviceId: string) => {
        try {
            setIsStarting(true);
            setErrorMessage(null);
            await playContextPlaylist(deviceId, context);
            setIsStarting(false);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Failed to start playback.";
            console.error(err);
            setErrorMessage(msg);
            setIsStarting(false);
        }
    };

    const formatTime = (ms: number) => {
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? "0" : ""}${sec}`;
    };

    const isAuthError = (msg: string | null) =>
        !!msg && (msg.toLowerCase().includes("auth") ||
            msg.toLowerCase().includes("session") ||
            msg.toLowerCase().includes("not authenticated"));

    /* ---------- error states ---------- */
    if (playerState.error) {
        return (
            <div className="w-full rounded-3xl border border-red-500/30 bg-black/60 p-8 text-center backdrop-blur-md">
                <p className="mb-5 text-red-400">{playerState.error}</p>
                {isAuthError(playerState.error) ? (
                    <button onClick={() => (window.location.href = "/")}
                        className="rounded-full bg-[#1DB954] px-6 py-3 font-bold text-black hover:bg-[#1ed760]">
                        Connect Spotify
                    </button>
                ) : (
                    <button onClick={() => (window.location.href = "/")}
                        className="rounded-full bg-white/10 px-6 py-2 text-sm text-white hover:bg-white/20">
                        Return Home
                    </button>
                )}
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="w-full rounded-3xl border border-red-500/30 bg-black/60 p-8 text-center backdrop-blur-md">
                <p className="mb-5 text-red-400">{errorMessage}</p>
                {isAuthError(errorMessage) ? (
                    <button onClick={() => (window.location.href = "/")}
                        className="rounded-full bg-[#1DB954] px-6 py-3 font-bold text-black hover:bg-[#1ed760]">
                        Connect Spotify
                    </button>
                ) : (
                    <button onClick={() => (window.location.href = "/")}
                        className="rounded-full bg-white/10 px-6 py-2 text-sm text-white hover:bg-white/20">
                        Change Vibe
                    </button>
                )}
            </div>
        );
    }

    /* ---------- start screen ---------- */
    if (autoplayBlocked) {
        return (
            <div className="relative flex w-full flex-col items-center justify-center overflow-hidden py-10">
                {isRainy && <RainOverlay />}
                <div className="relative z-10 flex flex-col items-center gap-6">
                    {!isReady && (
                        <p className="animate-pulse text-sm text-white/50">
                            Initializing PMPL FM Player...
                        </p>
                    )}
                    <button
                        onClick={handleStartJourney}
                        className="animate-pulse-glow group relative rounded-full bg-emerald-600 px-10 py-5 text-lg font-bold tracking-wide text-white transition hover:scale-105 hover:bg-emerald-500"
                    >
                        START JOURNEY 🎧
                        <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-20 blur-md transition group-hover:opacity-40" />
                    </button>
                    <p className="text-xs text-white/40 max-w-xs text-center">
                        Plays a curated playlist matched to your vibe
                    </p>
                </div>
            </div>
        );
    }

    /* ---------- loading state ---------- */
    if (isStarting || (hasStarted && !currentTrack)) {
        return (
            <div className="relative flex w-full justify-center py-14 overflow-hidden">
                {isRainy && <RainOverlay />}
                <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="flex gap-[5px]">
                        {[0, 1, 2, 3, 4].map(i => (
                            <div key={i}
                                className="w-[5px] h-8 rounded-full bg-emerald-500 origin-bottom animate-eq1"
                                style={{ animationDelay: `${i * 0.15}s` }}
                            />
                        ))}
                    </div>
                    <p className="text-emerald-400 text-sm animate-pulse mt-2">
                        Curating your Pune journey...
                    </p>
                </div>
            </div>
        );
    }

    /* ---------- main player ---------- */
    const progressPercent = playerState.duration > 0
        ? (playerState.position / playerState.duration) * 100 : 0;

    return (
        <div className="relative w-full flex flex-col items-center overflow-hidden">
            {/* Rain and notes overlays */}
            {isRainy && <RainOverlay />}
            {isPlaying && <FloatingNotes />}

            <div className="relative z-10 w-full flex flex-col items-center">

                {/* ── Vinyl disc ── */}
                <div className={`relative mb-8 h-60 w-60 sm:h-72 sm:w-72 flex-shrink-0 rounded-full
                    ${isPlaying
                        ? "border-4 border-emerald-500/60"
                        : "border-4 border-white/10"}
                    overflow-hidden transition-all duration-700`}
                    style={isPlaying ? { boxShadow: "0 0 40px rgba(16,185,129,0.35), 0 0 80px rgba(16,185,129,0.15)" } : {}}
                >
                    {/* Glow overlay */}
                    {isPlaying && (
                        <div className="absolute inset-0 z-10 bg-emerald-500 opacity-10 mix-blend-overlay animate-spin-slow" />
                    )}

                    {/* Album art — spins when playing */}
                    <img
                        src={currentTrack?.albumArt || "/assets/images/wallpaper.jpg"}
                        alt="Album Art"
                        className={`h-full w-full object-cover rounded-full select-none
                            ${isPlaying ? "animate-spin-slow" : ""}`}
                        style={{ animationPlayState: isPlaying ? "running" : "paused" }}
                    />

                    {/* Vinyl centre */}
                    <div className="absolute inset-0 z-20 flex items-center justify-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black border border-zinc-800">
                            <div className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                        </div>
                    </div>
                </div>

                {/* ── Track info + EQ ── */}
                <div key={trackKey} className="w-full flex items-center justify-between mb-5 px-1 gap-4 animate-track-in">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-2xl font-bold text-white truncate">
                            {currentTrack?.name || "Ready to play"}
                        </h2>
                        <p className="text-white/55 truncate text-sm mt-0.5">
                            {currentTrack?.artist || "PMPL FM"}
                        </p>
                    </div>
                    <div className="flex-shrink-0 pb-1">
                        <Equalizer isPlaying={isPlaying} />
                    </div>
                </div>

                {/* ── Progress bar ── */}
                <div className="w-full mb-7 cursor-pointer" onClick={(e) => {
                    if (!playerState.duration) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    actions.seek(Math.floor(playerState.duration * ((e.clientX - rect.left) / rect.width)));
                }}>
                    <div className="relative h-1.5 w-full rounded-full bg-white/10 overflow-visible">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                        />
                        {/* Glowing head */}
                        {progressPercent > 0 && (
                            <div
                                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-emerald-400 border-2 border-white/80"
                                style={{ left: `${progressPercent}%`, boxShadow: "0 0 8px rgba(52,211,153,0.9)" }}
                            />
                        )}
                    </div>
                    <div className="mt-2 flex justify-between font-mono text-xs text-white/40">
                        <span>{formatTime(playerState.position)}</span>
                        <span>{formatTime(playerState.duration)}</span>
                    </div>
                </div>

                {/* ── Controls ── */}
                <div className="flex items-center justify-center gap-5 w-full">
                    {/* Shuffle icon (decorative) */}
                    <button className="text-white/35 hover:text-white/70 transition">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
                        </svg>
                    </button>

                    <button onClick={actions.previousTrack} className="text-white/60 hover:text-white transition">
                        <svg className="w-9 h-9 fill-current" viewBox="0 0 24 24">
                            <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                        </svg>
                    </button>

                    <button
                        onClick={actions.togglePlay}
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-95 mx-1"
                        style={{ boxShadow: "0 0 20px rgba(255,255,255,0.3)" }}
                    >
                        {isPlaying ? (
                            <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                            </svg>
                        ) : (
                            <svg className="w-8 h-8 fill-current ml-1" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        )}
                    </button>

                    <button onClick={actions.nextTrack} className="text-white/60 hover:text-white transition">
                        <svg className="w-9 h-9 fill-current" viewBox="0 0 24 24">
                            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                        </svg>
                    </button>

                    {/* Queue icon (decorative) */}
                    <button className="text-white/35 hover:text-white/70 transition">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z" />
                        </svg>
                    </button>
                </div>

            </div>
        </div>
    );
}
