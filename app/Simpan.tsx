"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

// Tombol kirim: berputar selagi menyimpan, lalu menutup panel "tambah".
export default function Simpan({
  children,
  disabled,
  name,
  value,
  ...sisa
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending, data } = useFormStatus();
  const ref = useRef<HTMLButtonElement>(null);
  const tadiMenyimpan = useRef(false);
  const sedang = pending && (!name || data?.get(name) === value);

  useEffect(() => {
    if (tadiMenyimpan.current && !pending) {
      ref.current?.closest("details.tambah")?.removeAttribute("open");
    }
    tadiMenyimpan.current = pending;
  }, [pending]);

  return (
    <button
      {...sisa}
      ref={ref}
      type="submit"
      name={name}
      value={value}
      disabled={disabled || pending}
      aria-busy={sedang}
    >
      {sedang ? <span className="putar" aria-label="Menyimpan" /> : children}
    </button>
  );
}
