"use client";

import { useRouter } from "next/navigation";

import { Righteous } from "next/font/google";
const righteous = Righteous({ weight: "400", subsets: ["latin"] });

/* Floating particle dots rendered purely in CSS */
const PARTICLES = [
  { size: 4, top: "10%", left: "8%", animClass: "animate-float1" },
  { size: 3, top: "25%", left: "85%", animClass: "animate-float2" },
  { size: 5, top: "55%", left: "5%", animClass: "animate-float3" },
  { size: 3, top: "70%", left: "90%", animClass: "animate-float4" },
  { size: 4, top: "40%", left: "92%", animClass: "animate-float5" },
  { size: 6, top: "80%", left: "15%", animClass: "animate-float6" },
  { size: 3, top: "18%", left: "50%", animClass: "animate-float2" },
  { size: 4, top: "88%", left: "60%", animClass: "animate-float5" },
  { size: 2, top: "35%", left: "30%", animClass: "animate-float1" },
  { size: 3, top: "62%", left: "72%", animClass: "animate-float3" },
];

const VIBES = ["Chill", "Energetic", "Happy", "Romantic", "Focus", "Nostalgic", "Rainy"];

export default function Home() {
  const router = useRouter();

  function selectVibe(vibe: string) {
    const params = new URLSearchParams({ vibe });
    router.push(`/player?${params.toString()}`);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">

      {/* ── Blurred wallpaper ── */}
      <div
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/images/wallpaper.jpg')",
          filter: "blur(8px) brightness(0.6)",
        }}
      />

      {/* ── Dark gradient veil ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/80" />

      {/* ── Floating particles ── */}
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className={`absolute rounded-full bg-white/25 ${p.animClass}`}
          style={{ width: p.size, height: p.size, top: p.top, left: p.left }}
        />
      ))}

      {/* ── Content ── */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-2xl">

          {/* Heading */}
          <div className="mb-12 text-center text-white animate-slide-up">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              पुणे • Punekar • Music
            </p>
            <h1 className={`${righteous.className} text-7xl md:text-8xl tracking-widest drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] mb-4`}>
              Punekar FM
            </h1>
            <p className="mt-4 text-[17px] font-medium text-white/80">
              पुणे की हसीन शाम — Pick your vibe.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 animate-slide-up-d1 mt-8">
            {VIBES.map((v, i) => (
              <button
                key={v}
                onClick={() => selectVibe(v)}
                className={`glass p-6 md:p-8 rounded-[28px] flex items-center justify-center hover:bg-white/10 hover:border-white/30 transition-all duration-300 active:scale-90 shadow-2xl animate-slide-up-d${(i % 3) + 2} group`}
              >
                <span className="font-black text-sm md:text-base tracking-[0.2em] text-white uppercase group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.9)] transition-all duration-300">
                  {v}
                </span>
              </button>
            ))}
          </div>

        </div>
      </div>
    </main>
  );
}