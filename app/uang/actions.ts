"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function teks(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function selesai(error: { message: string } | null) {
  if (error) throw new Error(error.message);
  revalidatePath("/uang");
}

export async function simpanSaldoAwal(formData: FormData) {
  const isian = teks(formData, "saldo_awal");
  const saldo = Number(isian);
  if (!isian || !Number.isSafeInteger(saldo)) return;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return;

  const { error } = await supabase
    .from("finance_settings")
    .upsert({ user_id: data.claims.sub, saldo_awal: saldo });
  selesai(error);
}

export async function simpanTransaksi(formData: FormData) {
  const title = teks(formData, "title");
  const amount = Number(teks(formData, "amount"));
  const tanggal = teks(formData, "tanggal");
  if (!title || !tanggal || !Number.isSafeInteger(amount) || amount <= 0) return;

  const isi = {
    title,
    amount,
    tanggal,
    type: teks(formData, "type"),
    category: teks(formData, "category") || "Lainnya",
    description: teks(formData, "description") || null,
  };

  const id = teks(formData, "id");
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("transactions").update(isi).eq("id", id)
    : await supabase.from("transactions").insert(isi);
  selesai(error);
}

export async function arsipkanTransaksi(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", teks(formData, "id"));
  selesai(error);
}
