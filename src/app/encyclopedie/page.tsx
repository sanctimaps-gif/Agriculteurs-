import { Sprout, Beef, Tractor } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { Card, Callout } from "@/components/ui/bits";
import { CROPS, SYNTH_CROPS } from "@/content/encyclopedie/cultures";
import { ELEVAGE } from "@/content/encyclopedie/elevage";
import { MATERIEL } from "@/content/encyclopedie/materiel";
import { LEVELS } from "@/content/encyclopedie/schema";

export const metadata = { title: "Encyclopédie agricole" };

export default function Page() {
  const blocks = [
    { href: "/encyclopedie/cultures", title: "Cultures végétales", icon: Sprout, text: `${CROPS.length} fiches détaillées (céréales, oléagineux, protéagineux, cultures industrielles, fourrages, vigne, arboriculture) et ${SYNTH_CROPS.length} fiches de synthèse en rédaction.` },
    { href: "/encyclopedie/elevage", title: "Élevage", icon: Beef, text: `${ELEVAGE.length} fiches : bovins, ovins, caprins, porcins, volailles, équins, apiculture, aquaculture, cuniculture.` },
    { href: "/encyclopedie/materiel", title: "Matériel agricole", icon: Tractor, text: `${MATERIEL.length} fiches : tracteur, travail du sol, semis, fertilisation, protection, récolte, irrigation, numérique, bâtiments.` },
  ];
  return (
    <PageShell sectionId="encyclopedie" intro="Des fiches structurées et sourcées, lisibles à quatre niveaux, du collégien curieux au professionnel.">
      <div className="grid gap-4 md:grid-cols-3">
        {blocks.map((b) => (
          <Card key={b.href} href={b.href}>
            <b.icon className="h-8 w-8 text-agri" aria-hidden />
            <h2 className="mt-3 text-xl">{b.title}</h2>
            <p className="mt-1 text-sm text-ardoise/80">{b.text}</p>
          </Card>
        ))}
      </div>
      <h2 className="mt-10 text-2xl">Quatre niveaux de lecture</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LEVELS.map((l) => (
          <li key={l.id} className="rounded-xl border border-beige bg-white p-4">
            <p className="font-semibold text-foret">{l.label}</p>
            <p className="text-sm text-ardoise/80">{l.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-ardoise/80">Le niveau par défaut se règle dans « Mon espace » ; il peut être changé sur chaque fiche.</p>
      <div className="mt-8">
        <Callout title="Méthode">
          Les fiches présentent des connaissances agronomiques générales. Elles n&apos;affichent aucun chiffre (rendement, effectif, prix) sans source datée et renvoient aux instituts techniques (Arvalis, Terres Inovia, Idele, IFIP, ITAVI, CTIFL, IFV, ITAB) et aux statistiques officielles (Agreste, FAOSTAT) pour les références chiffrées et les préconisations locales. Elles ne remplacent pas le conseil d&apos;un technicien.
        </Callout>
      </div>
    </PageShell>
  );
}
