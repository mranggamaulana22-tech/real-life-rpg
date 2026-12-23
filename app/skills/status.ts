"use server";

import { revalidatePath } from "next/cache";
import { STATUS, type Status } from "@/lib/status";
import { createClient } from "@/lib/supabase/server";

export async function ubahStatus(formData: FormData) {
  const status = String(formData.get("status")) as Status;
  if (!STATUS.includes(status)) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("skill_status_history")
    .insert({ skill_id: String(formData.get("id")), status });

  if (error) throw new Error(error.message);
  revalidatePath("/skills");
}
