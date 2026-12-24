import Layar from "@/app/Layar";
import { Suspense } from "react";
import ImporTeks from "./ImporTeks";
import SkillTree from "./SkillTree";

export default function SkillsPage() {
  return (
    <Layar judul="Skill Tree" gambar="pohon">
      <ImporTeks />
      <Suspense fallback={<p>Memuat...</p>}>
        <SkillTree />
      </Suspense>
    </Layar>
  );
}
