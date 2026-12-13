import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Learning } from "@/components/learning/Learning";
import { VIDEOS } from "@/lib/videos/catalog";

export const metadata = { title: "Parcours d'apprentissage" };

export default function Page() {
  return (
    <PageShell sectionId="parcours" wide intro={<>Des parcours qui relient fiches, expériences du Lab, dossiers et outils, avec votre progression et votre carnet. Aucun compte n&apos;est nécessaire : tout reste sur cet appareil. Pour l&apos;orientation (métiers, formations, Parcoursup), voir <Link className="underline" href="/orientation">AgriOrientation</Link>.</>}>
      <Learning videos={VIDEOS.map((v) => ({ id: v.id, titre: v.titre, parcours: v.parcours }))} />
    </PageShell>
  );
}
