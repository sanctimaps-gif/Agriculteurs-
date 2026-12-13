import { PageShell } from "@/components/layout/PageShell";
import { Badge, Callout, Card, ExtLink } from "@/components/ui/bits";
import { DocumentChat } from "@/components/knowledge/DocumentChat";
import { COLLECTIONS, collectionName } from "@/lib/knowledge";

export const metadata = { title: "Bases documentaires des assistants" };

const fmtSize = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1e3))} ko`);

export default function Page() {
  const filled = COLLECTIONS.filter((c) => c.passages > 0);
  const empty = COLLECTIONS.filter((c) => c.passages === 0);
  return (
    <PageShell sectionId="assistants" title="Bases documentaires des assistants" noFavorite
      breadcrumbs={[{ href: "/assistants", label: "Assistants IA" }, { label: "Bases documentaires" }]}
      intro="Les documents choisis par les responsables d'AgriTerre pour chaque assistant. Les assistants les consultent en priorité ; certains répondent uniquement à partir d'eux.">
      <Callout title="Des sources choisies, non modifiables depuis le site">
        Les documents de chaque assistant sont sélectionnés et ajoutés par les responsables de la plateforme, puis indexés. Les visiteurs peuvent les interroger mais pas les modifier.
        En mode hors ligne, la recherche se fait entièrement dans votre navigateur.
      </Callout>

      {filled.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-ardoise/30 p-6 text-center text-sm">
          Aucun document n&apos;a encore été fourni aux assistants. Les bases documentaires apparaîtront ici dès leur ajout.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {filled.map((c) => (
            <Card key={c.id}>
              <div id={c.id} className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl">{collectionName(c)}</h2>
                <Badge tone={c.mode === "documents_uniquement" ? "terre" : "vert"}>{c.mode === "documents_uniquement" ? "Répond uniquement à partir de ces documents" : "Documents consultés en priorité"}</Badge>
              </div>
              {c.description && <p className="mt-1 text-sm">{c.description}</p>}
              <ul className="mt-3 divide-y divide-ardoise/10 text-sm">
                {c.documents.map((d) => (
                  <li key={d.id} className="py-2">
                    <span className="font-semibold">{d.url ? <ExtLink href={d.url}>{d.titre}</ExtLink> : d.titre}</span>
                    <span className="text-ardoise/70"> — {[d.editeur, d.date, d.pages > 1 ? `${d.pages} pages` : null, fmtSize(d.taille)].filter(Boolean).join(" · ")}</span>
                  </li>
                ))}
              </ul>
              <DocumentChat collectionId={c.id} name={collectionName(c)} />
            </Card>
          ))}
        </div>
      )}

      {empty.length > 0 && (
        <p className="mt-8 text-sm text-ardoise/75">Assistants sans document fourni pour l&apos;instant (ils utilisent la bibliothèque AgriTerre et les sources autorisées de leur rubrique) : {empty.map(collectionName).join(", ")}.</p>
      )}
    </PageShell>
  );
}
