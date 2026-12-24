// Potongan tampilan yang dipakai bersama di semua form.
export function Medan({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="medan">
      <span>{label}</span>
      {children}
    </label>
  );
}

// Pengganti dropdown: pilihan berupa tombol yang tinggal diketuk.
export function Pilihan({
  label,
  name,
  opsi,
  awal,
}: {
  label: string;
  name: string;
  opsi: readonly (string | readonly [string, string])[];
  awal: string;
}) {
  return (
    <fieldset className="pilihan">
      <legend>{label}</legend>
      {opsi.map((o) => {
        const [nilai, teks] = typeof o === "string" ? [o, o] : o;
        return (
          <label key={nilai}>
            <input type="radio" name={name} value={nilai} defaultChecked={nilai === awal} />
            <span>{teks}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function Kosong({ ikon, children }: { ikon: string; children: React.ReactNode }) {
  return (
    <div className="kosong">
      <span aria-hidden>{ikon}</span>
      <p>{children}</p>
    </div>
  );
}
