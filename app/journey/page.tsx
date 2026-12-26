import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import Simpan from "@/app/Simpan";
import { Kosong, Medan, Pilihan } from "@/app/ui";
import { connection } from "next/server";
import { Suspense } from "react";
import { KATEGORI } from "@/lib/journey";
import { createClient } from "@/lib/supabase/server";
import { arsipkanCatatan, simpanCatatan } from "./actions";

type Catatan = {
  id: number;
  title: string;
  category: string;
  tanggal: string;
  description: string | null;
  pelajaran: string | null;
  skill_id: string | null;
};
type Skill = { id: string; name: string };

const input = "w-full rounded border bg-background px-2 py-1";
const tombol = "rounded border px-3 py-1";

function FormCatatan({ hariIni, skills, data }: { hariIni: string; skills: Skill[]; data?: Catatan }) {
  // Skill yang sudah diarsipkan tetap dipertahankan saat catatan diubah.
  const skillHilang = data?.skill_id && !skills.some((s) => s.id === data.skill_id);

  return (
    <form action={simpanCatatan} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={data?.id ?? ""} />
      <Medan label="Judul">
        <input name="title" defaultValue={data?.title} placeholder="Hari ini ngapain?" required className={input} />
      </Medan>
      <Pilihan label="Jenis" name="category" opsi={KATEGORI} awal={data?.category ?? "Activity"} />
      <Medan label="Tanggal">
        <input name="tanggal" type="date" defaultValue={data?.tanggal ?? hariIni} className={input} />
      </Medan>
      <Medan label="Cerita">
        <textarea name="description" rows={3} defaultValue={data?.description ?? ""} className={input} />
      </Medan>
      <Medan label="Pelajaran (opsional)">
        <textarea name="pelajaran" rows={2} defaultValue={data?.pelajaran ?? ""} className={input} />
      </Medan>
      <Medan label="Skill terkait">
        <select name="skill_id" defaultValue={data?.skill_id ?? ""} className={input}>
          <option value="">Tanpa skill</option>
          {skillHilang && <option value={data.skill_id!}>(skill diarsipkan)</option>}
          {skills.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </Medan>
      <Simpan className={tombol}>{data ? "Simpan" : "Catat"}</Simpan>
    </form>
  );
}

async function Daftar() {
  await connection();
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const supabase = await createClient();
  const [catatan, skills] = await Promise.all([
    supabase
      .from("journey_entries")
      .select("id, title, category, tanggal, description, pelajaran, skill_id")
      .is("archived_at", null)
      .order("tanggal", { ascending: false })
      .order("id", { ascending: false }),
    supabase.from("skill_nodes").select("id, name").is("archived_at", null).order("name"),
  ]);

  const gagal = catatan.error ?? skills.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  return (
    <div className="flex flex-col gap-3">
      <details className="tambah border">
        <summary>＋ Catat kejadian</summary>
        <FormCatatan hariIni={hariIni} skills={skills.data!} />
      </details>
      {catatan.data!.length === 0 && <Kosong ikon="📖">Bukunya masih kosong. Catat kejadian pertama lu.</Kosong>}
      {catatan.data!.map((c) => (
        <details key={c.id} className="rounded border p-3">
          <summary className="cursor-pointer">
            {c.title} <span className="text-sm opacity-70">[{c.category}] {c.tanggal}</span>
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <FormCatatan hariIni={hariIni} skills={skills.data!} data={c} />
            <form action={arsipkanCatatan}>
              <input type="hidden" name="id" value={c.id} />
              <Simpan className={`${tombol} text-red-400`}>Arsipkan</Simpan>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function JourneyPage() {
  return (
    <Layar judul="Journey" gambar="buku">
      <Suspense fallback={<Muat teks="Membuka buku" rangka />}>
        <Daftar />
      </Suspense>
    </Layar>
  );
}
