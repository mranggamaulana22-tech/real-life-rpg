import Link from "next/link";

const HALAMAN = [
  ["/skills", "🕸 Peta"],
  ["/skills/daftar", "☰ Daftar"],
] as const;

// Pindah tampilan skill. Yang sedang dibuka ditandai isi penuh dan centang, bukan warna saja.
export default function Tab({ aktif }: { aktif: (typeof HALAMAN)[number][0] }) {
  return (
    <nav aria-label="Tampilan skill" className="grid grid-cols-2 gap-1 rounded-full border bg-panel p-1">
      {HALAMAN.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={href === aktif ? "page" : undefined}
          className={`rounded-full py-2 text-center text-sm ${href === aktif ? "bg-biru font-bold text-background" : "opacity-80"}`}
        >
          {label}
          {href === aktif && " ✓"}
        </Link>
      ))}
    </nav>
  );
}
