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

const diAplikasi = () => window.matchMedia("(display-mode: standalone)").matches;

// diam: tidak menampilkan apa pun, hanya memuat getar dan penangkap acara pasang.
// besar: tombol di halaman Profil, tetap tampil walau app pernah dipasang lalu dihapus.
export default function Pasang({ diam = false, besar = false }: { diam?: boolean; besar?: boolean }) {
  const siap = useSyncExternalStore(langganan, () => acara !== null, () => false);
  const terpasang = useSyncExternalStore(langganan, besar ? diAplikasi : sudahTerpasang, () => true);
  const [petunjuk, setPetunjuk] = useState(false);

  if (diam) return null;
  if (terpasang) return besar ? <p className="text-center text-sm text-biru">✓ Lagi dibuka sebagai app.</p> : null;

  async function pasang() {
    if (!siap || !acara) return setPetunjuk((v) => !v);
    await acara.prompt();
    acara = null;
    kabari();
  }

  return (
    <div className="pasang">
      <button type="button" onClick={pasang} className={besar ? "w-full px-3 py-3" : "tautan text-xs underline opacity-70"}>
        {besar ? "⬇ Pasang di HP" : "Pasang di HP"}
      </button>
      {petunjuk && (
        <p className="mt-2 rounded-xl border bg-panel p-3 text-sm">
          Buka menu browser (⋮ atau tombol bagikan), lalu pilih <b>Instal</b> atau <b>Tambahkan ke layar utama</b>.
          Sudah dipasang tapi ikonnya tidak ada? Cek daftar semua aplikasi di HP.
        </p>
      )}
    </div>
  );
}
