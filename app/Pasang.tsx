"use client";

import { useState, useSyncExternalStore } from "react";

type AcaraPasang = Event & { prompt: () => Promise<void> };

let acara: AcaraPasang | null = null;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());

// Dipasang sedini mungkin karena browser hanya mengirim acara ini sekali.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    acara = e as AcaraPasang;
    kabari();
  });
  window.addEventListener("appinstalled", () => {
    try {
      localStorage.setItem("terpasang", "1");
    } catch {}
    kabari();
  });
  // Getar pendek saat tombol disentuh (Android). Dipasang sekali untuk semua halaman.
  document.addEventListener("click", (e) => {
    const sentuh = (e as PointerEvent).pointerType === "touch";
    if (sentuh && (e.target as Element).closest("button, a, summary, .pilihan label")) {
      navigator.vibrate?.(8);
    }
  });
}

function sudahTerpasang() {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  try {
    return localStorage.getItem("terpasang") === "1";
  } catch {
    return false;
  }
}

function langganan(f: () => void) {
  pendengar.add(f);
  return () => pendengar.delete(f);
}

// diam: tidak menampilkan apa pun, hanya memuat getar dan penangkap acara pasang.
export default function Pasang({ diam = false }: { diam?: boolean }) {
  const siap = useSyncExternalStore(langganan, () => acara !== null, () => false);
  const terpasang = useSyncExternalStore(langganan, sudahTerpasang, () => true);
  const [petunjuk, setPetunjuk] = useState(false);

  if (diam || terpasang) return null;

  async function pasang() {
    if (!siap || !acara) return setPetunjuk((v) => !v);
    await acara.prompt();
    acara = null;
    kabari();
  }

  return (
    <div className="pasang">
      <button type="button" onClick={pasang} className="tautan text-xs underline opacity-70">
        Pasang di HP
      </button>
      {petunjuk && (
        <p className="mt-2 rounded-xl border bg-panel p-3 text-sm">
          Buka menu browser (⋮ atau tombol bagikan), lalu pilih <b>Tambahkan ke layar utama</b>.
        </p>
      )}
    </div>
  );
}
