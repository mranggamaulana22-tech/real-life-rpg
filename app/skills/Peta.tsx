"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Simpan from "@/app/Simpan";
import { Medan } from "@/app/ui";
import { STATUS, gabungStatus, type Status } from "@/lib/status";
import { arsipkanSkill, tambahSkill, ubahSkill } from "./actions";
import { ubahStatus } from "./status";

export type Skill = { id: string; parent_id: string | null; name: string; description: string | null };

type Titik = { x: number; y: number };

const LEBAR = 360;

// Nama dipecah jadi paling banyak dua baris supaya tidak menabrak tetangganya.
function barisNama(nama: string): string[] {
  const hasil: string[] = [];
  for (const kata of nama.split(/\s+/)) {
    const akhir = hasil[hasil.length - 1];
    if (akhir !== undefined && `${akhir} ${kata}`.length <= 13) hasil[hasil.length - 1] = `${akhir} ${kata}`;
    else hasil.push(kata);
  }
  const dua = hasil.slice(0, 2).map((b) => (b.length > 14 ? `${b.slice(0, 13)}…` : b));
  if (hasil.length > 2) dua[1] = `${dua[1].slice(0, 12)}…`;
  return dua;
}

// Posisi anak: melingkar kalau sedikit, berbaris tiga kalau banyak.
function susun(n: number): { pusat: Titik; anak: Titik[]; tinggi: number } {
  if (n <= 8) {
    const pusat = { x: 180, y: 220 };
    const mulai = n === 4 ? -135 : -90;
    const anak = Array.from({ length: n }, (_, i) => {
      const sudut = ((mulai + (i * 360) / n) * Math.PI) / 180;
      return { x: pusat.x + Math.cos(sudut) * 122, y: pusat.y + Math.sin(sudut) * 155 };
    });
    return { pusat, anak, tinggi: 440 };
  }
  const anak = Array.from({ length: n }, (_, i) => ({
    x: 62 + (i % 3) * 118,
    y: 200 + Math.floor(i / 3) * 105,
  }));
  return { pusat: { x: 180, y: 66 }, anak, tinggi: 260 + Math.floor((n - 1) / 3) * 105 };
}

function Lingkaran({ r, jenis, isi }: { r: number; jenis: Status | "induk"; isi?: string }) {
  if (jenis === "induk")
    return (
      <>
        <circle r={r} fill="#0d1730" stroke="var(--biru)" strokeWidth="3" />
        <text y="5" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--foreground)">{isi}</text>
      </>
    );
  if (jenis === "Sudah Praktik")
    return (
      <>
        <circle r={r} fill="var(--biru)" />
        <text y={r * 0.35} textAnchor="middle" fontSize={r} fill="#0a1020">★</text>
      </>
    );
  if (jenis === "Belajar")
    return (
      <>
        <circle r={r} fill="#0d1730" stroke="var(--emas)" strokeWidth="2.5" />
        <path d={`M0 ${-r}a${r} ${r} 0 0 0 0 ${2 * r}z`} fill="var(--emas)" />
      </>
    );
  return <circle r={r} fill="#0d1730" stroke="#8090b8" strokeWidth="2" strokeDasharray="4 4" />;
}

export default function Peta({ skills, catatan }: { skills: Skill[]; catatan: [string, Status][] }) {
  const diminta = useSearchParams().get("s");
  const [gerak, setGerak] = useState<{ arah: "masuk" | "keluar"; dari: Titik }>({ arah: "masuk", dari: { x: 180, y: 220 } });

  const semua = new Map(skills.map((s) => [s.id, s]));
  const status = new Map(catatan);
  const anakDari = (id: string | null) => skills.filter((s) => s.parent_id === id);
  const leafDari = (id: string): Skill[] => {
    const anak = anakDari(id);
    return anak.length === 0 ? [semua.get(id)!] : anak.flatMap((a) => leafDari(a.id));
  };
  const statusDari = (id: string): Status => {
    const anak = anakDari(id);
    return anak.length === 0 ? (status.get(id) ?? "Belum") : gabungStatus(anak.map((a) => statusDari(a.id)));
  };
  const hitung = (daftar: Skill[]) => `${daftar.filter((s) => status.get(s.id) === "Sudah Praktik").length}/${daftar.length}`;

  // Jalur dari akar ke skill yang sedang di tengah. Skill terarsip atau tidak dikenal = kembali ke akar.
  const jalur: Skill[] = [];
  for (let s = diminta ? semua.get(diminta) : undefined; s; s = s.parent_id ? semua.get(s.parent_id) : undefined) jalur.unshift(s);
  const putus = jalur.length > 0 && jalur[0].parent_id !== null;
  if (putus) jalur.length = 0;
  const pusat = jalur[jalur.length - 1];

  const anak = anakDari(pusat?.id ?? null);
  const tata = susun(anak.length);
  const belajar = skills.filter((s) => anakDari(s.id).length === 0 && status.get(s.id) === "Belajar" && jalurUtuh(s));

  function jalurUtuh(s: Skill): boolean {
    return s.parent_id === null || (semua.has(s.parent_id) && jalurUtuh(semua.get(s.parent_id)!));
  }

  // Posisi disimpan di alamat, jadi tombol kembali di HP naik satu tingkat.
  function ke(id: string | null, arah: "masuk" | "keluar", dari: Titik = tata.pusat) {
    setGerak({ arah, dari });
    window.history.pushState(null, "", id ? `/skills?s=${id}` : "/skills");
  }

  async function arsipkan(data: FormData) {
    const induk = pusat?.parent_id;
    await arsipkanSkill(data);
    window.history.replaceState(null, "", induk ? `/skills?s=${induk}` : "/skills");
  }

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Posisi" className="flex flex-wrap items-center gap-1 text-sm">
        <button type="button" className="px-3" onClick={() => ke(null, "keluar")} disabled={!pusat}>Semua skill</button>
        {jalur.map((s, i) => (
          <span key={s.id} className="flex items-center gap-1">
            <span aria-hidden>›</span>
            <button type="button" className="px-3" onClick={() => ke(s.id, "keluar")} disabled={i === jalur.length - 1}>{s.name}</button>
          </span>
        ))}
      </nav>

      <svg viewBox={`0 0 ${LEBAR} ${tata.tinggi}`} className="peta w-full" role="group" aria-label={`Peta ${pusat?.name ?? "semua skill"}`}>
        <g
          key={pusat?.id ?? "akar"}
          className={gerak.arah === "masuk" ? "peta-masuk" : "peta-keluar"}
          style={{ transformOrigin: `${gerak.dari.x}px ${gerak.dari.y}px` }}
        >
          {tata.anak.map((t, i) => (
            <line key={anak[i].id} className="peta-garis" x1={tata.pusat.x} y1={tata.pusat.y} x2={t.x} y2={t.y} />
          ))}

          <g transform={`translate(${tata.pusat.x} ${tata.pusat.y})`}>
            <g className="peta-pusat">
              <Lingkaran
                r={42}
                jenis={!pusat ? "induk" : anak.length ? "induk" : statusDari(pusat.id)}
                isi={hitung(pusat ? leafDari(pusat.id) : anakDari(null).flatMap((a) => leafDari(a.id)))}
              />
            </g>
            <text className="peta-nama" y="62" textAnchor="middle" fontSize="15" fontWeight="800">{pusat?.name ?? "Skill gw"}</text>
          </g>

          {anak.map((s, i) => {
            const t = tata.anak[i];
            const cucu = anakDari(s.id);
            const st = statusDari(s.id);
            const buka = () => ke(s.id, "masuk", t);
            return (
              <g key={s.id} transform={`translate(${t.x} ${t.y})`}>
                <g
                  className="peta-simpul"
                  style={{ animationDelay: `${i * -0.7}s` }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${s.name}, ${st}${cucu.length ? `, ${cucu.length} sub` : ""}`}
                  onClick={buka}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && buka()}
                >
                  <circle r="34" fill="transparent" />
                  {/* Titik kecil: isi cabang yang ada di dalamnya. */}
                  {cucu.slice(0, 7).map((c, j) => {
                    const sudut = Math.PI * (1.05 + (0.9 * (j + 0.5)) / Math.min(cucu.length, 7));
                    const x = Math.cos(sudut) * 38;
                    const y = Math.sin(sudut) * 38;
                    return (
                      <g key={c.id}>
                        <line x1="0" y1="0" x2={x} y2={y} stroke="var(--biru)" strokeOpacity=".3" />
                        <circle cx={x} cy={y} r="3.5" fill="var(--biru)" />
                      </g>
                    );
                  })}
                  <Lingkaran r={cucu.length ? 23 : 17} jenis={cucu.length ? "induk" : st} isi={hitung(leafDari(s.id))} />
                  <text className="peta-nama" y={cucu.length ? 38 : 32} textAnchor="middle" fontSize="12">
                    {barisNama(s.name).map((b, j) => (
                      <tspan key={j} x="0" dy={j ? 13 : 0}>{b}</tspan>
                    ))}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* key: isian form dikosongkan saat pindah skill */}
      <div key={pusat?.id ?? "akar"} className="flex flex-col gap-3">
        <details className="tambah border">
          <summary>{pusat ? `＋ Sub skill di ${pusat.name}` : "＋ Skill utama baru"}</summary>
          <form action={tambahSkill} className="flex flex-col gap-2">
            <input type="hidden" name="parent_id" value={pusat?.id ?? ""} />
            <Medan label="Nama skill">
              <input name="name" required maxLength={80} className="w-full border px-2 py-1" />
            </Medan>
            <Simpan className="px-3 py-1">Tambah</Simpan>
          </form>
        </details>

        {pusat && (
          <section className="flex flex-col gap-3 border p-3">
            {anak.length === 0 ? (
              <form action={ubahStatus} className="flex flex-col gap-2">
                <input type="hidden" name="id" value={pusat.id} />
                <h2 className="font-bold">Status</h2>
                <div className="flex flex-wrap gap-2">
                  {STATUS.map((pilihan) => {
                    const aktif = pilihan === statusDari(pusat.id);
                    return (
                      <Simpan key={pilihan} name="status" value={pilihan} disabled={aktif} className="px-3 py-1">
                        {aktif ? `✓ ${pilihan}` : pilihan}
                      </Simpan>
                    );
                  })}
                </div>
              </form>
            ) : (
              <p className="text-sm">{statusDari(pusat.id)}, mengikuti sub skillnya. Ketuk buletan untuk masuk.</p>
            )}
            <Link href={`/skill/${pusat.id}`} className="underline">Tier &amp; evidence ›</Link>
          </section>
        )}

        {pusat && (
          <details className="border p-3">
            <summary>✎ Ubah atau arsipkan</summary>
            <form action={ubahSkill} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="id" value={pusat.id} />
              <input name="name" defaultValue={pusat.name} required className="w-full border px-2 py-1" aria-label="Nama" />
              <textarea name="description" defaultValue={pusat.description ?? ""} placeholder="Deskripsi" className="w-full border px-2 py-1" />
              <Simpan className="px-3 py-1">Simpan</Simpan>
            </form>
            <form action={arsipkan} className="mt-2">
              <input type="hidden" name="id" value={pusat.id} />
              <Simpan className="w-full px-3 py-1 text-red-400">Arsipkan (beserta sub skill)</Simpan>
            </form>
          </details>
        )}
      </div>

      {!pusat && belajar.length > 0 && (
        <section className="flex flex-col gap-2 border p-3">
          <h2 className="font-bold">Lagi dipelajari</h2>
          {belajar.map((s) => (
            <button key={s.id} type="button" className="flex items-center justify-between px-3 text-left" onClick={() => ke(s.id, "masuk")}>
              <span>◐ {s.name}</span>
              <span aria-hidden>›</span>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
