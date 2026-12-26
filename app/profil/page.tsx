import Layar from "@/app/Layar";
import Pasang from "@/app/Pasang";
import { logout } from "@/app/login/actions";

export default function ProfilPage() {
  return (
    <Layar judul="Profil" gambar="rak">
      <section className="flex flex-col items-center gap-2 border p-4">
        <div
          className="size-28 rounded-full border-2 bg-cover bg-center"
          style={{ backgroundImage: "url(/art/avatar.jpg)", borderColor: "var(--biru)" }}
        />
        <p className="text-xl font-bold">Rangga</p>
      </section>
      <Pasang besar />
      <form action={logout}>
        <button type="submit" className="w-full px-3 py-2">⏻ Keluar</button>
      </form>
    </Layar>
  );
}
