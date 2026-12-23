// Tabel yang punya kolom archived_at, beserta kolom yang dipakai sebagai judul.
export const ARSIP = [
  { tabel: "skill_nodes", label: "Skill", judul: "name" },
  { tabel: "journey_entries", label: "Journey", judul: "title" },
  { tabel: "projects", label: "Projects", judul: "name" },
  { tabel: "resources", label: "Inventory", judul: "name" },
  { tabel: "transactions", label: "Transaksi", judul: "title" },
  { tabel: "skill_evidence", label: "Evidence", judul: "title" },
  { tabel: "tier_requirements", label: "Syarat tier", judul: "isi" },
] as const;
