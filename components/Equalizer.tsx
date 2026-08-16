"use client";

interface EqualizerProps {
    isPlaying: boolean;
}

/**
 * 5-bar animated equalizer.
 * Each bar has a unique animation speed for a natural waveform feel.
 */
export default function Equalizer({ isPlaying }: EqualizerProps) {
    const baseClass = "rounded-full w-[5px] origin-bottom transition-all duration-300";

    if (!isPlaying) {
        return (
            <div className="flex items-end gap-[3px] h-6">
                {[8, 5, 10, 4, 7].map((h, i) => (
                    <div
                        key={i}
                        className={`${baseClass} bg-emerald-500/30`}
                        style={{ height: `${h}px` }}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="flex items-end gap-[3px] h-6">
            <div className={`${baseClass} h-full bg-emerald-400 animate-eq1`}
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
            <div className={`${baseClass} h-full bg-emerald-300 animate-eq2`}
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
            <div className={`${baseClass} h-full bg-emerald-500 animate-eq3`}
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
            <div className={`${baseClass} h-full bg-emerald-400 animate-eq4`}
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
            <div className={`${baseClass} h-full bg-emerald-300 animate-eq5`}
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
        </div>
    );
}
