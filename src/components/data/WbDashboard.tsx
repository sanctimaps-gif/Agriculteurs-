import { fetchSeries, getIndicator, latestByCountry } from "@/lib/data/worldbank";

const AREAS = [
  { iso3: "FRA", name: "France" },
  { iso3: "EUU", name: "Union européenne" },
  { iso3: "WLD", name: "Monde" },
];

/** Tableau de bord : dernière valeur disponible (année affichée) pour France / UE / Monde. */
export async function WbDashboard({ codes }: { codes: string[] }) {
  const results = await Promise.allSettled(codes.map((c) => fetchSeries(c, AREAS.map((a) => a.iso3), 2000)));
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {codes.map((code, i) => {
        const ind = getIndicator(code)!;
        const r = results[i];
        const latest = r.status === "fulfilled" ? latestByCountry(r.value.observations) : [];
        return (
          <article key={code} className="rounded-2xl border border-beige bg-white p-4">
            <h3 className="text-base font-semibold text-foret">{ind.label}</h3>
            <p className="text-xs text-ardoise/70">{ind.unit}</p>
            {r.status === "rejected" ? (
              <p className="mt-3 text-sm text-terre">Service Banque mondiale indisponible — aucune valeur affichée.</p>
            ) : (
              <dl className="mt-3 space-y-1 text-sm">
                {AREAS.map((a) => {
                  const o = latest.find((x) => x.iso3 === a.iso3);
                  return (
                    <div key={a.iso3} className="flex items-baseline justify-between gap-2">
                      <dt>{a.name}</dt>
                      <dd className="tabular-nums">
                        {o?.value != null ? <><strong>{o.value.toLocaleString("fr-FR", { maximumFractionDigits: ind.decimals })}</strong> <span className="text-xs text-ardoise/60">({o.year})</span></> : <span className="text-ardoise/60">pas de donnée</span>}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
            <a href={`https://data.worldbank.org/indicator/${code}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-agri underline">Source : Banque mondiale ({code})</a>
          </article>
        );
      })}
    </div>
  );
}
