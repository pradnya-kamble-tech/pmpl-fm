"use client";

import { useState, useEffect } from "react";
import YouTube, { YouTubeProps, YouTubePlayer as YTPlayer } from "react-youtube";
import type { PMPLPlaylist } from "@/lib/music-context";

export default function YouTubePlayerComponent({ playlist }: { playlist: PMPLPlaylist }) {
    const [ytPlayer, setYtPlayer] = useState<YTPlayer | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Track metadata
    const [title, setTitle] = useState("Pune Soundtrack...");
    const [author, setAuthor] = useState("Punekar FM");
    const [videoId, setVideoId] = useState("");

    // Seek tracking
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // Sync progress
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && ytPlayer) {
            interval = setInterval(async () => {
                const current = await ytPlayer.getCurrentTime();
                const total = await ytPlayer.getDuration();
                setCurrentTime(current || 0);
                setDuration(total || 0);
                setProgress((current / total) * 100 || 0);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isPlaying, ytPlayer]);

    const opts: YouTubeProps['opts'] = {
        height: '48',
        width: '48',
        playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            ...(playlist.videoIds ? {
                playlist: playlist.videoIds.join(',')
            } : {
                listType: 'playlist',
                list: playlist.id
            })
        },
    };

    const onReady: YouTubeProps['onReady'] = (event) => {
        setYtPlayer(event.target);
    };

    const onStateChange: YouTubeProps['onStateChange'] = (event) => {
        const state = event.data;

        if (state === 1) {
            setIsPlaying(true);

            const data = event.target.getVideoData();

            if (data?.title) setTitle(data.title);
            if (data?.author) setAuthor(data.author);
            if (data?.video_id) {
                setVideoId(data.video_id);
            }

            const duration = event.target.getDuration();

            if (typeof duration === "number" && duration > 0) {
                setDuration(duration);
            }
        }

        if (state === 2) {
            setIsPlaying(false);
        }

        if (state === 0) {
            setIsPlaying(false);
        }
    };

    const togglePlay = () => {
        if (!ytPlayer) return;
        if (isPlaying) {
            ytPlayer.pauseVideo();
        } else {
            ytPlayer.playVideo();
        }
    };

    const nextTrack = () => {
        if (ytPlayer) ytPlayer.nextVideo();
    };

    const prevTrack = () => {
        if (ytPlayer) ytPlayer.previousVideo();
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        if (ytPlayer && duration) {
            const seekTime = (value / 100) * duration;
            ytPlayer.seekTo(seekTime, true);
            setProgress(value);
        }
    };

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    // Make the iframe completely visible inside a 48x48 square
    return (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[520px] rounded-[16px] border border-white/10 bg-black/60 p-3 shadow-2xl backdrop-blur-xl z-50 animate-slide-up">
            <div className="flex items-center gap-4 h-full w-full">

                {/* Left: 48x48 Thumbnail containing exact YouTube IFrame */}
                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-black">
                    <YouTube
                        videoId={playlist.videoIds ? playlist.videoIds[0] : undefined}
                        opts={opts}
                        onReady={onReady}
                        onStateChange={onStateChange}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </div>

                {/* Center: Info */}
                <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">{title}</h3>

                        {/* Tiny equalizer animation */}
                        {isPlaying ? (
                            <div className="flex items-end gap-[2px] h-3 ml-1" aria-label="Music playing">
                                <span className="w-[2.5px] h-2 bg-white animate-pmplBar1 rounded-full" />
                                <span className="w-[2.5px] h-3 bg-white animate-pmplBar2 rounded-full" />
                                <span className="w-[2.5px] h-1.5 bg-white animate-pmplBar3 rounded-full" />
                                <span className="w-[2.5px] h-2.5 bg-white animate-pmplBar4 rounded-full" />
                            </div>
                        ) : (
                            <span className="text-white/40 text-[10px] ml-1 tracking-[0.3em]">• • •</span>
                        )}
                    </div>
                    <p className="text-xs text-white/50 truncate w-full mt-0.5">{author}</p>

                    {/* Very thin progress bar */}
                    <div className="w-full mt-1 flex items-center gap-2">
                        <span className="text-[9px] text-white/40">{formatTime(currentTime)}</span>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="0.1"
                            value={progress}
                            onChange={handleSeek}
                            className="flex-1 h-[2px] cursor-pointer accent-white bg-white/20 appearance-none rounded-full"
                        />
                        <span className="text-[9px] text-white/40">{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Right: Controls */}
                <div className="flex items-center gap-4 flex-shrink-0 mr-1 pl-2">
                    <button onClick={prevTrack} className="text-white/60 hover:text-white transition active:scale-90">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="19 20 9 12 19 4 19 20"></polygon>
                            <line x1="5" y1="19" x2="5" y2="5"></line>
                        </svg>
                    </button>

                    <button onClick={togglePlay} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                        {isPlaying ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                                <rect x="14" y="4" width="4" height="16" rx="1"></rect>
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                        )}
                    </button>

                    <button onClick={nextTrack} className="text-white/60 hover:text-white transition active:scale-90">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="5 4 15 12 5 20 5 4"></polygon>
                            <line x1="19" y1="5" x2="19" y2="19"></line>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
