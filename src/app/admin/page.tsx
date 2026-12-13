import { PageShell } from "@/components/layout/PageShell";
import { Badge, Callout, Card, StatusBadge } from "@/components/ui/bits";
import { SOURCES, SOURCE_STATUS_LABELS } from "@/content/sources";
import { FEATURES } from "@/content/features";
import { PERSONAS } from "@/lib/ai/personas";
import { SECTIONS } from "@/content/sections";
import { sourcesForSection } from "@/lib/ai/assistant-config";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Administration — qualité", robots: { index: false } };

/** Tableau de bord qualité en lecture seule : ne contient aucune donnée personnelle ni secret. */
export default function Page() {
  const byStatus = Object.entries(
    SOURCES.reduce<Record<string, number>>((acc, s) => ((acc[s.status] = (acc[s.status] ?? 0) + 1), acc), {}),
  );
  const neverChecked = SOURCES.filter((s) => !s.lastCheckedAt);
  const featureCounts = FEATURES.reduce<Record<string, number>>((acc, f) => ((acc[f.status] = (acc[f.status] ?? 0) + 1), acc), {});
  const thin = SECTIONS.map((s) => ({ s, n: sourcesForSection(s).length })).filter((x) => x.n < 3);
  return (
    <PageShell sectionId="admin" title="Administration — tableau de bord qualité" breadcrumbs={[{ label: "Administration" }]} noFavorite>
      <Callout tone="warning" title="Lecture seule">
        Cette page n&apos;affiche que des informations publiques sur la qualité de la plateforme. La modération, l&apos;édition des fiches,
        la validation des sources et la gestion des comptes exigent le rôle <strong>administrateur</strong> Supabase
        ({isSupabaseConfigured() ? "Supabase configuré" : "Supabase non configuré : à configurer"}).
      </Callout>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-3xl font-semibold">{SOURCES.length}</p><p>sources au registre</p></Card>
        <Card><p className="text-3xl font-semibold">{neverChecked.length}</p><p>jamais vérifiées</p></Card>
        <Card><p className="text-3xl font-semibold">{PERSONAS.length}</p><p>assistants spécialisés</p></Card>
        <Card><p className="text-3xl font-semibold">{SECTIONS.length}</p><p>rubriques avec IA contextuelle</p></Card>
      </div>

      <h2 className="mt-8 text-2xl">Sources par statut</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {byStatus.map(([k, n]) => <li key={k}><Badge tone="gris">{SOURCE_STATUS_LABELS[k] ?? k} : {n}</Badge></li>)}
      </ul>
      <p className="mt-2 text-sm text-ardoise/80">Lancer <code>npm run sources:check</code> depuis un environnement connecté pour produire le rapport de disponibilité (<code>reports/sources-check.json</code>).</p>

      <h2 className="mt-8 text-2xl">Rubriques avec moins de 3 sources autorisées</h2>
      {thin.length === 0 ? <p className="mt-2 text-sm">Aucune.</p> : (
        <ul className="mt-2 list-disc pl-6 text-sm">{thin.map(({ s, n }) => <li key={s.id}>{s.title} : {n}</li>)}</ul>
      )}

      <h2 className="mt-8 text-2xl">Fonctionnalités</h2>
      <p className="mt-1 text-sm">{Object.entries(featureCounts).map(([k, n]) => `${k} : ${n}`).join(" · ")}</p>
      <ul className="mt-3 grid gap-2">
        {FEATURES.filter((f) => f.status !== "operationnel").map((f) => (
          <li key={f.id} className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={f.status} /> <strong>{f.name}</strong> — {f.detail}{f.requires ? ` (requiert : ${f.requires})` : ""}</li>
        ))}
      </ul>
    </PageShell>
  );
}
