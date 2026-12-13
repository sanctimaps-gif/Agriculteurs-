import { PageShell } from "@/components/layout/PageShell";
import { LabHub } from "@/components/lab/LabHub";

export const metadata = { title: "AgriTerre Lab — laboratoire virtuel" };

export default function Page() {
  return (
    <PageShell sectionId="lab" intro={<>Des expériences interactives pour comprendre le vivant et l&apos;agronomie. Chaque simulation affiche ses variables, hypothèses, équations, sources, limites et domaine de validité : ce sont des <strong>modèles pédagogiques</strong>, pas des prévisions pour une parcelle réelle.</>}>
      <LabHub />
    </PageShell>
  );
}
