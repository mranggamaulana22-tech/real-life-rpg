export const STATUS = ["Belum", "Belajar", "Sudah Praktik"] as const;
export type Status = (typeof STATUS)[number];

export function gabungStatus(anak: Status[]): Status {
  if (anak.every((s) => s === "Belum")) return "Belum";
  if (anak.every((s) => s === "Sudah Praktik")) return "Sudah Praktik";
  return "Belajar";
}