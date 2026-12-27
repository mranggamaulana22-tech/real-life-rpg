import { Suspense } from "react";
import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import SkillTree from "../SkillTree";

export default function DaftarSkillPage() {
  return (
    <Layar judul="Daftar Skill" gambar="pohon" kembali="/skills" labelKembali="Peta" pendek>
      <Suspense fallback={<Muat teks="Menumbuhkan pohon" rangka />}>
        <SkillTree />
      </Suspense>
    </Layar>
  );
}
