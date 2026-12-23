"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function simpanBarang(formData: FormData) {
  const name = teks(formData, "name");
  if (!name) return;

  const isi = {
    name,
    category: teks(formData, "category"),
    status: teks(formData, "status"),
    kondisi: teks(formData, "kondisi") || null,
    diperoleh: teks(formData, "diperoleh") || null,
    kedaluwarsa: teks(formData, "kedaluwarsa") || null,
    tujuan: teks(formData, "tujuan") || null,
    catatan: teks(formData, "catatan") || null,
    project_id: teks(formData, "project_id") || null,
  };

  const id = teks(formData, "id");
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("resources").update(isi).eq("id", id)
    : await supabase.from("resources").insert(isi);

  if (error) throw new Error(error.message);
  revalidatePath("/inventory");
}

export async function arsipkanBarang(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("resources")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));

  if (error) throw new Error(error.message);
  revalidatePath("/inventory");
}
