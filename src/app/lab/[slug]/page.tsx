import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { Experiment } from "@/components/lab/Experiment";
import { getSection } from "@/content/sections";
import { LAB_EXPERIMENTS, LEVEL_LABEL, getExperiment } from "@/lib/lab/experiments";

export function generateStaticParams() {
  return LAB_EXPERIMENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = getExperiment((await params).slug);
  return { title: e ? `${e.title} — AgriTerre Lab` : "Expérience introuvable", description: e?.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const e = getExperiment((await params).slug);
  if (!e) notFound();
  const feeds = e.feeds ? getExperiment(e.feeds) : undefined;
  return (
    <PageShell sectionId="lab" title={e.title} breadcrumbs={[{ label: "Lab", href: "/lab" }, { label: e.title }]}
      intro={<>{e.summary} <span className="text-sm text-ardoise/70">({e.domain} · {e.levels.map((l) => LEVEL_LABEL[l]).join(", ")})</span></>}>
      <Experiment slug={e.slug} />
      <aside className="mt-8 rounded-2xl border border-beige bg-white p-4 text-sm">
        <h2 className="text-lg font-semibold">Pour aller plus loin</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {e.related.map((id) => { const s = getSection(id); return <li key={id}><Link className="rounded-full border border-foret/30 px-3 py-1 hover:bg-vert-clair" href={s.path}>{s.shortTitle ?? s.title}</Link></li>; })}
          {feeds && <li><Link className="rounded-full border border-agri px-3 py-1 hover:bg-vert-clair" href={`/lab/${feeds.slug}`}>Expérience suivante : {feeds.title}</Link></li>}
          <li><Link className="rounded-full border border-foret/30 px-3 py-1 hover:bg-vert-clair" href="/parcours">Parcours d&apos;apprentissage</Link></li>
        </ul>
      </aside>
    </PageShell>
  );
}
