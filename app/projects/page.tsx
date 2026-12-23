import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { KATEGORI_PROJECT, STATUS_PROJECT } from "@/lib/project";
import { createClient } from "@/lib/supabase/server";
import { arsipkanProject, simpanProject } from "./actions";

type Project = {
  id: number;
  name: string;
  category: string;
  status: string;
  progress: number;
  description: string | null;
  hasil: string | null;
  mulai: string | null;
  target: string | null;
  selesai: string | null;
  skill_ids: string[];
};
type Skill = { id: string; name: string };

const input = "w-full rounded border bg-background px-2 py-1";
const tombol = "rounded border px-3 py-1";

function FormProject({ skills, data }: { skills: Skill[]; data?: Project }) {
  const dipilih = data?.skill_ids ?? [];
  // Hubungan ke skill yang sudah diarsipkan jangan ikut hilang saat disimpan.
  const tersembunyi = dipilih.filter((id) => !skills.some((s) => s.id === id));
  const tanggal = [
    ["mulai", "Mulai"],
    ["target", "Target"],
    ["selesai", "Selesai"],
  ] as const;

  return (
    <form action={simpanProject} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={data?.id ?? ""} />
      {tersembunyi.map((id) => (
        <input key={id} type="hidden" name="skill_ids" value={id} />
      ))}
      <input name="name" defaultValue={data?.name} placeholder="Nama project" required className={input} />
      <select name="category" defaultValue={data?.category ?? "Personal"} className={input}>
        {KATEGORI_PROJECT.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <select name="status" defaultValue={data?.status ?? "Planned"} className={input}>
        {STATUS_PROJECT.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <label>
        Progress (%)
        <input name="progress" type="number" min="0" max="100" defaultValue={data?.progress ?? 0} className={input} />
      </label>
      {tanggal.map(([key, label]) => (
        <label key={key}>
          {label}
          <input name={key} type="date" defaultValue={data?.[key] ?? ""} className={input} />
        </label>
      ))}
      <textarea name="description" defaultValue={data?.description ?? ""} placeholder="Deskripsi" className={input} />
      <textarea name="hasil" defaultValue={data?.hasil ?? ""} placeholder="Hasil (opsional)" className={input} />
      {skills.length > 0 && (
        <fieldset className="max-h-40 overflow-y-auto rounded border p-2">
          <legend>Skill terkait</legend>
          {skills.map((s) => (
            <label key={s.id} className="flex gap-2">
              <input type="checkbox" name="skill_ids" value={s.id} defaultChecked={dipilih.includes(s.id)} />
              {s.name}
            </label>
          ))}
        </fieldset>
      )}
      <button type="submit" className={tombol}>{data ? "Simpan" : "Tambah project"}</button>
    </form>
  );
}

async function Daftar() {
  await connection();
  const supabase = await createClient();
  const [projects, skills] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, category, status, progress, description, hasil, mulai, target, selesai, skill_ids")
      .is("archived_at", null)
      .order("id", { ascending: false }),
    supabase.from("skill_nodes").select("id, name").is("archived_at", null).order("name"),
  ]);

  const gagal = projects.error ?? skills.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  return (
    <div className="flex flex-col gap-3">
      <details className="rounded border p-3">
        <summary className="cursor-pointer font-medium">Project baru</summary>
        <div className="mt-3">
          <FormProject skills={skills.data!} />
        </div>
      </details>
      {(projects.data as Project[]).map((p) => (
        <details key={p.id} className="rounded border p-3">
          <summary className="cursor-pointer">
            {p.name} <span className="text-sm opacity-70">[{p.status}] {p.progress}%</span>
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <FormProject skills={skills.data!} data={p} />
            <form action={arsipkanProject}>
              <input type="hidden" name="id" value={p.id} />
              <button type="submit" className={`${tombol} text-red-600`}>Arsipkan</button>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Projects</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Daftar />
      </Suspense>
    </main>
  );
}
