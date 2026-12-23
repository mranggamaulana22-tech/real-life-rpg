import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { simpanEvaluasi } from "./actions";

const input = "w-full rounded border bg-background px-2 py-1";
const tombol = "rounded border px-3 py-1";

const EVALUASI = [
  ["baik", "Yang berjalan baik"],
  ["belum", "Yang belum tercapai"],
  ["hambatan", "Hambatan"],
  ["pelajaran", "Pelajaran"],
  ["fokus", "Fokus berikutnya"],
] as const;

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function Bagian({ judul, isi }: { judul: string; isi: string[] }) {
  return (
    <section>
      <h2 className="font-bold">{judul}</h2>
      {isi.length === 0 && <p className="opacity-70">Tidak ada catatan.</p>}
      {isi.map((teks, i) => (
        <p key={i}>• {teks}</p>
      ))}
    </section>
  );
}

async function Rapor({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  await connection();
  const diminta = (await searchParams).bulan ?? "";
  // en-CA menghasilkan format YYYY-MM-DD.
  const bulanIni = new Date()
    .toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
    .slice(0, 7);
  const bulan = /^\d{4}-(0[1-9]|1[0-2])$/.test(diminta) ? diminta : bulanIni;

  const [tahun, ke] = bulan.split("-").map(Number);
  const awal = `${bulan}-01`;
  const berikut = new Date(Date.UTC(tahun, ke, 1)).toISOString().slice(0, 10);
  // Batas bulan untuk kolom waktu mengikuti WIB.
  const dari = `${awal}T00:00:00+07:00`;
  const sampai = `${berikut}T00:00:00+07:00`;

  const supabase = await createClient();
  const [journey, status, tier, evidence, uang, skills, evaluasi] = await Promise.all([
    supabase
      .from("journey_entries")
      .select("title, category, tanggal")
      .is("archived_at", null)
      .gte("tanggal", awal)
      .lt("tanggal", berikut)
      .order("tanggal"),
    supabase
      .from("skill_status_history")
      .select("skill_id, status, changed_at")
      .gte("changed_at", dari)
      .lt("changed_at", sampai)
      .order("changed_at"),
    supabase
      .from("skill_tier_history")
      .select("skill_id, tier")
      .gte("changed_at", dari)
      .lt("changed_at", sampai)
      .order("changed_at"),
    supabase
      .from("skill_evidence")
      .select("skill_id, title")
      .is("archived_at", null)
      .gte("tanggal", awal)
      .lt("tanggal", berikut)
      .order("tanggal"),
    supabase.from("finance_monthly").select("masuk, keluar").eq("bulan", awal).maybeSingle(),
    supabase.from("skill_nodes").select("id, name"),
    supabase.from("monthly_reviews").select("*").eq("bulan", awal).maybeSingle(),
  ]);

  const gagal =
    journey.error ?? status.error ?? tier.error ?? evidence.error ??
    uang.error ?? skills.error ?? evaluasi.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  const nama = new Map(skills.data!.map((s) => [s.id, s.name]));
  // Hanya status terakhir tiap skill di bulan ini.
  const statusAkhir = new Map(status.data!.map((s) => [s.skill_id, s.status]));
  const masuk: number = uang.data?.masuk ?? 0;
  const keluar: number = uang.data?.keluar ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <form className="flex gap-2">
        <input type="month" name="bulan" defaultValue={bulan} className={input} />
        <button type="submit" className={tombol}>Lihat</button>
      </form>

      <Bagian
        judul="Journey"
        isi={journey.data!.map((j) => `${j.tanggal} [${j.category}] ${j.title}`)}
      />
      <Bagian
        judul="Perubahan status skill"
        isi={[...statusAkhir].map(([id, s]) => `${nama.get(id)}: ${s}`)}
      />
      <Bagian judul="Naik tier" isi={tier.data!.map((t) => `${nama.get(t.skill_id)}: ${t.tier}`)} />
      <Bagian
        judul="Evidence baru"
        isi={evidence.data!.map((e) => `${nama.get(e.skill_id)}: ${e.title}`)}
      />
      <Bagian
        judul="Uang"
        isi={[
          `Masuk ${rupiah(masuk)}`,
          `Keluar ${rupiah(keluar)}`,
          `Selisih ${rupiah(masuk - keluar)}`,
        ]}
      />

      <form key={bulan} action={simpanEvaluasi} className="flex flex-col gap-2 border-t pt-4">
        <h2 className="font-bold">Refleksi gw</h2>
        <input type="hidden" name="bulan" value={bulan} />
        {EVALUASI.map(([key, label]) => (
          <label key={key}>
            {label}
            <textarea name={key} defaultValue={evaluasi.data?.[key] ?? ""} className={input} />
          </label>
        ))}
        <button type="submit" className={tombol}>Simpan refleksi</button>
      </form>
    </div>
  );
}

export default function RaporPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Rapor Bulanan</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Rapor searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
