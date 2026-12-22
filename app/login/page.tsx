import { Suspense } from "react";
import { login } from "./actions";

async function PesanGagal({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  const { gagal } = await searchParams;
  if (!gagal) return null;
  return <p className="mb-3 text-red-600">Email atau password salah.</p>;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-xl font-bold">Masuk</h1>
      <Suspense>
        <PesanGagal searchParams={searchParams} />
      </Suspense>
      <form action={login} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
        <input name="password" type="password" placeholder="Password" required className="rounded border p-2" />
        <button type="submit" className="rounded border p-2 font-medium">Masuk</button>
      </form>
    </main>
  );
}