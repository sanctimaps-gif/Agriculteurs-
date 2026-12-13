import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { MapLoader } from "@/components/map/MapLoader";
import { Callout } from "@/components/ui/bits";

export const metadata = { title: "Cartographie agricole" };

export default function Page() {
  return (
    <PageShell sectionId="carte" wide intro="Régions agricoles françaises et sièges des principales institutions. Cliquez sur une région pour ses spécialisations.">
      <MapLoader />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Callout title="Sources et limites">
          Fond de carte © contributeurs OpenStreetMap. Contours régionaux : IGN Admin Express / INSEE (Licence Ouverte), version simplifiée. Les sièges sont placés au centre de leur commune. Aucune exploitation privée et aucune position d&apos;utilisateur ne sont affichées.
        </Callout>
        <Callout title="Aller plus loin">
          Pour les données cartographiques officielles détaillées (registre parcellaire graphique, occupation du sol), consultez le <a className="underline" href="https://www.geoportail.gouv.fr" target="_blank" rel="noopener noreferrer">Géoportail</a>. Données par pays : <Link className="underline" href="/monde">Monde</Link>.
        </Callout>
      </div>
    </PageShell>
  );
}
