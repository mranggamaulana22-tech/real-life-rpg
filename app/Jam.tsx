"use client";

import { useSyncExternalStore } from "react";

// Cek tiap detik, tapi tampilan hanya berubah saat menitnya ganti.
function langganan(ubah: () => void) {
  const id = window.setInterval(ubah, 1000);
  return () => window.clearInterval(id);
}

const menitSekarang = () => Math.floor(Date.now() / 60_000);
const diServer = () => 0; // server tidak tahu jam HP, jadi dikosongkan dulu

export default function Jam() {
  const menit = useSyncExternalStore(langganan, menitSekarang, diServer);
  const kini = menit ? new Date(menit * 60_000) : null;

  return (
    <time
      dateTime={kini?.toISOString()}
      className="min-w-24 rounded-lg border bg-panel px-2 py-1 text-right leading-tight"
      style={{ borderColor: "var(--biru)" }}
    >
      <b className="block text-lg tabular-nums">
        {kini ? kini.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "--.--"}
      </b>
      <span className="block text-xs">
        {kini
          ? kini.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })
          : "\u00a0"}
      </span>
    </time>
  );
}