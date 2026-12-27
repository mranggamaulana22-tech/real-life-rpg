import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { TIER, type Tier } from "@/lib/tier";
import type { Langkah } from "@/lib/project";
import Pasang from "./Pasang";
import Jam from "./Jam";
import Pembuka from "./Pembuka";
import Kamar, { type Benda } from "./Kamar";
import { logout } from "./login/actions";

type Skill = { id: string; parent_id: string | null; name: string };

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

// Leaf aktif: skill di bawah cabang yang diarsipkan tidak ikut dihitung.
function cariLeaf(skills: Skill[], akar: Skill): Skill[] {
  const anak = skills.filter((s) => s.parent_id === akar.id);
  return anak.length === 0 ? [akar] : anak.flatMap((a) => cariLeaf(skills, a));
}

function batasKedaluwarsa() {
  // en-CA menghasilkan format YYYY-MM-DD.
  return new Date(Date.now() + 30 * 86_400_000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
}

async function Isi() {
  await connection();
  const supabase = await createClient();
  const [skills, status, tiers, setelan, bulanan, projects, dokumen] =
    await Promise.all([
      supabase.from("skill_nodes").select("id, parent_id, name").is("archived_at", null),
      supabase.from("skill_status_now").select("skill_id, status"),
      supabase.from("skill_tier_history").select("skill_id, tier"),
      supabase.from("finance_settings").select("saldo_awal").maybeSingle(),
      supabase.from("finance_monthly").select("masuk, keluar"),
      supabase
        .from("projects")
        .select("id, name, progress, langkah")
        .eq("status", "Active")
        .is("archived_at", null)
        .order("id", { ascending: false }),
      supabase
        .from("resources")
        .select("id, name, kedaluwarsa")
        .eq("status", "Active")
        .is("archived_at", null)
        .lte("kedaluwarsa", batasKedaluwarsa()),
    ]);

  const gagal =
    skills.error ?? status.error ?? tiers.error ?? setelan.error ?? bulanan.error ??
    projects.error ?? dokumen.error;
  if (gagal) return <p className="p-4 text-red-400">Gagal memuat: {gagal.message}</p>;

  const statusSkill = new Map(status.data!.map((s) => [s.skill_id, s.status]));
  const leaf = skills.data!
    .filter((s) => s.parent_id === null)
    .flatMap((akar) => cariLeaf(skills.data!, akar));
  const praktik = leaf.filter((s) => statusSkill.get(s.id) === "Sudah Praktik").length;

  const aktif = new Set(skills.data!.map((s) => s.id));
  const tertinggi = tiers.data!
    .filter((t) => aktif.has(t.skill_id))
    .reduce((n, t) => Math.max(n, TIER.indexOf(t.tier as Tier)), 0);

  const saldo = bulanan.data!.reduce(
    (total, b) => total + b.masuk - b.keluar,
    setelan.data?.saldo_awal ?? 0,
  );

  const jumlahDokumen = dokumen.data!.length;
  // Main Quest diisi otomatis: project Active teratas dan skill yang sedang dipelajari.
  const [utama, ...lain] = projects.data!;
  const berikutnya = (utama?.langkah as Langkah[] | undefined)?.find((l) => !l.selesai)?.teks;
  const belajar = leaf.filter((s) => statusSkill.get(s.id) === "Belajar");

  const benda: Benda[] = [
    { href: "/uang", ikon: "brankas", label: "Brankas", info: rupiah(saldo), x: 130, y: 370 },
    {
      href: "/inventory",
      ikon: "dokumen",
      label: "Inventory",
      info: jumlahDokumen ? `${jumlahDokumen} segera habis` : "barang & dokumen",
      penting: jumlahDokumen > 0,
      x: 290,
      y: 440,
    },
    { href: "/arsip", ikon: "kotak", label: "Arsip", info: "simpanan lama", x: 130, y: 650 },
    { href: "/projects", ikon: "layar", label: "Projects", info: `${projects.data!.length} aktif`, x: 570, y: 285 },
    { href: "/journey", ikon: "buku", label: "Journey", info: "catat hari ini", x: 505, y: 495 },
    { href: "/rapor", ikon: "papan", label: "Rapor", info: "papan rencana", x: 1075, y: 215 },
    { href: "/skills", ikon: "pohon", label: "Skill Tree", info: `${praktik}/${leaf.length} praktik`, x: 1175, y: 440 },
  ];

  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto flex w-full max-w-md flex-col gap-2 p-3">
        <header className="flex items-center gap-3">
          <Link href="/profil" className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className="size-14 shrink-0 rounded-full border-2 bg-cover bg-center"
              style={{ backgroundImage: "url(/art/avatar.jpg)", borderColor: "var(--biru)" }}
            />
            <div className="min-w-0">
              <h1 className="font-bold">Rangga</h1>
              <p className="text-xs text-biru">✦ {TIER[tertinggi]}</p>
              <p className="text-xs opacity-70">Profil ›</p>
            </div>
          </Link>
          <Jam />
          <form action={logout}>
            <button type="submit" aria-label="Keluar" className="px-3 py-1">⏻</button>
          </form>
        </header>
        <Pasang diam />
        <section className="rounded-xl border bg-panel px-3 py-2" style={{ borderColor: "var(--emas)" }}>
          <h2 className="text-xs font-bold text-emas">🚩 MAIN QUEST</h2>
          {!utama && belajar.length === 0 && (
            <Link href="/projects" className="block py-1 text-sm">
              Belum ada. Tambah project atau mulai belajar skill ›
            </Link>
          )}
          {utama && (
            <Link href="/projects" className="flex items-center justify-between gap-2 py-1">
              <span className="min-w-0">
                <span className="block truncate">
                  🖥️ {utama.name} · {utama.progress}%
                  {lain.length > 0 && <span className="text-xs opacity-70"> +{lain.length} lainnya</span>}
                </span>
                {berikutnya && <span className="block truncate text-xs text-biru">Berikutnya: {berikutnya}</span>}
              </span>
              <span aria-hidden>›</span>
            </Link>
          )}
          {belajar.length > 0 && (
            <Link
              href={belajar.length === 1 ? `/skills?s=${belajar[0].id}` : "/skills"}
              className={`flex items-center justify-between gap-2 py-1 text-sm ${utama ? "border-t" : ""}`}
            >
              <span className="min-w-0 truncate">
                📖 Lagi belajar: {belajar.slice(0, 3).map((s) => s.name).join(", ")}
                {belajar.length > 3 && ` +${belajar.length - 3}`}
              </span>
              <span aria-hidden>›</span>
            </Link>
          )}
        </section>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <Kamar benda={benda} />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="fixed inset-0 overflow-y-auto bg-background">
      <Suspense fallback={<Pembuka />}>
        <Isi />
      </Suspense>
    </main>
  );
}