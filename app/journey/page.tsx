import Link from "next/link";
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

function FormCatatan({ skills, data }: { skills: Skill[]; data?: Catatan }) {
  // Skill yang sudah diarsipkan tetap dipertahankan saat catatan diubah.
  const skillHilang = data?.skill_id && !skills.some((s) => s.id === data.skill_id);

  return (
    <form action={simpanCatatan} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={data?.id ?? ""} />
      <input name="title" defaultValue={data?.title} placeholder="Judul" required className={input} />
      <select name="category" defaultValue={data?.category ?? "Activity"} className={input}>
        {KATEGORI.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <input name="tanggal" type="date" defaultValue={data?.tanggal} className={input} />
      <textarea name="description" defaultValue={data?.description ?? ""} placeholder="Cerita" className={input} />
      <textarea name="pelajaran" defaultValue={data?.pelajaran ?? ""} placeholder="Pelajaran (opsional)" className={input} />
      <select name="skill_id" defaultValue={data?.skill_id ?? ""} className={input}>
        <option value="">Tanpa skill</option>
        {skillHilang && <option value={data.skill_id!}>(skill diarsipkan)</option>}
        {skills.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      <button type="submit" className={tombol}>{data ? "Simpan" : "Catat"}</button>
    </form>
  );
}

async function Daftar() {
  await connection();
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
      <FormCatatan skills={skills.data!} />
      {catatan.data!.map((c) => (
        <details key={c.id} className="rounded border p-3">
          <summary className="cursor-pointer">
            {c.title} <span className="text-sm opacity-70">[{c.category}] {c.tanggal}</span>
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <FormCatatan skills={skills.data!} data={c} />
            <form action={arsipkanCatatan}>
              <input type="hidden" name="id" value={c.id} />
              <button type="submit" className={`${tombol} text-red-600`}>Arsipkan</button>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function JourneyPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Journey</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Daftar />
      </Suspense>
    </main>
  );
}
