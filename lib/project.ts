export const STATUS_PROJECT = ["Planned", "Active", "Paused", "Completed", "Abandoned"] as const;
export const KATEGORI_PROJECT = ["Personal", "Business", "Learning", "Career", "Academic", "Other"] as const;

export type Langkah = { teks: string; selesai: boolean };

export function persen(langkah: Langkah[]) {
  return Math.round((langkah.filter((l) => l.selesai).length / langkah.length) * 100);
}
