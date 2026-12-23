export type Baris = { name: string; level: number };

export function parseTeks(teks: string): { baris: Baris[]; errors: string[] } {
  const baris: Baris[] = [];
  const errors: string[] = [];

  teks.split("\n").forEach((mentah, i) => {
    if (!mentah.trim()) return;

    // Satu tab dianggap sama dengan dua spasi.
    const isi = mentah.replace(/\t/g, "  ").trimEnd();
    const spasi = isi.length - isi.trimStart().length;
    const name = isi.trimStart().replace(/^[-*](\s+|$)/, "").trim();
    const level = spasi / 2;
    const maks = baris.length ? baris[baris.length - 1].level + 1 : 0;

    if (!name) errors.push(`Baris ${i + 1}: nama kosong.`);
    else if (!Number.isInteger(level)) errors.push(`Baris ${i + 1}: indentasi harus kelipatan 2 spasi.`);
    else if (level > maks) errors.push(`Baris ${i + 1}: indentasi loncat lebih dari satu tingkat.`);
    else baris.push({ name, level });
  });

  return { baris, errors };
}