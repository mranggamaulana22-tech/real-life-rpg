import Link from "next/link";
import { Suspense } from "react";
import ImporTeks from "./ImporTeks";
import SkillTree from "./SkillTree";

export default function SkillsPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">← Balik ke kamar</Link>
      <h1 className="my-4 text-xl font-bold">Skill Tree</h1>
      <ImporTeks />
      <Suspense fallback={<p>Memuat...</p>}>
        <SkillTree />
      </Suspense>
    </main>
  );
}
