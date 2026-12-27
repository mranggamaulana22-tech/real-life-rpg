import Link from "next/link";

// Bingkai bersama semua halaman fitur: gambar benda di atas, lalu isinya.
export default function Layar({
  judul,
  gambar,
  kembali = "/",
  labelKembali = "Kamar",
  pendek = false,
  children,
}: {
  judul: string;
  gambar: string;
  kembali?: string;
  labelKembali?: string;
  pendek?: boolean; // kepala lebih rendah, untuk halaman yang butuh ruang
  children: React.ReactNode;
}) {
  return (
    <main className="layar mx-auto w-full max-w-md pb-16">
      <div className={pendek ? "kepala pendek" : "kepala"} style={{ backgroundImage: `url(/art/${gambar}.jpg)` }}>
        <Link href={kembali} className="kembali">‹ {labelKembali}</Link>
        <h1>{judul}</h1>
      </div>
      <div className="flex flex-col gap-3 px-3">{children}</div>
    </main>
  );
}
