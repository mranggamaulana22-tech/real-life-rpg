"use server";

import { revalidatePath } from "next/cache";
import { tierBerikutnya, type Tier } from "@/lib/tier";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function selesai(error: { message: string } | null, skillId: string) {
  if (error) throw new Error(error.message);
  revalidatePath(`/skill/${skillId}`);
}

export async function tambahSyarat(formData: FormData) {
  const skillId = teks(formData, "skill_id");
  const isi = teks(formData, "isi");
  if (!isi) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("tier_requirements")
    .insert({ skill_id: skillId, tier: teks(formData, "tier"), isi });
  selesai(error, skillId);
}

export async function ubahSyarat(formData: FormData) {
  const supabase = await createClient();
  const perubahan =
    teks(formData, "aksi") === "arsip"
      ? { archived_at: new Date().toISOString() }
      : { terpenuhi: teks(formData, "aksi") === "centang" };
  const { error } = await supabase
    .from("tier_requirements")
    .update(perubahan)
    .eq("id", teks(formData, "id"));
  selesai(error, teks(formData, "skill_id"));
}

export async function tambahEvidence(formData: FormData) {
  const skillId = teks(formData, "skill_id");
  const title = teks(formData, "title");
  const url = teks(formData, "url");
  if (!title || (url && !/^https?:\/\//i.test(url))) return;

  const supabase = await createClient();
  const { error } = await supabase.from("skill_evidence").insert({
    skill_id: skillId,
    title,
    url: url || null,
    description: teks(formData, "description") || null,
    tanggal: teks(formData, "tanggal") || undefined,
  });
  selesai(error, skillId);
}

export async function arsipkanEvidence(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("skill_evidence")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));
  selesai(error, teks(formData, "skill_id"));
}

export async function naikTier(formData: FormData) {
  const skillId = teks(formData, "skill_id");
  const supabase = await createClient();

  const riwayat = await supabase
    .from("skill_tier_history")
    .select("tier, changed_at")
    .eq("skill_id", skillId)
    .order("changed_at", { ascending: false })
    .limit(1);
  if (riwayat.error) throw new Error(riwayat.error.message);

  const terakhir = riwayat.data[0];
  const tujuan = tierBerikutnya((terakhir?.tier ?? "Novice") as Tier);
  // Tolak juga klik ganda: tujuan harus sama dengan yang dilihat di layar.
  if (!tujuan || tujuan !== teks(formData, "tujuan")) return;

  let bukti = supabase
    .from("skill_evidence")
    .select("id")
    .eq("skill_id", skillId)
    .is("archived_at", null)
    .limit(1);
  if (terakhir) bukti = bukti.gt("created_at", terakhir.changed_at);
  const { data, error } = await bukti;
  if (error) throw new Error(error.message);
  if (data.length === 0) return;

  const simpan = await supabase
    .from("skill_tier_history")
    .insert({ skill_id: skillId, tier: tujuan });
  selesai(simpan.error, skillId);
}
