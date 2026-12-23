import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";

const MENU = [
  ["/skills", "Skill Tree"],
  ["/journey", "Journey"],
  ["/projects", "Projects"],
  ["/inventory", "Inventory"],
  ["/uang", "Uang"],
  ["/rapor", "Rapor"],
  ["/arsip", "Arsip"],
] as const;

type Skill = { id: string; parent_id: string | null };

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

// Leaf aktif: skill di bawah cabang yang diarsipkan tidak ikut dihitung.
function cariLeaf(skills: Skill[], parentId: string | null): Skill[] {
  return skills
    .filter((s) => s.parent_id === parentId)
    .flatMap((s) => {
      const bawah = cariLeaf(skills, s.id);
      return skills.some((a) => a.parent_id === s.id) ? bawah : [s];
    });
}

function batasKedaluwarsa() {
  // en-CA menghasilkan format YYYY-MM-DD.
  return new Date(Date.now() + 30 * 86_400_000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
}

function Kartu({ judul, href, children }: { judul: string; href: string; children: React.ReactNode }) {
  return (
    <section className="rounded border p-3">
      <h2 className="font-bold">
        <Link href={href} className="underline">{judul}</Link>
      </h2>
      {children}
    </section>
  );
}

async function Ringkasan() {
  await connection();
  const supabase = await createClient();
  const [skills, status, setelan, bulanan, projects, journey, dokumen, evaluasi] = await Promise.all([
    supabase.from("skill_nodes").select("id, parent_id").is("archived_at", null),
    supabase.from("skill_status_now").select("skill_id, status"),
    supabase.from("finance_settings").select("saldo_awal").maybeSingle(),
    supabase.from("finance_monthly").select("masuk, keluar"),
    supabase
      .from("projects")
      .select("id, name, progress")
      .eq("status", "Active")
      .is("archived_at", null),
    supabase
      .from("journey_entries")
      .select("id, title, category, tanggal")
      .is("archived_at", null)
      .order("tanggal", { ascending: false })
      .order("id", { ascending: false })
      .limit(5),
    supabase
      .from("resources")
      .select("id, name, kedaluwarsa")
      .eq("status", "Active")
      .is("archived_at", null)
      .lte("kedaluwarsa", batasKedaluwarsa())
      .order("kedaluwarsa"),
    supabase
      .from("monthly_reviews")
      .select("fokus")
      .neq("fokus", "")
      .order("bulan", { ascending: false })
      .limit(1),
  ]);

  const gagal =
    skills.error ?? status.error ?? setelan.error ?? bulanan.error ??
    projects.error ?? journey.error ?? dokumen.error ?? evaluasi.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  const statusSkill = new Map(status.data!.map((s) => [s.skill_id, s.status]));
  const leaf = cariLeaf(skills.data!, null);
  const jumlah = (nama: string) =>
    leaf.filter((s) => (statusSkill.get(s.id) ?? "Belum") === nama).length;
  const saldo = bulanan.data!.reduce(
    (total, b) => total + b.masuk - b.keluar,
    setelan.data?.saldo_awal ?? 0,
  );
  const fokus = evaluasi.data![0]?.fokus;

  return (
    <div className="flex flex-col gap-3">
      {dokumen.data!.length > 0 && (
        <Kartu judul="⚠ Perlu perhatian" href="/inventory">
          {dokumen.data!.map((d) => (
            <p key={d.id}>{d.name}, berlaku sampai {d.kedaluwarsa}</p>
          ))}
        </Kartu>
      )}
      <Kartu judul="Fokus sekarang" href="/rapor">
        <p className="whitespace-pre-line">{fokus ?? "Belum diisi di Rapor."}</p>
      </Kartu>
      <Kartu judul="Skill" href="/skills">
        <p>Belum {jumlah("Belum")} · Belajar {jumlah("Belajar")} · Sudah Praktik {jumlah("Sudah Praktik")}</p>
      </Kartu>
      <Kartu judul="Project aktif" href="/projects">
        {projects.data!.length === 0 && <p>Belum ada.</p>}
        {projects.data!.map((p) => (
          <p key={p.id}>{p.name}, {p.progress}%</p>
        ))}
      </Kartu>
      <Kartu judul="Saldo" href="/uang">
        <p className="text-2xl font-bold">{rupiah(saldo)}</p>
      </Kartu>
      <Kartu judul="Terbaru" href="/journey">
        {journey.data!.length === 0 && <p>Belum ada catatan.</p>}
        {journey.data!.map((j) => (
          <p key={j.id}>{j.tanggal} [{j.category}] {j.title}</p>
        ))}
      </Kartu>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">REAL LIFE RPG</h1>
        <form action={logout}>
          <button type="submit" className="rounded border px-3 py-1">Keluar</button>
        </form>
      </div>
      <nav className="mb-4 flex flex-wrap gap-3">
        {MENU.map(([href, label]) => (
          <Link key={href} href={href} className="underline">{label}</Link>
        ))}
      </nav>
      <Suspense fallback={<p>Memuat...</p>}>
        <Ringkasan />
      </Suspense>
    </main>
  );
}
