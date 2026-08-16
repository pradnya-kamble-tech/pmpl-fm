"use client";

import { useState, useEffect } from "react";

/**
 * Highly optimized, CSS-based cinematic weather overlays that transition smoothly.
 */
export default function CinematicWeather() {
    const [weather, setWeather] = useState<"particles" | "clouds" | "rain" | "snow">("particles");

    useEffect(() => {
        const cycle = ["particles", "clouds", "rain", "snow"] as const;
        let i = 0;
        const interval = setInterval(() => {
            i = (i + 1) % cycle.length;
            setWeather(cycle[i]);
        }, 12000); // Transition every 12 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <ParticlesOverlay isActive={weather === "particles"} />
            <CloudsOverlay isActive={weather === "clouds"} />
            <RainOverlay isActive={weather === "rain"} />
            <SnowOverlay isActive={weather === "snow"} />

            {/* Global animations used exclusively by these weather layers */}
            <style jsx global>{`
        @keyframes driftCloud {
          0% { transform: translateX(-15%); opacity: 0; }
          20% { opacity: 0.6; }
          80% { opacity: 0.6; }
          100% { transform: translateX(115%); opacity: 0; }
        }
        @keyframes fallSnow {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          15% { opacity: 0.8; }
          85% { opacity: 0.8; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
        </div>
    );
}

// 1. Classic PMPL Particles
function ParticlesOverlay({ isActive }: { isActive: boolean }) {
    const PARTICLES = [
        { size: 4, top: "10%", left: "8%" },
        { size: 3, top: "25%", left: "85%" },
        { size: 5, top: "55%", left: "5%" },
        { size: 3, top: "70%", left: "90%" },
        { size: 4, top: "40%", left: "92%" },
        { size: 6, top: "80%", left: "15%" },
        { size: 3, top: "18%", left: "50%" },
        { size: 4, top: "88%", left: "60%" },
    ];

    return (
        <div className={`transition-opacity duration-[3000ms] absolute inset-0 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
            {PARTICLES.map((p, i) => (
                <div
                    key={i}
                    className="absolute rounded-full bg-white/30 animate-pulse"
                    style={{ width: p.size, height: p.size, top: p.top, left: p.left, animationDuration: `${3 + i}s` }}
                />
            ))}
        </div>
    );
}

// 2. Cinematic Clouds (Soft, massive radial gradients drifting)
function CloudsOverlay({ isActive }: { isActive: boolean }) {
    return (
        <div className={`transition-opacity duration-[4000ms] absolute inset-0 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
            <div
                className="absolute top-[-10%] h-[50vh] w-[120vw] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-white/5 to-transparent blur-3xl mix-blend-screen"
                style={{ animation: "driftCloud 25s linear infinite" }}
            />
            <div
                className="absolute bottom-[10%] h-[40vh] w-[140vw] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-white/5 to-transparent blur-3xl mix-blend-screen"
                style={{ animation: "driftCloud 35s linear infinite reverse" }}
            />
        </div>
    );
}

// 3. Realistic Rain (Diagonal fast lines)
function RainOverlay({ isActive }: { isActive: boolean }) {
    const drops = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: `${(i * 21) % 100}%`,
        delay: `${(i * 0.13) % 2}s`,
        duration: `${0.45 + ((i * 11) % 50) / 100}s`,
        opacity: 0.15 + ((i * 5) % 25) / 100,
    }));

    return (
        <div className={`transition-opacity duration-[2000ms] absolute inset-0 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
            {/* We apply a dark tint internally when raining to make rain pop */}
            <div className="absolute inset-0 bg-blue-950/20 mix-blend-multiply transition-opacity duration-[3000ms]" />
            {drops.map((drop) => (
                <span
                    key={drop.id}
                    className="absolute -top-20 h-16 w-[1.5px] rotate-[15deg] bg-white/70 shadow-[0_0_5px_rgba(255,255,255,0.5)]"
                    style={{
                        left: drop.left,
                        opacity: drop.opacity,
                        animation: isActive ? "pmplRainFall var(--rain-duration) linear infinite" : "none",
                        animationDelay: drop.delay,
                        ["--rain-duration" as string]: drop.duration,
                    }}
                />
            ))}
        </div>
    );
}

// 4. Elegant Snow (Slow falling varying circles)
function SnowOverlay({ isActive }: { isActive: boolean }) {
    const flakes = Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: `${(i * 29) % 100}%`,
        delay: `${(i * 0.4) % 5}s`,
        duration: `${4 + ((i * 17) % 6)}s`,
        size: 2 + ((i * 3) % 4),
        opacity: 0.3 + ((i * 7) % 50) / 100,
    }));

    return (
        <div className={`transition-opacity duration-[3000ms] absolute inset-0 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
            {flakes.map((flake) => (
                <span
                    key={flake.id}
                    className="absolute bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                    style={{
                        left: flake.left,
                        width: flake.size,
                        height: flake.size,
                        opacity: flake.opacity,
                        animation: isActive ? "fallSnow var(--snow-duration) linear infinite" : "none",
                        animationDelay: flake.delay,
                        ["--snow-duration" as string]: flake.duration,
                    }}
                />
            ))}
        </div>
    );
}
