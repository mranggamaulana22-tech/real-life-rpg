import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import type { Status } from "@/lib/status";
import { createClient } from "@/lib/supabase/server";
import ImporTeks from "./ImporTeks";
import Peta, { type Skill } from "./Peta";

async function Isi() {
  await connection();
  const supabase = await createClient();
  const [skills, riwayat] = await Promise.all([
    supabase
      .from("skill_nodes")
      .select("id, parent_id, name, description")
      .is("archived_at", null)
      .order("position")
      .order("created_at"),
    supabase.from("skill_status_now").select("skill_id, status"),
  ]);
  const gagal = skills.error ?? riwayat.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  return (
    <Peta
      skills={skills.data as Skill[]}
      catatan={riwayat.data!.map((c) => [c.skill_id, c.status as Status])}
    />
  );
}

export default function SkillsPage() {
  return (
    <Layar judul="Skill Tree" gambar="pohon" pendek>
      <Suspense fallback={<Muat teks="Menumbuhkan pohon" rangka />}>
        <Isi />
      </Suspense>
      <ImporTeks />
      <Link href="/skills/daftar" className="text-center text-sm underline">Lihat sebagai daftar</Link>
    </Layar>
  );
}
