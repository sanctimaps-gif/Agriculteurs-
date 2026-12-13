import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { IndicatorSeries } from "@/components/observatory/IndicatorSeries";
import { THEME_LABELS, WB_INDICATORS } from "@/lib/data/worldbank";
import { fetchIndicatorMeta, indicatorFromSlug, indicatorSlug } from "@/lib/observatory/indicators";

export const revalidate = 604800;

export function generateStaticParams() {
  return WB_INDICATORS.map((i) => ({ slug: indicatorSlug(i.code) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const i = indicatorFromSlug((await params).slug);
  return { title: i ? `${i.label} — Observatoire` : "Indicateur introuvable" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const ind = indicatorFromSlug((await params).slug);
  if (!ind) notFound();
  const meta = await fetchIndicatorMeta(ind.code);
  return (
    <PageShell sectionId="observatoire" title={ind.label} breadcrumbs={[{ label: "Observatoire", href: "/observatoire" }, { label: ind.label }]}>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><IndicatorSeries code={ind.code} /></div>
        <aside className="space-y-3 rounded-2xl border border-beige bg-white p-4 text-sm">
          <h2 className="text-lg font-semibold">Fiche indicateur</h2>
          <dl className="space-y-2">
            <div><dt className="font-semibold">Code</dt><dd>{ind.code}</dd></div>
            <div><dt className="font-semibold">Unité</dt><dd>{ind.unit}</dd></div>
            <div><dt className="font-semibold">Thème</dt><dd>{THEME_LABELS[ind.theme]}</dd></div>
            <div><dt className="font-semibold">Fréquence</dt><dd>Annuelle</dd></div>
            <div><dt className="font-semibold">Producteur des données</dt><dd>{meta?.sourceOrganization || "Non récupéré (service indisponible au moment de la génération)"}</dd></div>
            {ind.note && <div><dt className="font-semibold">Précautions</dt><dd>{ind.note}</dd></div>}
            <div><dt className="font-semibold">Licence</dt><dd>CC BY 4.0 (Banque mondiale)</dd></div>
          </dl>
          <p><a className="underline" href={`https://data.worldbank.org/indicator/${ind.code}`} target="_blank" rel="noopener noreferrer">Page officielle de l&apos;indicateur</a> · <Link className="underline" href={`/comparateurs?indicateur=${ind.code}`}>Comparer des pays</Link></p>
        </aside>
      </div>
      {meta?.sourceNote && (
        <section className="mt-6 rounded-2xl border border-beige bg-white p-4 text-sm">
          <h2 className="text-lg font-semibold">Définition officielle (en anglais, telle que publiée)</h2>
          <blockquote className="mt-2 border-l-4 border-beige pl-3 italic">{meta.sourceNote}</blockquote>
          <p className="mt-2 text-xs text-ardoise/70">Texte de la Banque mondiale ({meta.name}), non traduit pour éviter toute altération.</p>
        </section>
      )}
    </PageShell>
  );
}
