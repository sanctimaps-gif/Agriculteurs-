import { PageShell } from "@/components/layout/PageShell";
import { Weather } from "@/components/tools/Weather";

export const metadata = { title: "Météo agricole" };

export default function Page() {
  return (
    <PageShell sectionId="meteo" intro="Prévisions à 7 jours utiles aux travaux agricoles : pluie, températures, gel, vent, évapotranspiration de référence (ET0). Données Open-Meteo, chargées en direct.">
      <Weather />
    </PageShell>
  );
}
