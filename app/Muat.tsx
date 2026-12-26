// Loading gaya game: kristal berputar, tiga kotak menyala bergantian,
// dan (untuk halaman fitur) kartu bayangan seukuran isi yang akan muncul.
export default function Muat({ teks = "Memuat", rangka = false }: { teks?: string; rangka?: boolean }) {
  return (
    <div role="status" className={`flex flex-col gap-3 ${rangka ? "py-2" : "min-h-[50dvh] justify-center p-8"}`}>
      <style>{`
        @keyframes muat-putar { to { transform: rotateY(360deg); } }
        @keyframes muat-kotak { 0%, 100% { opacity: .2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-5px); } }
        @keyframes muat-kilau { to { background-position: -200% 0; } }
      `}</style>
      <div className="flex flex-col items-center gap-3">
        <svg viewBox="0 0 24 24" className={`${rangka ? "size-10" : "size-14"} motion-safe:animate-[muat-putar_1.4s_linear_infinite]`} fill="none" stroke="var(--biru)" strokeWidth="1.5" aria-hidden>
          <path d="M12 2l7 10-7 10-7-10zM5 12h14M12 2v20" />
        </svg>
        <div className="flex gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-3 motion-safe:animate-[muat-kotak_1s_ease-in-out_infinite]" style={{ background: "var(--emas)", animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <p className="text-sm text-biru">{teks}...</p>
      </div>
      {rangka &&
        [0, 1, 2].map((i) => (
          <div
            key={i}
            aria-hidden
            className="h-20 rounded-[14px] border motion-safe:animate-[muat-kilau_1.3s_linear_infinite]"
            style={{
              background: "linear-gradient(100deg, var(--panel) 40%, #24345f 50%, var(--panel) 60%)",
              backgroundSize: "200% 100%",
            }}
          />
        ))}
    </div>
  );
}
