"use server";

import { revalidatePath } from "next/cache";
import { persen, type Langkah } from "@/lib/project";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function simpanProject(formData: FormData) {
  const name = teks(formData, "name");
  if (!name) return;

  const progress = Math.min(100, Math.max(0, Math.round(Number(teks(formData, "progress")) || 0)));
  const id = teks(formData, "id");
  const supabase = await createClient();

  // Centang lama dipertahankan untuk langkah yang tulisannya tidak berubah.
  let lama: Langkah[] = [];
  if (id) {
    const { data, error } = await supabase.from("projects").select("langkah").eq("id", id).single();
    if (error) throw new Error(error.message);
    lama = data.langkah;
  }
  const sisa = [...lama];
  const langkah: Langkah[] = teks(formData, "langkah")
    .split("\n")
    .map((baris) => baris.trim())
    .filter(Boolean)
    .map((baris) => {
      const i = sisa.findIndex((l) => l.teks === baris);
      const selesai = i >= 0 && sisa.splice(i, 1)[0].selesai;
      return { teks: baris, selesai };
    });

  const isi = {
    name,
    langkah,
    // Ada langkah: persen dihitung. Tidak ada: pakai angka yang diisi sendiri.
    progress: langkah.length ? persen(langkah) : progress,
    category: teks(formData, "category"),
    status: teks(formData, "status"),
    description: teks(formData, "description") || null,
    hasil: teks(formData, "hasil") || null,
    mulai: teks(formData, "mulai") || null,
    target: teks(formData, "target") || null,
    selesai: teks(formData, "selesai") || null,
    skill_ids: formData.getAll("skill_ids").map(String),
  };

  const { error } = id
    ? await supabase.from("projects").update(isi).eq("id", id)
    : await supabase.from("projects").insert(isi);

  if (error) throw new Error(error.message);
  revalidatePath("/projects");
}

export async function centangLangkah(formData: FormData) {
  const id = teks(formData, "id");
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("langkah").eq("id", id).single();
  if (error) throw new Error(error.message);

  const nomor = Number(teks(formData, "nomor"));
  const langkah = (data.langkah as Langkah[]).map((l, i) => (i === nomor ? { ...l, selesai: !l.selesai } : l));
  if (!langkah.length) return;

  const simpan = await supabase.from("projects").update({ langkah, progress: persen(langkah) }).eq("id", id);
  if (simpan.error) throw new Error(simpan.error.message);
  revalidatePath("/projects");
}

export async function arsipkanProject(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));

  if (error) throw new Error(error.message);
  revalidatePath("/projects");
}
