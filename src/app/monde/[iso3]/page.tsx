import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { WbCountryPanel } from "@/components/data/WbCountryPanel";
import { Callout, SourceList } from "@/components/ui/bits";
import { COUNTRIES } from "@/content/articles/europe-monde";
import { ref } from "@/content/encyclopedie/schema";

export const revalidate = 86400;

const find = (iso: string) => COUNTRIES.find((c) => c.iso3.toLowerCase() === iso.toLowerCase());

export function generateStaticParams() {
  return COUNTRIES.map((c) => ({ iso3: c.iso3.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ iso3: string }> }) {
  const c = find((await params).iso3);
  return { title: c ? `Agriculture : ${c.name}` : "Pays introuvable" };
}

export default async function Page({ params }: { params: Promise<{ iso3: string }> }) {
  const c = find((await params).iso3);
  if (!c) notFound();
  return (
    <PageShell sectionId="monde" title={`Agriculture : ${c.name}`} breadcrumbs={[{ label: "Monde", href: "/monde" }, { label: c.name }]}>
      <p className="max-w-3xl text-lg">{c.summary}</p>
      <h2 className="mt-8 text-2xl">Indicateurs clés</h2>
      <div className="mt-3">
        <WbCountryPanel iso3={c.iso3} />
      </div>
      <div className="mt-4">
        <Callout>
          Pour comparer avec d&apos;autres pays et voir l&apos;évolution dans le temps, utilisez le <Link href={`/comparateurs?pays=${c.iso3}`} className="underline">comparateur</Link>. Les définitions de chaque indicateur sont sur le site de la Banque mondiale (lien sur chaque ligne).
        </Callout>
      </div>
      <SourceList sources={[ref("worldbank-data"), ref("faostat"), ref("fao")]} />
    </PageShell>
  );
}
