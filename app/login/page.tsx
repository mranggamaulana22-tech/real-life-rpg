import { Suspense } from "react";
import Pasang from "@/app/Pasang";
import Simpan from "@/app/Simpan";
import { Medan } from "@/app/ui";
import { login } from "./actions";

async function PesanGagal({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  const { gagal } = await searchParams;
  if (!gagal) return null;
  return <p className="text-center text-red-400">Email atau password salah.</p>;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  return (
    <main className="layar gerbang">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-3 rounded-2xl border bg-background/90 p-5">
        <h1 className="text-center text-2xl font-bold">REAL LIFE RPG</h1>
        <Suspense>
          <PesanGagal searchParams={searchParams} />
        </Suspense>
        <form action={login} className="flex flex-col gap-3">
          <Medan label="Email">
            <input name="email" type="email" autoComplete="email" required className="w-full border px-3 py-2" />
          </Medan>
          <Medan label="Password">
            <input name="password" type="password" autoComplete="current-password" required className="w-full border px-3 py-2" />
          </Medan>
          <Simpan className="px-3 py-2">Masuk ke kamar</Simpan>
        </form>
        <Pasang />
      </div>
    </main>
  );
}
