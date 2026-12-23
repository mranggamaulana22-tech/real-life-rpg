"use server";

import { revalidatePath } from "next/cache";
import { ARSIP } from "@/lib/arsip";
import { createClient } from "@/lib/supabase/server";

export async function kembalikan(formData: FormData) {
  const tabel = String(formData.get("tabel"));
  if (!ARSIP.some((a) => a.tabel === tabel)) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from(tabel)
    .update({ archived_at: null })
    .eq("id", String(formData.get("id")));

  if (error) throw new Error(error.message);
  revalidatePath("/arsip");
}
