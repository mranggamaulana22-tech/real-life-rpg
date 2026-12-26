import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import Simpan from "@/app/Simpan";
import { connection } from "next/server";
import { Suspense } from "react";
import { ARSIP } from "@/lib/arsip";
import { createClient } from "@/lib/supabase/server";
import { kembalikan } from "./actions";

async function Daftar() {
  await connection();
  const supabase = await createClient();
  const hasil = await Promise.all(
    ARSIP.map((a) =>
      supabase
        .from(a.tabel)
        .select("*")
        .not("archived_at", "is", null)
        .order("archived_at", { ascending: false }),
    ),
  );

  const gagal = hasil.find((h) => h.error)?.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  return (
    <div className="flex flex-col gap-4">
      {ARSIP.map((a, i) => (
        <section key={a.tabel}>
          <h2 className="font-bold">{a.label}</h2>
          {hasil[i].data!.length === 0 && <p className="opacity-70">Kosong.</p>}
          {hasil[i].data!.map((baris) => (
            <form key={baris.id} action={kembalikan} className="flex items-center gap-2 py-1">
              <input type="hidden" name="tabel" value={a.tabel} />
              <input type="hidden" name="id" value={baris.id} />
              <span className="flex-1">{baris[a.judul]}</span>
              <Simpan className="rounded border px-3 py-1">Kembalikan</Simpan>
            </form>
          ))}
        </section>
      ))}
    </div>
  );
}

export default function ArsipPage() {
  return (
    <Layar judul="Arsip" gambar="kotak">
      <p className="mb-4 text-sm">
        Subskill ikut muncul lagi begitu induknya dikembalikan.
      </p>
      {/* Tag a biasa supaya browser langsung mengunduh file. */}
      <a href="/export" className="mb-4 inline-block rounded border px-3 py-1">
        Export semua data (JSON)
      </a>
      <Suspense fallback={<Muat teks="Membongkar kotak" rangka />}>
        <Daftar />
      </Suspense>
    </Layar>
  );
}
