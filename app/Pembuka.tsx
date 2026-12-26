// Sambungan dari public/buka.html: tampilan yang sama selama isi kamar diambil.
export default function Pembuka() {
  return (
    <div role="status" aria-label="Memuat kamar" className="fixed inset-0 z-50 bg-background">
      <style>{`@keyframes buka-jalan { from { transform: translateX(-100%); } to { transform: translateX(250%); } }`}</style>
      <div
        className="absolute top-[calc(50%-7.5rem)] left-[calc(50%-4rem)] size-32 rounded-3xl bg-cover"
        style={{ backgroundImage: "url(/art/ikon-512.png)" }}
      />
      <div className="absolute inset-x-0 top-[calc(50%+2.5rem)] flex flex-col items-center gap-4">
        <p className="text-2xl font-bold tracking-widest text-emas">REAL LIFE RPG</p>
        <div className="h-3 w-56 overflow-hidden border p-0.5" style={{ borderColor: "var(--emas)" }}>
          <div className="h-full w-2/5" style={{ background: "var(--emas)", animation: "buka-jalan 1.1s linear infinite" }} />
        </div>
      </div>
    </div>
  );
}
