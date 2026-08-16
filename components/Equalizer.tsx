"use client";

interface EqualizerProps {
    isPlaying: boolean;
}

export default function Equalizer({ isPlaying }: EqualizerProps) {
    if (!isPlaying) {
        return (
            <div className="flex items-end gap-1 h-4">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-1 bg-emerald-500/40 rounded-full h-1" />
                ))}
            </div>
        );
    }

    return (
        <div className="flex items-end gap-1 h-4">
            <div className="w-1 bg-emerald-500 rounded-full h-full origin-bottom animate-wave1" />
            <div className="w-1 bg-emerald-500 rounded-full h-full origin-bottom animate-wave2" />
            <div className="w-1 bg-emerald-500 rounded-full h-full origin-bottom animate-wave3" />
            <div className="w-1 bg-emerald-500 rounded-full h-full origin-bottom animate-wave4" />
        </div>
    );
}
