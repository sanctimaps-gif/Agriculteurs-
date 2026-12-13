import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CropCalendar } from "@/components/calendar/CropCalendar";
import { Callout } from "@/components/ui/bits";
import { DEADLINES } from "@/lib/calendar/calendar";

export const metadata = { title: "Calendrier agricole" };

export default function Page() {
  return (
    <PageShell sectionId="calendrier" wide intro="Les grandes périodes des cultures, les échéances officielles sourcées et vos propres événements, exportables vers votre agenda.">
      <CropCalendar />
      <section className="mt-8">
        <h2 className="text-2xl">Échéances administratives officielles</h2>
        {DEADLINES.length === 0 ? (
          <Callout tone="warning" title="Aucune échéance publiée pour l'instant">
            Une date officielle (déclaration PAC, dossiers d&apos;aides…) n&apos;est affichée qu&apos;avec sa source, son territoire et son année de validité, fournis par les responsables d&apos;AgriTerre. Consultez en attendant le site du <a className="underline" href="https://agriculture.gouv.fr" target="_blank" rel="noopener noreferrer">ministère de l&apos;Agriculture</a>, <a className="underline" href="https://www.telepac.agriculture.gouv.fr" target="_blank" rel="noopener noreferrer">Telepac</a> et votre DDT(M).
          </Callout>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">{DEADLINES.map((d) => (
            <li key={d.id} className="rounded-xl border border-beige bg-white p-3"><strong>{new Date(d.date).toLocaleDateString("fr-FR")}{d.dateFin ? ` → ${new Date(d.dateFin).toLocaleDateString("fr-FR")}` : ""}</strong> — {d.titre} <span className="text-xs">({d.territoire}, valable pour {d.anneeValidite})</span><br /><span className="text-xs">Source : <a className="underline" href={d.sourceUrl} target="_blank" rel="noopener noreferrer">{d.sourceTitre}</a> · vérifié le {new Date(d.verifieLe).toLocaleDateString("fr-FR")}</span></li>
          ))}</ul>
        )}
      </section>
      <section className="mt-8 text-sm">
        <h2 className="text-2xl">Élevage</h2>
        <p className="mt-1">AgriTerre ne propose pas de calendrier sanitaire universel : vaccinations et traitements relèvent du vétérinaire et de la réglementation applicable. Les grandes étapes (mises bas, mise à l&apos;herbe, reproduction) sont décrites dans les <Link className="underline" href="/encyclopedie/elevage">fiches élevage</Link>. Pour la météo du moment, voir la <Link className="underline" href="/meteo">météo agricole</Link>.</p>
      </section>
    </PageShell>
  );
}
