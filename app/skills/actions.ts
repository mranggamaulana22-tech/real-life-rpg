"use server";

import { revalidatePath } from "next/cache";
import { parseTeks } from "@/lib/parser";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function tambahSkill(formData: FormData) {
  const name = teks(formData, "name");
  if (!name) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("skill_nodes")
    .insert({ name, parent_id: teks(formData, "parent_id") || null });

  if (error) throw new Error(error.message);
  revalidatePath("/skills");
}

export async function ubahSkill(formData: FormData) {
  const name = teks(formData, "name");
  if (!name) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("skill_nodes")
    .update({ name, description: teks(formData, "description") || null })
    .eq("id", teks(formData, "id"));

  if (error) throw new Error(error.message);
  revalidatePath("/skills");
}

export async function arsipkanSkill(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("skill_nodes")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));

  if (error) throw new Error(error.message);
  revalidatePath("/skills");
}

export async function imporSkill(isi: string): Promise<string | null> {
  const { baris, errors } = parseTeks(isi);
  if (errors.length) return errors[0];
  if (!baris.length) return "Teks masih kosong.";

  const sekarang = Date.now();
  const induk: string[] = [];
  const rows = baris.map(({ name, level }, i) => {
    const id = crypto.randomUUID();
    induk[level] = id;
    return {
      id,
      name,
      parent_id: level ? induk[level - 1] : null,
      // Selisih 1 ms per baris supaya urutan teks tetap terjaga.
      created_at: new Date(sekarang + i).toISOString(),
    };
  });

  const supabase = await createClient();
  const { error } = await supabase.from("skill_nodes").insert(rows);
  if (error) return error.message;

  revalidatePath("/skills");
  return null;
}
