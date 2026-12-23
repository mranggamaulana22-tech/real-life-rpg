import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TABEL = [
  ["skill_nodes", "id"],
  ["skill_status_history", "id"],
  ["skill_tier_history", "id"],
  ["tier_requirements", "id"],
  ["skill_evidence", "id"],
  ["journey_entries", "id"],
  ["projects", "id"],
  ["resources", "id"],
  ["finance_settings", "user_id"],
  ["transactions", "id"],
  ["monthly_reviews", "bulan"],
] as const;

export async function GET() {
  await connection();
  const supabase = await createClient();
  const { data: sesi } = await supabase.auth.getClaims();
  if (!sesi?.claims) return new Response("Harus login.", { status: 401 });

  const hasil: Record<string, unknown[]> = {};

  for (const [tabel, urut] of TABEL) {
    const baris: unknown[] = [];
    // Supabase membatasi jumlah baris per permintaan, jadi diambil bertahap.
    for (let dari = 0; ; dari = baris.length) {
      const { data, error } = await supabase
        .from(tabel)
        .select("*")
        .order(urut)
        .range(dari, dari + 999);
      if (error) return new Response(`Gagal: ${tabel}: ${error.message}`, { status: 500 });
      if (data.length === 0) break;
      baris.push(...data);
    }
    hasil[tabel] = baris;
  }

  const tanggal = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return new Response(JSON.stringify(hasil, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="real-life-rpg-${tanggal}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
