import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { DebateNotebook } from "@/components/debates/DebateNotebook";
import { PositionsBrowser } from "@/components/debates/PositionsBrowser";
import { Quiz } from "@/components/lab/LabShared";
import { Badge, SourceList } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/Markdown";
import { NATURE_LABELS } from "@/content/articles/types";
import { ACTOR_TYPES, DEBATE_SECTIONS, DOSSIERS, getDossier, positionSection, positionsFor } from "@/lib/debates/dossiers";

export function generateStaticParams() {
  return DOSSIERS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = getDossier((await params).slug);
  return { title: d ? `${d.title} — dossier de débat` : "Dossier introuvable", description: d?.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = getDossier((await params).slug);
  if (!d) notFound();
  const positions = positionsFor(d.slug);
  return (
    <PageShell sectionId="debats" title={d.title} breadcrumbs={[{ label: "Débats", href: "/debats" }, { label: d.title }]} intro={d.summary}>
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Parties du dossier" className="text-sm lg:sticky lg:top-20 lg:self-start">
          <ol className="list-decimal space-y-0.5 pl-5">
            {DEBATE_SECTIONS.map(([k, l]) => <li key={k}><a href={`#${k}`} className={`hover:underline ${k === "bibliographie" || d.sections[k] || (k.startsWith("pos-") && positions.some((p) => positionSection(p.typeActeur) === k)) ? "" : "text-ardoise/50"}`}>{l}</a></li>)}
          </ol>
        </nav>
        <div className="space-y-6">
          {DEBATE_SECTIONS.map(([k, label], i) => {
            const s = d.sections[k];
            const pos = k.startsWith("pos-") ? positions.filter((p) => positionSection(p.typeActeur) === k) : [];
            return (
              <section key={k} id={k} className="scroll-mt-24 rounded-2xl border border-beige bg-white p-4">
                <h2 className="flex flex-wrap items-center gap-2 text-xl">{i + 1}. {label} {s?.nature && <Badge tone={s.nature === "proposition" ? "terre" : s.nature === "debat" ? "beige" : "vert"}>{NATURE_LABELS[s.nature]}</Badge>}</h2>
                {k === "bibliographie" ? <p className="mt-1 text-sm">Voir la liste des sources en bas de page. Article de référence : <Link className="underline" href={d.sourceArticle.url}>{d.sourceArticle.title}</Link>.</p>
                  : s ? <Markdown text={s.body} className="prose-agri mt-2" />
                  : k.startsWith("pos-") ? (pos.length ? <ul className="mt-2 list-disc pl-5 text-sm">{pos.map((p) => <li key={p.id}><a href={`#${p.id}`} className="underline">{p.organisation}</a> ({ACTOR_TYPES[p.typeActeur]}, {new Date(p.date).toLocaleDateString("fr-FR")})</li>)}</ul> : <p className="mt-1 text-sm text-ardoise/60">Aucune position documentée pour l&apos;instant.</p>)
                  : <p className="mt-1 text-sm text-ardoise/60">À documenter — cette partie n&apos;a pas encore été rédigée à partir de sources vérifiées.</p>}
              </section>
            );
          })}
          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-xl">Comparer les positions</h2>
            <div className="mt-2"><PositionsBrowser positions={positions} /></div>
          </section>
          <section className="rounded-2xl border border-beige bg-white p-4 space-y-3">
            <h2 className="text-xl">Pour aller plus loin</h2>
            <Quiz id={`debat-${d.slug}`} questions={d.quiz} />
            <DebateNotebook slug={d.slug} />
            <p className="text-xs text-ardoise/70">Questions-réponses et commentaires publics : nécessitent un compte et la modération (base Supabase, table <code>debate_comments</code>) — en attente de configuration externe. En attendant, posez vos questions à l&apos;assistant AgriDébat (bouton en bas de page).</p>
          </section>
          <SourceList sources={d.bibliography} verifiedAt={d.verifiedAt} />
        </div>
      </div>
    </PageShell>
  );
}
