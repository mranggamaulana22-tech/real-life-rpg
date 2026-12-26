// Animasi loading gaya game: kristal berputar dan tiga kotak menyala bergantian.
export default function Muat({ teks = "Memuat" }: { teks?: string }) {
  return (
    <div role="status" className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 p-8">
      <style>{`
        @keyframes muat-putar { to { transform: rotateY(360deg); } }
        @keyframes muat-kotak { 0%, 100% { opacity: .2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-5px); } }
      `}</style>
      <svg viewBox="0 0 24 24" className="size-14 motion-safe:animate-[muat-putar_1.4s_linear_infinite]" fill="none" stroke="var(--biru)" strokeWidth="1.5" aria-hidden>
        <path d="M12 2l7 10-7 10-7-10zM5 12h14M12 2v20" />
      </svg>
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-3 motion-safe:animate-[muat-kotak_1s_ease-in-out_infinite]" style={{ background: "var(--emas)", animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <p className="text-sm text-biru">{teks}</p>
    </div>
  );
}