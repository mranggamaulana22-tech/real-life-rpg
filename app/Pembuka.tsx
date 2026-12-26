"use client";

import { useEffect, useState } from "react";

let sudahTampil = false; // sekali tiap app dibuka, bukan tiap balik ke home

export default function Pembuka() {
  const [tampil, setTampil] = useState(() => !sudahTampil);

  useEffect(() => {
    const id = window.setTimeout(() => {
      sudahTampil = true;
      setTampil(false);
    }, 2200);
    return () => window.clearTimeout(id);
  }, []);

  if (!tampil) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-50 bg-background"
      style={{ animation: "buka-hilang .4s ease 1.8s forwards" }}
    >
      <style>{`
        @keyframes buka-logo { 40% { transform: scale(1.18) rotate(-4deg); } 70% { transform: scale(.95) rotate(2deg); } }
        @keyframes buka-cincin { from { opacity: .9; transform: scale(1); } to { opacity: 0; transform: scale(2); } }
        @keyframes buka-judul { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes buka-isi { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes buka-hilang { to { opacity: 0; visibility: hidden; } }
      `}</style>
      {/* Logo di tengah, sama seperti layar pembuka HP, lalu "hidup". */}
      <div className="absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2">
        {[0, 0.6].map((tunda) => (
          <span
            key={tunda}
            className="absolute inset-0 rounded-full border-2 opacity-0 motion-safe:animate-[buka-cincin_1.2s_ease-out_both]"
            style={{ borderColor: "var(--biru)", animationDelay: `${tunda}s` }}
          />
        ))}
        <div
          className="size-full rounded-full bg-cover motion-safe:animate-[buka-logo_.8s_ease-in-out]"
          style={{ backgroundImage: "url(/art/ikon-512.png)", boxShadow: "0 0 24px var(--biru)" }}
        />
      </div>
      <div className="absolute inset-x-0 top-[calc(50%+6rem)] flex flex-col items-center gap-4">
        <p className="text-2xl font-bold tracking-widest text-emas" style={{ animation: "buka-judul .5s ease .3s both" }}>
          REAL LIFE RPG
        </p>
        <div className="h-3 w-56 border p-0.5" style={{ borderColor: "var(--emas)" }}>
          <div className="h-full origin-left" style={{ background: "var(--emas)", animation: "buka-isi 1.3s ease-in-out .4s both" }} />
        </div>
      </div>
    </div>
  );
}
