import { Suspense } from "react";
import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import SkillTree from "../SkillTree";
import Tab from "../Tab";

export default function DaftarSkillPage() {
  return (
    <Layar judul="Daftar Skill" gambar="pohon" pendek>
      <Tab aktif="/skills/daftar" />
      <Suspense fallback={<Muat teks="Menumbuhkan pohon" rangka />}>
        <SkillTree />
      </Suspense>
    </Layar>
  );
}
