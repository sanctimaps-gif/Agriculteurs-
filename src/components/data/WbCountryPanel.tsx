import { fetchSeries, getIndicator, latestByCountry } from "@/lib/data/worldbank";

const CODES = ["AG.LND.AGRI.ZS", "AG.LND.ARBL.ZS", "AG.LND.FRST.ZS", "SL.AGR.EMPL.ZS", "NV.AGR.TOTL.ZS", "AG.YLD.CREL.KG", "AG.LND.IRIG.AG.ZS", "TX.VAL.FOOD.ZS.UN", "TM.VAL.FOOD.ZS.UN", "SN.ITK.DEFC.ZS"];

const fmt = (v: number, d: number) => v.toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });

/**
 * Indicateurs Banque mondiale en direct pour un pays : chaque valeur affiche son année.
 * En cas d'indisponibilité, rien n'est inventé : la ligne l'indique.
 */
export async function WbCountryPanel({ iso3 }: { iso3: string }) {
  const results = await Promise.allSettled(CODES.map((c) => fetchSeries(c, [iso3], 2000)));
  const fetchedAt = new Date().toLocaleDateString("fr-FR");
  return (
    <div className="overflow-x-auto rounded-2xl border border-beige bg-white">
      <table className="w-full text-sm">
        <caption className="px-4 pt-3 text-left text-xs text-ardoise/70">
          Source : Banque mondiale, Indicateurs du développement dans le monde (API v2). Dernière valeur disponible, année indiquée. Données consultées le {fetchedAt}.
        </caption>
        <thead>
          <tr className="border-b border-beige text-left">
            <th scope="col" className="px-4 py-2">Indicateur</th>
            <th scope="col" className="px-4 py-2 text-right">Valeur</th>
            <th scope="col" className="px-4 py-2">Année</th>
          </tr>
        </thead>
        <tbody>
          {CODES.map((code, i) => {
            const ind = getIndicator(code)!;
            const r = results[i];
            const last = r.status === "fulfilled" ? latestByCountry(r.value.observations)[0] : undefined;
            return (
              <tr key={code} className="border-b border-beige/60 last:border-0">
                <th scope="row" className="px-4 py-2 font-normal">
                  <a href={`https://data.worldbank.org/indicator/${code}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{ind.label}</a>
                </th>
                <td className="px-4 py-2 text-right font-semibold tabular-nums">
                  {last && last.value !== null ? `${fmt(last.value, ind.decimals)} ${ind.unit}` : <span className="font-normal text-ardoise/60">{r.status === "rejected" ? "Service indisponible" : "Pas de donnée"}</span>}
                </td>
                <td className="px-4 py-2 text-ardoise/80">{last?.year ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
