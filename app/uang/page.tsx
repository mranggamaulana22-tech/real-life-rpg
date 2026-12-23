import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { arsipkanTransaksi, simpanSaldoAwal, simpanTransaksi } from "./actions";

type Transaksi = {
  id: number;
  title: string;
  amount: number;
  type: "masuk" | "keluar";
  category: string;
  tanggal: string;
  description: string | null;
};
type Bulan = { bulan: string; masuk: number; keluar: number };

const input = "w-full rounded border bg-background px-2 py-1";
const tombol = "rounded border px-3 py-1";

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function FormTransaksi({ hariIni, data }: { hariIni: string; data?: Transaksi }) {
  return (
    <form action={simpanTransaksi} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={data?.id ?? ""} />
      <select name="type" defaultValue={data?.type ?? "keluar"} className={input}>
        <option value="keluar">Pengeluaran</option>
        <option value="masuk">Pemasukan</option>
      </select>
      <input name="title" defaultValue={data?.title} placeholder="Judul" required className={input} />
      <input name="amount" type="number" min="1" step="1" defaultValue={data?.amount} placeholder="Jumlah (Rp)" required className={input} />
      <input name="category" defaultValue={data?.category} placeholder="Kategori, mis. Bensin" className={input} />
      <input name="tanggal" type="date" defaultValue={data?.tanggal ?? hariIni} required className={input} />
      <textarea name="description" defaultValue={data?.description ?? ""} placeholder="Catatan (opsional)" className={input} />
      <button type="submit" className={tombol}>{data ? "Simpan" : "Catat"}</button>
    </form>
  );
}

async function Isi() {
  await connection();
  const supabase = await createClient();
  const [setelan, bulanan, transaksi] = await Promise.all([
    supabase.from("finance_settings").select("saldo_awal").maybeSingle(),
    supabase.from("finance_monthly").select("bulan, masuk, keluar").order("bulan", { ascending: false }),
    supabase
      .from("transactions")
      .select("id, title, amount, type, category, tanggal, description")
      .is("archived_at", null)
      .order("tanggal", { ascending: false })
      .order("id", { ascending: false })
      .limit(100),
  ]);

  const gagal = setelan.error ?? bulanan.error ?? transaksi.error;
  if (gagal) return <p className="text-red-600">Gagal memuat: {gagal.message}</p>;

  const saldoAwal: number = setelan.data?.saldo_awal ?? 0;
  const bulan = bulanan.data as Bulan[];
  const saldo = bulan.reduce((total, b) => total + b.masuk - b.keluar, saldoAwal);
  // en-CA menghasilkan format YYYY-MM-DD.
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-2xl font-bold">{rupiah(saldo)}</p>

      <details className="rounded border p-3">
        <summary className="cursor-pointer">Saldo awal: {rupiah(saldoAwal)}</summary>
        <form action={simpanSaldoAwal} className="mt-3 flex gap-2">
          <input name="saldo_awal" type="number" step="1" defaultValue={saldoAwal} required className={input} />
          <button type="submit" className={tombol}>Simpan</button>
        </form>
      </details>

      <FormTransaksi hariIni={hariIni} />

      {bulan.length > 0 && (
        <section>
          <h2 className="font-bold">Ringkasan bulanan</h2>
          {bulan.map((b) => (
            <p key={b.bulan}>
              {b.bulan.slice(0, 7)}: masuk {rupiah(b.masuk)}, keluar {rupiah(b.keluar)}, selisih {rupiah(b.masuk - b.keluar)}
            </p>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Transaksi (100 terbaru)</h2>
        {(transaksi.data as Transaksi[]).map((t) => (
          <details key={t.id} className="rounded border p-3">
            <summary className="cursor-pointer">
              {t.tanggal} · {t.title} · {t.type === "masuk" ? "+" : "−"}{rupiah(t.amount)}
            </summary>
            <div className="mt-3 flex flex-col gap-2">
              <FormTransaksi hariIni={hariIni} data={t} />
              <form action={arsipkanTransaksi}>
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className={`${tombol} text-red-600`}>Arsipkan</button>
              </form>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}

export default function UangPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Uang</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Isi />
      </Suspense>
    </main>
  );
}
