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
        @keyframes buka-naik { to { transform: translateY(-3.5rem); } }
        @keyframes buka-muncul { to { opacity: 1; } }
        @keyframes buka-isi { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes buka-hilang { to { opacity: 0; visibility: hidden; } }
      `}</style>
      {/* Logo mulai di tengah, sama seperti layar pembuka HP, lalu naik. */}
      <div
        className="absolute top-[calc(50%-4rem)] left-[calc(50%-4rem)] size-32 rounded-3xl bg-cover"
        style={{ backgroundImage: "url(/art/ikon-512.png)", animation: "buka-naik .6s ease-in-out .2s forwards" }}
      />
      <div
        className="absolute inset-x-0 top-[calc(50%+2.5rem)] flex flex-col items-center gap-4 opacity-0"
        style={{ animation: "buka-muncul .3s ease .7s forwards" }}
      >
        <p className="text-2xl font-bold tracking-widest text-emas">REAL LIFE RPG</p>
        <div className="h-3 w-56 border p-0.5" style={{ borderColor: "var(--emas)" }}>
          <div className="h-full origin-left" style={{ background: "var(--emas)", animation: "buka-isi 1s ease-in-out .8s both" }} />
        </div>
      </div>
    </div>
  );
}
