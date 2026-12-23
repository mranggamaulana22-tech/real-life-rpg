"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

export type Benda = {
  href: string;
  ikon: keyof typeof IKON;
  label: string;
  info: string;
  x: number; // posisi ujung label di gambar, dalam piksel gambar asli
  y: number;
  penting?: boolean;
};

const LEBAR = 1344;
const TINGGI = 756;

// Tiga arah pandang: kiri, meja, kanan (titik tengahnya, 0 sampai 1).
const ARAH = [0.21, 0.43, 0.79];
const PETUNJUK = [
  { kiri: null, kanan: "Meja" },
  { kiri: "Brankas", kanan: "Rak buku" },
  { kiri: "Meja", kanan: null },
];

const IKON = {
  brankas: "M4 4h16v15H4zM7 19v2M17 19v2M12 11.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M7 9v5",
  dokumen: "M4 5h16M4 12h16M4 19h16M7 5V3h9v2M7 12v-2h9v2M7 19v-2h9v2",
  kotak: "M3 8h18v12H3zM3 4h18v4H3zM9 12h6",
  layar: "M3 4h18v12H3zM9 20h6M12 16v4M8 8l-2 2 2 2M13 8l2 2-2 2",
  buku: "M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 18h15M9 8h6",
  papan: "M3 4h18v16H3zM7 8h4v5H7zM14 8h3M14 12h3",
  pohon: "M12 3l3 6-3 6-3-6zM12 15v6M5 12l4-1M19 12l-4-1M8 21h8",
};

export default function Kamar({ benda }: { benda: Benda[] }) {
  const router = useRouter();
  const layar = useRef<HTMLDivElement>(null);
  const jeda = useRef<number | undefined>(undefined);
  const posisi = useRef(1);
  const [arah, setArah] = useState(1);
  const [zoom, setZoom] = useState<Benda | null>(null);

  function noleh(ke: number, halus = true) {
    const el = layar.current;
    if (!el) return;
    el.scrollTo({
      left: el.scrollWidth * ARAH[ke] - el.clientWidth / 2,
      behavior: halus ? "smooth" : "instant",
    });
  }

  useLayoutEffect(() => {
    const el = layar.current;
    if (!el) return;
    // Menunggu sampai kamar punya ukuran, lalu hadap ke arah terakhir.
    const pantau = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      el.scrollLeft = el.scrollWidth * ARAH[posisi.current] - el.clientWidth / 2;
      pantau.disconnect();
    });
    pantau.observe(el);
    return () => {
      pantau.disconnect();
      window.clearTimeout(jeda.current);
      setZoom(null); // supaya kamar tidak tetap ter-zoom saat kembali
    };
  }, []);

  function saatGeser() {
    const el = layar.current;
    if (!el?.clientWidth) return;
    const tengah = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const jarak = ARAH.map((a) => Math.abs(a - tengah));
    posisi.current = jarak.indexOf(Math.min(...jarak));
    setArah(posisi.current);
  }

  function datangi(e: React.MouseEvent, b: Benda) {
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (kurangiGerak || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setZoom(b);
    jeda.current = window.setTimeout(() => router.push(b.href), 380);
  }

  const persen = (nilai: number, dari: number) => `${(nilai / dari) * 100}%`;
  const petunjuk = PETUNJUK[arah];

  return (
    <div className="relative overflow-hidden">
      <div
        ref={layar}
        onScroll={saatGeser}
        className="snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
      >
        <div
          className="kamar relative mx-auto aspect-[16/9] h-[68dvh] bg-cover"
          style={{
            backgroundImage: "url(/art/kamar.jpg)",
            transformOrigin: zoom ? `${persen(zoom.x, LEBAR)} ${persen(zoom.y, TINGGI)}` : undefined,
            transform: zoom ? "scale(2.2)" : undefined,
            opacity: zoom ? 0 : 1,
          }}
        >
          {ARAH.map((a) => (
            <span key={a} className="absolute top-0 h-px w-px snap-center" style={{ left: `${a * 100}%` }} />
          ))}
          <span className="cahaya-lampu" aria-hidden />
          <span className="cahaya-layar" aria-hidden />
          {benda.map((b, i) => (
            <div
              key={b.label}
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{ left: persen(b.x, LEBAR), top: persen(b.y, TINGGI) }}
            >
              <Link
                href={b.href}
                onClick={(e) => datangi(e, b)}
                className={`label-benda ${b.penting ? "penting" : ""}`}
                style={{ animationDelay: `${i * -0.6}s` }}
              >
                <span className="bingkai">
                  <span className="isi">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d={IKON[b.ikon]} />
                    </svg>
                    <span>
                      <b>{b.label}</b>
                      <small>{b.info}</small>
                    </span>
                  </span>
                </span>
                {b.penting && <span className="seru">!</span>}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="vinyet" aria-hidden />
      {petunjuk.kiri && (
        <button type="button" onClick={() => noleh(arah - 1)} className="absolute bottom-3 left-2 px-3 py-2 text-sm">
          ‹ {petunjuk.kiri}
        </button>
      )}
      {petunjuk.kanan && (
        <button type="button" onClick={() => noleh(arah + 1)} className="absolute right-2 bottom-3 px-3 py-2 text-sm">
          {petunjuk.kanan} ›
        </button>
      )}
    </div>
  );
}
