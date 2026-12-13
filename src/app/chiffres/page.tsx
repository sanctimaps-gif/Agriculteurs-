import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { WbDashboard } from "@/components/data/WbDashboard";
import { Callout, SourceList } from "@/components/ui/bits";
import { ref } from "@/content/encyclopedie/schema";

export const metadata = { title: "L'agriculture en chiffres" };
export const revalidate = 86400;

export default function Page() {
  return (
    <PageShell sectionId="chiffres" intro="Des chiffres sourcés et datés : chaque valeur affiche son année et sa source. Données de la Banque mondiale chargées en direct.">
      <Callout title="Comment lire ces chiffres">
        Il s&apos;agit de la <strong>dernière valeur disponible</strong> pour chaque zone, ce qui explique des années parfois différentes. Les séries de la Banque mondiale compilent des données de la FAO, de l&apos;OIT et des instituts nationaux ; certaines sont des estimations modélisées (voir la définition de chaque indicateur). Pour les statistiques françaises détaillées (exploitations, productions, prix), la référence est <a className="underline" href="https://agreste.agriculture.gouv.fr" target="_blank" rel="noopener noreferrer">Agreste</a> ; pour l&apos;Europe, <a className="underline" href="https://ec.europa.eu/eurostat" target="_blank" rel="noopener noreferrer">Eurostat</a>.
      </Callout>
      <h2 className="mt-8 text-2xl">Terres et production</h2>
      <div className="mt-3"><WbDashboard codes={["AG.LND.AGRI.ZS", "AG.LND.ARBL.ZS", "AG.YLD.CREL.KG", "AG.CON.FERT.ZS", "AG.LND.IRIG.AG.ZS", "AG.LND.FRST.ZS"]} /></div>
      <h2 className="mt-8 text-2xl">Emploi, économie et commerce</h2>
      <div className="mt-3"><WbDashboard codes={["SL.AGR.EMPL.ZS", "NV.AGR.TOTL.ZS", "SP.RUR.TOTL.ZS", "TX.VAL.FOOD.ZS.UN", "TM.VAL.FOOD.ZS.UN", "ER.H2O.FWAG.ZS"]} /></div>
      <h2 className="mt-8 text-2xl">Climat et alimentation</h2>
      <div className="mt-3"><WbDashboard codes={["EN.GHG.CH4.AG.MT.CE.AR5", "EN.GHG.N2O.AG.MT.CE.AR5", "SN.ITK.DEFC.ZS"]} /></div>
      <p className="mt-8">
        <Link href="/comparateurs" className="rounded-full bg-agri px-5 py-2 font-semibold text-white hover:bg-foret">Comparer des pays dans le temps →</Link>
      </p>
      <SourceList sources={[ref("worldbank-data"), ref("faostat"), ref("agreste"), ref("eurostat"), ref("insee")]} />
    </PageShell>
  );
}
