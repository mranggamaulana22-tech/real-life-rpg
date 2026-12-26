import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import Simpan from "@/app/Simpan";
import { Kosong, Medan, Pilihan } from "@/app/ui";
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
      <Medan label="Nama">
        <input name="name" defaultValue={data?.name} required className={input} />
      </Medan>
      <Pilihan label="Kategori" name="category" opsi={KATEGORI_BARANG} awal={data?.category ?? "Equipment"} />
      <Pilihan label="Status" name="status" opsi={STATUS_BARANG} awal={data?.status ?? "Active"} />
      <div className="grid grid-cols-2 gap-3">
        <Medan label="Diperoleh">
          <input name="diperoleh" type="date" defaultValue={data?.diperoleh ?? ""} className={input} />
        </Medan>
        <Medan label="Berlaku sampai">
          <input name="kedaluwarsa" type="date" defaultValue={data?.kedaluwarsa ?? ""} className={input} />
        </Medan>
      </div>
      <Medan label="Kondisi">
        <input name="kondisi" defaultValue={data?.kondisi ?? ""} className={input} />
      </Medan>
      <Medan label="Kegunaan">
        <input name="tujuan" defaultValue={data?.tujuan ?? ""} className={input} />
      </Medan>
      <Medan label="Catatan (jangan isi nomor KTP/SIM/paspor)">
        <textarea name="catatan" rows={2} defaultValue={data?.catatan ?? ""} className={input} />
      </Medan>
      <Medan label="Project terkait">
        <select name="project_id" defaultValue={data?.project_id ?? ""} className={input}>
          <option value="">Tanpa project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </Medan>
      <Simpan className={tombol}>{data ? "Simpan" : "Tambah"}</Simpan>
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
      <details className="tambah border">
        <summary>＋ Barang atau dokumen baru</summary>
        <div className="mt-3">
          <FormBarang projects={projects.data!} />
        </div>
      </details>
      {barang.data!.length === 0 && <Kosong ikon="🎒">Tas masih kosong. Masukin barang pertama.</Kosong>}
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
              <Simpan className={`${tombol} text-red-400`}>Arsipkan</Simpan>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function InventoryPage() {
  return (
    <Layar judul="Inventory" gambar="dokumen">
      <Suspense fallback={<Muat teks="Membuka rak" rangka />}>
        <Daftar />
      </Suspense>
    </Layar>
  );
}
