import { PageShell } from "@/components/layout/PageShell";
import { Calculators } from "@/components/tools/Calculators";

export const metadata = { title: "Outils professionnels" };

export default function Page() {
  return (
    <PageShell sectionId="outils" wide intro="Calculateurs agronomiques testés : conversions, surfaces GPS, volumes, rendement, dose de semis, irrigation, marges et scénarios, bouillie et fertilisation. Tous les calculs se font dans votre navigateur.">
      <Calculators />
    </PageShell>
  );
}
