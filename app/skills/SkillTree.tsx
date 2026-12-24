import Link from "next/link";
import { connection } from "next/server";
import { STATUS, gabungStatus, type Status } from "@/lib/status";
import { createClient } from "@/lib/supabase/server";
import { arsipkanSkill, tambahSkill, ubahSkill } from "./actions";
import { ubahStatus } from "./status";
import Simpan from "@/app/Simpan";

type Skill = {
  id: string;
  parent_id: string | null;
  name: string;
  description: string | null;
};

type Catatan = { skill_id: string; status: Status; changed_at: string };

const input = "rounded border px-2 py-1";
const tombol = "rounded border px-3 py-1";

function tanggal(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  });
}

function statusSkill(id: string, skills: Skill[], catatan: Map<string, Catatan>): Status {
  const anak = skills.filter((s) => s.parent_id === id);
  if (anak.length === 0) return catatan.get(id)?.status ?? "Belum";
  return gabungStatus(anak.map((a) => statusSkill(a.id, skills, catatan)));
}

function FormTambah({ parentId, label }: { parentId?: string; label: string }) {
  return (
    <form action={tambahSkill} className="flex gap-2">
      <input type="hidden" name="parent_id" value={parentId ?? ""} />
      <input name="name" placeholder={label} required className={input} />
      <Simpan className={tombol}>Tambah</Simpan>
    </form>
  );
}

function Cabang({
  skills,
  catatan,
  parentId,
}: {
  skills: Skill[];
  catatan: Map<string, Catatan>;
  parentId: string | null;
}) {
  const anak = skills.filter((s) => s.parent_id === parentId);
  if (anak.length === 0) return null;

  return (
    <ul className={parentId ? "cabang" : "pohon"}>
      {anak.map((s) => {
        const punyaAnak = skills.some((a) => a.parent_id === s.id);
        const status = statusSkill(s.id, skills, catatan);
        const terakhir = catatan.get(s.id);

        return (
          <li key={s.id}>
            <details>
              <summary className="simpul">
                <span className="permata" aria-hidden>
                  {status === "Sudah Praktik" ? "◆" : status === "Belajar" ? "◈" : "◇"}
                </span>
                <span>
                  <b>{s.name}</b>
                  <small>{status}</small>
                </span>
              </summary>
              <div className="my-2 flex flex-col items-start gap-2 rounded-xl border bg-panel p-3">
                <Link href={`/skill/${s.id}`} className="underline">Tier &amp; evidence</Link>
                {!punyaAnak && (
                  <form action={ubahStatus} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    {STATUS.map((pilihan) => (
                      <Simpan
                        key={pilihan}
                        name="status"
                        value={pilihan}
                        disabled={pilihan === status}
                        className={`${tombol} disabled:font-bold disabled:underline`}
                      >
                        {pilihan}
                      </Simpan>
                    ))}
                    {terakhir && <span className="text-sm">sejak {tanggal(terakhir.changed_at)}</span>}
                  </form>
                )}
                <form action={ubahSkill} className="flex flex-col items-start gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input name="name" defaultValue={s.name} required className={input} />
                  <textarea name="description" defaultValue={s.description ?? ""} placeholder="Deskripsi" className={input} />
                  <Simpan className={tombol}>Simpan</Simpan>
                </form>
                <FormTambah parentId={s.id} label="Subskill baru" />
                <form action={arsipkanSkill}>
                  <input type="hidden" name="id" value={s.id} />
                  <Simpan className={`${tombol} text-red-600`}>
                    Arsipkan (beserta subskill)
                  </Simpan>
                </form>
              </div>
            </details>
            <Cabang skills={skills} catatan={catatan} parentId={s.id} />
          </li>
        );
      })}
    </ul>
  );
}

export default async function SkillTree() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("skill_nodes")
    .select("id, parent_id, name, description")
    .is("archived_at", null)
    .order("position")
    .order("created_at");

  if (error) return <p className="text-red-600">Gagal memuat: {error.message}</p>;

  const riwayat = await supabase
    .from("skill_status_now")
    .select("skill_id, status, changed_at");

  if (riwayat.error) {
    return <p className="text-red-600">Gagal memuat status: {riwayat.error.message}</p>;
  }

  const catatan = new Map((riwayat.data as Catatan[]).map((c) => [c.skill_id, c]));

  return (
    <div className="flex flex-col gap-4">
      <details className="tambah border">
        <summary>＋ Skill utama baru</summary>
        <FormTambah label="Nama skill" />
      </details>
      <Cabang skills={data} catatan={catatan} parentId={null} />
    </div>
  );
}