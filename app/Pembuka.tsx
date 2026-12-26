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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-background"
      style={{ animation: "buka-hilang .4s ease 1.8s forwards" }}
    >
      <style>{`
        @keyframes buka-logo { from { opacity: 0; transform: scale(.4) rotate(-20deg); } 70% { transform: scale(1.12) rotate(3deg); } to { opacity: 1; transform: none; } }
        @keyframes buka-judul { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes buka-isi { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes buka-hilang { to { opacity: 0; visibility: hidden; } }
      `}</style>
      <svg viewBox="0 0 24 24" className="size-28" fill="none" stroke="var(--biru)" strokeWidth="1.3" style={{ animation: "buka-logo .7s ease-out both", filter: "drop-shadow(0 0 10px var(--biru))" }}>
        <path d="M12 2l7 10-7 10-7-10zM5 12h14M12 2v20" />
      </svg>
      <p className="text-2xl font-bold tracking-widest text-emas" style={{ animation: "buka-judul .5s ease .5s both" }}>
        REAL LIFE RPG
      </p>
      <div className="h-3 w-56 border p-0.5" style={{ borderColor: "var(--emas)" }}>
        <div className="h-full origin-left" style={{ background: "var(--emas)", animation: "buka-isi 1.3s ease-in-out .4s both" }} />
      </div>
    </div>
  );
}