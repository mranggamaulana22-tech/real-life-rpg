import Layar from "@/app/Layar";
import Muat from "@/app/Muat";
import { Suspense } from "react";
import ImporTeks from "./ImporTeks";
import SkillTree from "./SkillTree";

export default function SkillsPage() {
  return (
    <Layar judul="Skill Tree" gambar="pohon">
      <ImporTeks />
      <Suspense fallback={<Muat teks="Menumbuhkan pohon" rangka />}>
        <SkillTree />
      </Suspense>
    </Layar>
  );
}
