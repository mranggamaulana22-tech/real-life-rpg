import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { KATEGORI_BARANG, STATUS_BARANG } from "@/lib/inventory";
import { createClient } from "@/lib/supabase/server";
import { arsipkanBarang, simpanBarang } from "./actions";

type Barang = {
  id: number;
  name: string;
  category: string;
  status: string;
  kondisi: string | null;
  diperoleh: string | null;
  kedaluwarsa: string | null;
  tujuan: string | null;
  catatan: string | null;
  project_id: number | null;
};
type Project = { id: number; name: string };

const input = "w-full rounded border bg-background px-2 py-1";
const tombol = "rounded border px-3 py-1";

function tigaPuluhHariLagi() {
  return new Date(Date.now() + 30 * 86_400_000);
}

function FormBarang({ projects, data }: { projects: Project[]; data?: Barang }) {
  return (
    <form action={simpanBarang} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={data?.id ?? ""} />
      <input name="name" defaultValue={data?.name} placeholder="Nama" required className={input} />
      <select name="category" defaultValue={data?.category ?? "Equipment"} className={input}>
        {KATEGORI_BARANG.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <select name="status" defaultValue={data?.status ?? "Active"} className={input}>
        {STATUS_BARANG.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <input name="kondisi" defaultValue={data?.kondisi ?? ""} placeholder="Kondisi" className={input} />
      <label>
        Diperoleh
        <input name="diperoleh" type="date" defaultValue={data?.diperoleh ?? ""} className={input} />
      </label>
      <label>
        Berlaku sampai
        <input name="kedaluwarsa" type="date" defaultValue={data?.kedaluwarsa ?? ""} className={input} />
      </label>
      <input name="tujuan" defaultValue={data?.tujuan ?? ""} placeholder="Kegunaan" className={input} />
      <textarea name="catatan" defaultValue={data?.catatan ?? ""} placeholder="Catatan (jangan isi nomor KTP/SIM/paspor)" className={input} />
      <select name="project_id" defaultValue={data?.project_id ?? ""} className={input}>
        <option value="">Tanpa project</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <button type="submit" className={tombol}>{data ? "Simpan" : "Tambah"}</button>
    </form>
  );
}

async function Daftar() {
  await connection();
  const supabase = await createClient();
  const [barang, projects] = await Promise.all([
    supabase
      .from("resources")
      .select("id, name, category, status, kondisi, diperoleh, kedaluwarsa, tujuan, catatan, project_id")
      .is("archived_at", null)
      .order("category")
      .order("name"),
    // Project yang diarsipkan tetap diambil supaya hubungannya tidak hilang.
    supabase.from("projects").select("id, name").order("name"),
  ]);

  const gagal = barang.error ?? projects.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  // en-CA menghasilkan format YYYY-MM-DD.
  const batas = tigaPuluhHariLagi().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  return (
    <div className="flex flex-col gap-3">
      <details className="rounded border p-3">
        <summary className="cursor-pointer font-medium">Barang atau dokumen baru</summary>
        <div className="mt-3">
          <FormBarang projects={projects.data!} />
        </div>
      </details>
      {(barang.data as Barang[]).map((b) => (
        <details key={b.id} className="rounded border p-3">
          <summary className="cursor-pointer">
            {b.name} <span className="text-sm opacity-70">[{b.category}] {b.status}</span>
            {b.status === "Active" && b.kedaluwarsa && b.kedaluwarsa <= batas && (
              <span className="text-sm font-bold"> ⚠ berlaku sampai {b.kedaluwarsa}</span>
            )}
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <FormBarang projects={projects.data!} data={b} />
            <form action={arsipkanBarang}>
              <input type="hidden" name="id" value={b.id} />
              <button type="submit" className={`${tombol} text-red-600`}>Arsipkan</button>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function InventoryPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Inventory</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Daftar />
      </Suspense>
    </main>
  );
}
