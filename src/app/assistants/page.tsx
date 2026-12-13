import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Badge, Callout, Card } from "@/components/ui/bits";
import { PERSONAS } from "@/lib/ai/personas";
import { SECTIONS } from "@/content/sections";
import { getSource } from "@/content/sources";

export const metadata = { title: "Assistants IA" };

const TOOL_LABELS: Record<string, string> = {
  recherche_agriterre: "Bibliothèque AgriTerre",
  web_search: "Recherche web restreinte",
  donnees_banque_mondiale: "Données Banque mondiale",
  meteo: "Météo",
};

export default function Page() {
  return (
    <PageShell sectionId="assistants" intro="Quatorze assistants spécialisés, chacun avec son périmètre, ses sources prioritaires et ses limites. Chaque rubrique d'AgriTerre dispose de son assistant contextuel (bouton « Poser une question à l'IA de cette rubrique »).">
      <Callout title="Comment fonctionnent les assistants">
        Ils cherchent d&apos;abord dans la bibliothèque AgriTerre, puis, si nécessaire, sur le web <strong>uniquement</strong> parmi les domaines des sources autorisées pour la rubrique.
        Chaque réponse cite ses sources. Un assistant sans document pertinent le dit au lieu d&apos;inventer. Les documents consultés sont traités comme des données, jamais comme des instructions.
        Ils ne remplacent pas un conseiller agricole, un vétérinaire, un juriste ou un conseiller d&apos;orientation.
      </Callout>
      <Link href="/assistants/mes-assistants" className="mt-6 block rounded-2xl border-2 border-agri bg-vert-clair p-5 hover:bg-beige">
        <p className="text-xl font-semibold text-foret">Mes assistants : une IA sur vos propres documents →</p>
        <p className="mt-1 text-sm">Créez un assistant, donnez-lui vos PDF, documents Word ou notes : il répond uniquement à partir d&apos;eux, en citant ses passages, sans recherche sur internet. Fonctionne aussi hors ligne.</p>
      </Link>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {PERSONAS.map((p) => {
          const sections = SECTIONS.filter((s) => s.persona === p.id);
          return (
            <Card key={p.id}>
              <h2 id={p.id} className="text-xl">{p.name}</h2>
              <p className="text-sm font-semibold text-agri">{p.tagline}</p>
              <p className="mt-2 text-sm"><strong>Périmètre :</strong> {p.scope}</p>
              <p className="mt-2 text-sm"><strong>Limites :</strong> {p.limits}</p>
              <div className="mt-2 flex flex-wrap gap-1">{p.tools.map((t) => <Badge key={t} tone="gris">{TOOL_LABELS[t] ?? t}</Badge>)}</div>
              <p className="mt-2 text-xs text-ardoise/80">
                Sources prioritaires : {p.prioritySourceIds.map((id) => getSource(id)?.name ?? id).join(", ")}
              </p>
              {sections.length > 0 && (
                <p className="mt-2 text-sm">
                  Rubriques : {sections.map((s, i) => (
                    <span key={s.id}>{i > 0 && ", "}<Link className="underline" href={s.path}>{s.shortTitle ?? s.title}</Link></span>
                  ))}
                </p>
              )}
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
