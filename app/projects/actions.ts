"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function simpanProject(formData: FormData) {
  const name = teks(formData, "name");
  if (!name) return;

  const progress = Math.min(100, Math.max(0, Math.round(Number(teks(formData, "progress")) || 0)));
  const isi = {
    name,
    progress,
    category: teks(formData, "category"),
    status: teks(formData, "status"),
    description: teks(formData, "description") || null,
    hasil: teks(formData, "hasil") || null,
    mulai: teks(formData, "mulai") || null,
    target: teks(formData, "target") || null,
    selesai: teks(formData, "selesai") || null,
    skill_ids: formData.getAll("skill_ids").map(String),
  };

  const id = teks(formData, "id");
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("projects").update(isi).eq("id", id)
    : await supabase.from("projects").insert(isi);

  if (error) throw new Error(error.message);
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
