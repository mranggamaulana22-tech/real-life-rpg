"use client";

import { useState, useTransition } from "react";
import { parseTeks } from "@/lib/parser";
import { imporSkill } from "./actions";

export default function ImporTeks() {
  const [teks, setTeks] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [menyimpan, mulai] = useTransition();
  const { baris, errors } = parseTeks(teks);

  function simpan() {
    mulai(async () => {
      const pesan = await imporSkill(teks);
      setGagal(pesan);
      if (!pesan) setTeks("");
    });
  }

  return (
    <details className="mb-4 rounded border p-3">
      <summary className="cursor-pointer font-medium">Tempel teks</summary>
      <textarea
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        rows={8}
        placeholder={"SEO\n  Keyword Research\n    Search Intent"}
        className="mt-3 w-full rounded border p-2 font-mono"
      />

      {errors.map((e) => (
        <p key={e} className="text-red-600">{e}</p>
      ))}
      {gagal && <p className="text-red-600">{gagal}</p>}

      {baris.length > 0 && (
        <div className="my-2">
          <p className="font-medium">Preview ({baris.length} skill)</p>
          {baris.map((b, i) => (
            <p key={i} style={{ paddingLeft: b.level * 20 }}>• {b.name}</p>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={simpan}
        disabled={menyimpan || errors.length > 0 || baris.length === 0}
        className="rounded border px-3 py-1 disabled:opacity-40"
      >
        {menyimpan ? "Menyimpan..." : "Simpan"}
      </button>
    </details>
  );
}