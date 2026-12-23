import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { tierBerikutnya, type Tier } from "@/lib/tier";
import { createClient } from "@/lib/supabase/server";
import {
  arsipkanEvidence,
  naikTier,
  tambahEvidence,
  tambahSyarat,
  ubahSyarat,
} from "./actions";

const input = "w-full rounded border px-2 py-1";
const tombol = "rounded border px-3 py-1 disabled:opacity-40";

function tanggal(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  });
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const [skill, riwayat, syarat, bukti] = await Promise.all([
    supabase.from("skill_nodes").select("name").eq("id", id).maybeSingle(),
    supabase
      .from("skill_tier_history")
      .select("id, tier, changed_at")
      .eq("skill_id", id)
      .order("changed_at", { ascending: false }),
    supabase
      .from("tier_requirements")
      .select("id, tier, isi, terpenuhi")
      .eq("skill_id", id)
      .is("archived_at", null)
      .order("id"),
    supabase
      .from("skill_evidence")
      .select("id, title, url, description, tanggal, created_at")
      .eq("skill_id", id)
      .is("archived_at", null)
      .order("tanggal", { ascending: false }),
  ]);

  const gagal = skill.error ?? riwayat.error ?? syarat.error ?? bukti.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;
  if (!skill.data) notFound();

  const terakhir = riwayat.data![0];
  const tier = (terakhir?.tier ?? "Novice") as Tier;
  const tujuan = tierBerikutnya(tier);
  const daftar = syarat.data!.filter((s) => s.tier === tujuan);
  const adaBuktiBaru = bukti.data!.some(
    (b) => !terakhir || new Date(b.created_at) > new Date(terakhir.changed_at),
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">{skill.data.name}</h1>
        <p>Tier sekarang: <b>{tier}</b></p>
      </div>

      {tujuan && (
        <section className="flex flex-col gap-2">
          <h2 className="font-bold">Syarat menuju {tujuan}</h2>
          {daftar.map((s) => (
            <form key={s.id} action={ubahSyarat} className="flex items-center gap-2">
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="skill_id" value={id} />
              <button type="submit" name="aksi" value={s.terpenuhi ? "batal" : "centang"} className={tombol}>
                {s.terpenuhi ? "☑" : "☐"}
              </button>
              <span className="flex-1">{s.isi}</span>
              <button type="submit" name="aksi" value="arsip" className="text-sm underline">Arsipkan</button>
            </form>
          ))}
          <form action={tambahSyarat} className="flex gap-2">
            <input type="hidden" name="skill_id" value={id} />
            <input type="hidden" name="tier" value={tujuan} />
            <input name="isi" placeholder="Syarat baru" required className={input} />
            <button type="submit" className={tombol}>Tambah</button>
          </form>
          <form action={naikTier}>
            <input type="hidden" name="skill_id" value={id} />
            <input type="hidden" name="tujuan" value={tujuan} />
            <label className="mb-2 flex gap-2">
              <input type="checkbox" required /> Gw yakin sudah layak naik tier
            </label>
            <button type="submit" disabled={!adaBuktiBaru} className={tombol}>
              Naik ke {tujuan}
            </button>
            {!adaBuktiBaru && <p className="text-sm">Tambahkan evidence baru dulu.</p>}
          </form>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Evidence</h2>
        {bukti.data!.map((b) => (
          <div key={b.id} className="rounded border p-2">
            <p className="font-medium">{b.title}</p>
            <p className="text-sm">{tanggal(b.tanggal)}</p>
            {b.description && <p>{b.description}</p>}
            {b.url && (
              <a href={b.url} target="_blank" rel="noreferrer" className="break-all underline">
                {b.url}
              </a>
            )}
            <form action={arsipkanEvidence}>
              <input type="hidden" name="id" value={b.id} />
              <input type="hidden" name="skill_id" value={id} />
              <button type="submit" className="text-sm underline">Arsipkan</button>
            </form>
          </div>
        ))}
        <form action={tambahEvidence} className="flex flex-col gap-2">
          <input type="hidden" name="skill_id" value={id} />
          <input name="title" placeholder="Judul evidence" required className={input} />
          <textarea name="description" placeholder="Deskripsi" className={input} />
          <input name="url" type="url" pattern="https?://.+" placeholder="https://..." className={input} />
          <input name="tanggal" type="date" className={input} />
          <button type="submit" className={tombol}>Tambah evidence</button>
        </form>
      </section>

      {riwayat.data!.length > 0 && (
        <section>
          <h2 className="font-bold">Riwayat tier</h2>
          {riwayat.data!.map((r) => (
            <p key={r.id}>{r.tier}, {tanggal(r.changed_at)}</p>
          ))}
        </section>
      )}
    </div>
  );
}

export default function SkillPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/skills" className="underline">← Skill Tree</Link>
      <div className="mt-4">
        <Suspense fallback={<p>Memuat...</p>}>
          <Detail params={params} />
        </Suspense>
      </div>
    </main>
  );
}
