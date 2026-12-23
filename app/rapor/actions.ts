"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function simpanEvaluasi(formData: FormData) {
  const teks = (key: string) => String(formData.get(key) ?? "").trim();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return;

  const { error } = await supabase.from("monthly_reviews").upsert({
    user_id: data.claims.sub,
    bulan: `${teks("bulan")}-01`,
    baik: teks("baik"),
    belum: teks("belum"),
    hambatan: teks("hambatan"),
    pelajaran: teks("pelajaran"),
    fokus: teks("fokus"),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/rapor");
}
