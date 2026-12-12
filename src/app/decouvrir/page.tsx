import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Card, SourceList } from "@/components/ui/bits";
import { ref } from "@/content/encyclopedie/schema";

export const metadata = { title: "Découvrir l'agriculture" };

const GLOSSAIRE: [string, string][] = [
  ["Agriculture", "Ensemble des activités qui produisent des végétaux et des animaux, principalement pour l'alimentation, mais aussi pour des fibres, de l'énergie ou des matériaux."],
  ["Exploitation agricole", "Unité de production dirigée par un ou plusieurs exploitants : terres, bâtiments, animaux, matériel. Elle peut être individuelle ou en société (GAEC, EARL, SCEA…)."],
  ["SAU", "Surface agricole utilisée : terres arables, cultures permanentes (vignes, vergers) et surfaces toujours en herbe d'une exploitation ou d'un territoire."],
  ["Assolement", "Répartition des cultures entre les parcelles d'une exploitation pour une année donnée."],
  ["Rotation", "Succession des cultures sur une même parcelle au fil des années (par exemple colza, puis blé, puis orge). Elle limite maladies, ravageurs et adventices et entretient la fertilité."],
  ["Itinéraire technique", "Suite ordonnée des interventions sur une culture : travail du sol, semis, fertilisation, protection, récolte."],
  ["Intrants", "Produits apportés pour produire : semences, engrais, produits de protection des plantes, aliments du bétail, carburant, eau d'irrigation."],
  ["Adventice", "Plante qui pousse spontanément dans une culture (souvent appelée « mauvaise herbe ») et peut la concurrencer."],
  ["Légumineuse", "Plante (pois, féverole, luzerne, trèfle, soja…) capable, grâce à des bactéries de ses racines, de fixer l'azote de l'air."],
  ["Ruminant", "Herbivore (vache, mouton, chèvre) dont l'estomac à plusieurs compartiments permet de digérer l'herbe grâce à des micro-organismes."],
  ["PAC", "Politique agricole commune de l'Union européenne, créée en 1962 : aides aux agriculteurs, organisation des marchés et développement rural."],
  ["Agriculture biologique", "Mode de production encadré par un règlement européen (UE) 2018/848, qui exclut notamment les produits chimiques de synthèse et les OGM et impose une certification."],
  ["Filière", "Ensemble des acteurs d'un produit, de la production à la consommation : agriculteurs, coopératives, transformateurs, distributeurs."],
  ["Signe de qualité", "Mention officielle (AOP, IGP, Label Rouge, STG, bio) garantissant une origine, un savoir-faire ou un mode de production, gérée en France par l'INAO."],
];

const PARCOURS = [
  { title: "Je découvre", text: "Comment pousse une plante, à quoi sert un tracteur, d'où vient le lait.", links: [["/encyclopedie/cultures/ble-tendre", "Le blé"], ["/encyclopedie/elevage/bovins", "Les vaches"], ["/encyclopedie/materiel/tracteur", "Le tracteur"]] },
  { title: "Je comprends les enjeux", text: "Sols, eau, climat, biodiversité, alimentation, modèles agricoles.", links: [["/sols", "Les sols"], ["/eau", "L'eau"], ["/environnement", "Environnement"], ["/comparateurs", "Comparer les modèles"]] },
  { title: "Je m'oriente", text: "Métiers, formations, Parcoursup, projet professionnel.", links: [["/orientation", "AgriOrientation"]] },
  { title: "Je travaille dans l'agriculture", text: "Outils de calcul, météo, exploitation, réglementation.", links: [["/outils", "Outils"], ["/meteo", "Météo"], ["/reglementation", "Réglementation"]] },
];

export default function Page() {
  return (
    <PageShell sectionId="decouvrir" intro="Les bases pour comprendre l'agriculture : ce qu'elle produit, comment, avec qui, et pourquoi elle est au cœur de grands enjeux de société.">
      <section aria-labelledby="parcours">
        <h2 id="parcours" className="text-2xl">Choisir un parcours</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {PARCOURS.map((p) => (
            <Card key={p.title}>
              <h3 className="text-xl">{p.title}</h3>
              <p className="mt-1 text-sm text-ardoise/80">{p.text}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="rounded-full bg-vert-clair px-3 py-1 text-sm text-foret hover:bg-agri hover:text-creme">{label}</Link></li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="essentiel" className="prose-agri mt-12 max-w-3xl">
        <h2 id="essentiel">L&apos;agriculture en quelques idées</h2>
        <p>Les agriculteurs cultivent des plantes (céréales, oléagineux, légumes, fruits, vigne, fourrages…) et élèvent des animaux (bovins, porcs, volailles, moutons, chèvres…). Ces deux activités sont souvent liées : les cultures nourrissent les animaux, et les effluents des animaux fertilisent les sols.</p>
        <p>Une culture dépend du climat, du sol, de l&apos;eau disponible et du travail de l&apos;agriculteur. Elle peut être menée de façons très différentes : agriculture conventionnelle, raisonnée, biologique, de conservation des sols, agroforesterie… Chaque modèle a ses atouts et ses limites, que la rubrique <Link href="/comparateurs">Comparateurs</Link> présente avec des études référencées.</p>
        <p>L&apos;agriculture est encadrée par des règles européennes (la PAC, les règlements sanitaires et environnementaux) et nationales. Elle fait l&apos;objet de débats publics : revenu des agriculteurs, usage des pesticides, eau, bien-être animal, climat, souveraineté alimentaire. AgriTerre présente ces débats en citant les positions de chaque acteur à partir de ses propres publications.</p>
      </section>

      <section aria-labelledby="glossaire" className="mt-12">
        <h2 id="glossaire" className="text-2xl">Petit glossaire</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          {GLOSSAIRE.map(([t, d]) => (
            <div key={t} className="rounded-xl border border-beige bg-white p-4">
              <dt className="font-semibold text-foret">{t}</dt>
              <dd className="mt-1 text-sm">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <SourceList sources={[ref("agreste", "définitions statistiques (SAU, exploitation)"), ref("ec-agri", "PAC"), ref("inao", "signes de qualité"), ref("eurlex", "règlement (UE) 2018/848"), ref("onisep")]} />
    </PageShell>
  );
}
