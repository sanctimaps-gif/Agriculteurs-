import { Plots } from "@/components/pro/Plots";
import { ModuleHeader } from "@/components/pro/ModuleHeader";

export const metadata = { title: "Parcelles et carte" };

export default function Page() {
  return (
    <>
      <ModuleHeader title="Parcelles et carte" intro="Dessinez ou importez vos parcelles, consultez leur fiche et leur historique cultural."
        help={<><p>Dessiner : cliquez « Dessiner une parcelle », placez les sommets sur la carte, puis « Terminer le contour ». La surface est calculée automatiquement.</p><p>Import : fichier GeoJSON en WGS84. Les shapefiles et fichiers projetés (Lambert 93) doivent être convertis au préalable (par exemple avec QGIS).</p><p>Un contour dessiné ou importé n’est jamais une limite cadastrale ou juridiquement certifiée.</p></>} />
      <Plots />
    </>
  );
}
