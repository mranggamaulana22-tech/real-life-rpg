import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import Simpan from "@/app/Simpan";
import { Kosong, Medan, Pilihan } from "@/app/ui";
import { connection } from "next/server";
import { Suspense } from "react";
import { KATEGORI_PROJECT, STATUS_PROJECT, type Langkah } from "@/lib/project";
import { createClient } from "@/lib/supabase/server";
import { arsipkanProject, centangLangkah, simpanProject } from "./actions";

type Project = {
  id: number;
  name: string;
  category: string;
  status: string;
  progress: number;
  langkah: Langkah[];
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
      <Medan label="Nama project">
        <input name="name" defaultValue={data?.name} required className={input} />
      </Medan>
      <Pilihan label="Status" name="status" opsi={STATUS_PROJECT} awal={data?.status ?? "Planned"} />
      <Pilihan label="Kategori" name="category" opsi={KATEGORI_PROJECT} awal={data?.category ?? "Personal"} />
      <Medan label="Langkah (satu baris satu langkah)">
        <textarea
          name="langkah"
          rows={4}
          defaultValue={data?.langkah.map((l) => l.teks).join("\n") ?? ""}
          placeholder={"Survei lokasi\nNabung uang sewa\nBayar DP"}
          className={input}
        />
      </Medan>
      <Medan label="Progress (%) — diabaikan kalau ada langkah">
        <input name="progress" type="number" inputMode="numeric" min="0" max="100" defaultValue={data?.progress ?? 0} className={input} />
      </Medan>
      <div className="grid grid-cols-2 gap-3">
        {tanggal.map(([key, label]) => (
          <Medan key={key} label={label}>
            <input name={key} type="date" defaultValue={data?.[key] ?? ""} className={input} />
          </Medan>
        ))}
      </div>
      <Medan label="Deskripsi">
        <textarea name="description" rows={3} defaultValue={data?.description ?? ""} className={input} />
      </Medan>
      <Medan label="Hasil (opsional)">
        <textarea name="hasil" rows={2} defaultValue={data?.hasil ?? ""} className={input} />
      </Medan>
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
      <Simpan className={tombol}>{data ? "Simpan" : "Tambah project"}</Simpan>
    </form>
  );
}

async function Daftar() {
  await connection();
  const supabase = await createClient();
  const [projects, skills] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, category, status, progress, langkah, description, hasil, mulai, target, selesai, skill_ids")
      .is("archived_at", null)
      .order("id", { ascending: false }),
    supabase.from("skill_nodes").select("id, name").is("archived_at", null).order("name"),
  ]);

  const gagal = projects.error ?? skills.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  return (
    <div className="flex flex-col gap-3">
      <details className="tambah border">
        <summary>＋ Project baru</summary>
        <div className="mt-3">
          <FormProject skills={skills.data!} />
        </div>
      </details>
      {projects.data!.length === 0 && <Kosong ikon="🖥️">Belum ada project. Mau bikin apa?</Kosong>}
      {(projects.data as Project[]).map((p) => (
        <details key={p.id} className="rounded border p-3">
          <summary className="cursor-pointer">
            {p.name} <span className="text-sm opacity-70">[{p.status}] {p.progress}%</span>
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            {p.langkah.length > 0 && (
              <form action={centangLangkah} className="flex flex-col gap-2">
                <input type="hidden" name="id" value={p.id} />
                <p className="text-sm">
                  {p.langkah.filter((l) => l.selesai).length} dari {p.langkah.length} langkah selesai
                </p>
                {p.langkah.map((l, i) => (
                  <Simpan key={i} name="nomor" value={String(i)} className="w-full px-3 py-2 text-left">
                    <span aria-hidden>{l.selesai ? "☑ " : "☐ "}</span>
                    <span className={l.selesai ? "line-through opacity-60" : ""}>{l.teks}</span>
                    <span className="sr-only">{l.selesai ? " (selesai)" : " (belum)"}</span>
                  </Simpan>
                ))}
              </form>
            )}
            <FormProject skills={skills.data!} data={p} />
            <form action={arsipkanProject}>
              <input type="hidden" name="id" value={p.id} />
              <Simpan className={`${tombol} text-red-400`}>Arsipkan</Simpan>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Layar judul="Projects" gambar="layar">
      <Suspense fallback={<Muat teks="Menyalakan PC" rangka />}>
        <Daftar />
      </Suspense>
    </Layar>
  );
}
