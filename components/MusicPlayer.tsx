"use client";

import { getPlaylistForContext } from "@/lib/music-context";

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
/* Main player — uses Spotify Embed (FREE for everyone!)                */
/* ------------------------------------------------------------------ */
export default function MusicPlayer({ context }: { context: JourneyContext }) {
    const playlistId = getPlaylistForContext(context);
    const spotifyPlaylistUrl = `https://open.spotify.com/playlist/${playlistId}`;
    const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`;
    const isRainy = context.weather?.toLowerCase() === "rainy";

    return (
        <div className="relative w-full flex flex-col items-center overflow-hidden">
            {/* Weather overlays */}
            {isRainy && <RainOverlay />}
            <FloatingNotes />

            <div className="relative z-10 w-full flex flex-col items-center">

                {/* ── Vibe badge ── */}
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 animate-slide-up">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{context.vibe} • {context.weather} • {context.time}</span>
                </div>

                {/* ── Spotify Embed Player ── */}
                <div className="w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl animate-slide-up-d1">
                    <iframe
                        src={embedUrl}
                        width="100%"
                        height="352"
                        frameBorder="0"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="rounded-2xl bg-zinc-900"
                    />
                </div>

                {/* ── Actions ── */}
                <div className="flex flex-col sm:flex-row gap-3 w-full mt-4 animate-slide-up-d2">
                    <a
                        href={spotifyPlaylistUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-shimmer flex-1 rounded-2xl py-3.5 px-5 font-bold text-black text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02]"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                        </svg>
                        Open in Spotify ↗
                    </a>

                    <button
                        onClick={() => (window.location.href = "/")}
                        className="rounded-2xl bg-white/10 py-3.5 px-5 font-semibold text-white/80 text-sm hover:bg-white/20 transition"
                    >
                        Change Vibe
                    </button>
                </div>

            </div>
        </div>
    );
}
