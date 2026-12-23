"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function simpanCatatan(formData: FormData) {
  const title = teks(formData, "title");
  if (!title) return;

  const isi = {
    title,
    category: teks(formData, "category"),
    tanggal: teks(formData, "tanggal") || undefined,
    description: teks(formData, "description") || null,
    pelajaran: teks(formData, "pelajaran") || null,
    skill_id: teks(formData, "skill_id") || null,
  };

  const id = teks(formData, "id");
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("journey_entries").update(isi).eq("id", id)
    : await supabase.from("journey_entries").insert(isi);

  if (error) throw new Error(error.message);
  revalidatePath("/journey");
}

export async function arsipkanCatatan(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("journey_entries")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));

  if (error) throw new Error(error.message);
  revalidatePath("/journey");
}
