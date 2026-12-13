import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { IndicatorIndex } from "@/components/observatory/IndicatorIndex";
import { Callout } from "@/components/ui/bits";

export const metadata = { title: "Observatoire — données et statistiques agricoles" };

export default function Page() {
  return (
    <PageShell sectionId="observatoire" intro="Une fiche par indicateur : définition officielle, source, unité, série France / UE / Monde, tableau et export CSV avec métadonnées.">
      <Callout title="Périmètre actuel">
        Les indicateurs proviennent de la Banque mondiale (World Development Indicators, licence CC BY 4.0), seul connecteur testé à ce jour. Agreste, Eurostat et FAOSTAT sont référencés dans la <Link className="underline" href="/bibliotheque/sources">bibliothèque des sources</Link> mais pas encore connectés. Pour comparer plusieurs pays, utilisez le <Link className="underline" href="/comparateurs">comparateur</Link> ; pour une vue cartographique, la <Link className="underline" href="/carte">carte</Link>.
      </Callout>
      <div className="mt-6"><IndicatorIndex /></div>
    </PageShell>
  );
}
