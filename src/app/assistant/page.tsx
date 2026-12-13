import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { SectionAssistant } from "@/components/ai/SectionAssistant";
import { getSection } from "@/content/sections";
import { PERSONAS, getPersona } from "@/lib/ai/personas";
import { RESPONSE_MODES } from "@/lib/ai/response-modes";

export const metadata = { title: "AgriTerre Assistant" };

export default function Page() {
  const section = getSection("assistant");
  const persona = getPersona(section.persona);
  return (
    <PageShell sectionId="assistant" inlineAssistant intro="L'assistant de toute la plateforme : il identifie les domaines concernés par votre question, mobilise les connaissances des assistants spécialisés et distingue sources officielles, résultats scientifiques, données, positions et hypothèses.">
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <SectionAssistant variant="inline" orchestrator meta={{ sectionId: section.id, sectionTitle: section.shortTitle ?? section.title, personaName: persona.name, personaId: persona.id, personaTagline: persona.tagline, suggestions: section.suggestions, limits: persona.limits }} />
        <aside className="space-y-4 text-sm">
          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-lg font-semibold">Comment il travaille</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Identifie les domaines de la question (rubriques et assistants spécialisés).</li>
              <li>Cherche dans la bibliothèque AgriTerre de ces domaines, puis dans les documents et données disponibles.</li>
              <li>Vérifie dates et territoires, compare sans inventer de consensus.</li>
              <li>Cite les documents réellement consultés et propose d&apos;approfondir avec l&apos;assistant spécialisé.</li>
            </ol>
            <p className="mt-2 text-xs text-ardoise/70">Un seul moteur partagé : les assistants spécialisés ne sont pas des instances séparées, mais des contextes (rubriques, sources, documents) mobilisés selon la question.</p>
          </section>
          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-lg font-semibold">Modes de réponse</h2>
            <ul className="mt-2 space-y-1">{Object.values(RESPONSE_MODES).map((m) => <li key={m.label}><strong>{m.label}</strong> — {m.instruction}</li>)}</ul>
          </section>
          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-lg font-semibold">Historique</h2>
            <p className="mt-1">Vos conversations restent sur cet appareil : consultez, renommez, exportez (Markdown), reprenez ou supprimez-les depuis l&apos;icône d&apos;historique. Ne saisissez pas de données personnelles sensibles.</p>
          </section>
          <p className="text-xs">{PERSONAS.length} assistants spécialisés : voir la <Link className="underline" href="/assistants">liste des assistants</Link>.</p>
        </aside>
      </div>
    </PageShell>
  );
}
