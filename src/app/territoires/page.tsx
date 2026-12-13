import { PageShell } from "@/components/layout/PageShell";
import { Territories } from "@/components/territories/Territories";
import { Callout } from "@/components/ui/bits";
import { PLACES } from "@/lib/places/places";

export const metadata = { title: "Territoires — lieux de l'agriculture" };

export default function Page() {
  const supplied = PLACES.filter((p) => !p.id.startsWith("institution-")).length;
  return (
    <PageShell sectionId="territoires" wide intro="Découvrir les lieux qui font vivre l'agriculture : institutions, établissements, fermes ouvertes, coopératives, marchés. Chaque fiche affiche sa source et sa date de vérification.">
      {supplied === 0 && (
        <Callout tone="warning" title="Carte en cours de constitution">
          Seuls les sièges d&apos;institutions déjà décrits sur AgriTerre sont affichés. Les fermes pédagogiques, lycées agricoles, CUMA, marchés et autres lieux seront ajoutés à partir de sources vérifiées fournies par les responsables : aucun lieu n&apos;est inventé.
        </Callout>
      )}
      <div className="mt-4"><Territories places={PLACES} /></div>
      <section className="mt-8 rounded-2xl border border-beige bg-white p-4 text-sm">
        <h2 className="text-xl font-semibold">Proposer un lieu</h2>
        <p className="mt-1">Les exploitations et organisations pourront proposer leur fiche (création, vérification, modération, mise à jour, signalement, suppression). Ce circuit nécessite un compte et la base de données (tables <code>agricultural_places</code>, <code>place_contributions</code>, protégées par RLS) : <strong>en attente de configuration externe</strong>. La position précise d&apos;une exploitation privée n&apos;est jamais publiée automatiquement : seule la commune est affichée sans accord explicite.</p>
      </section>
    </PageShell>
  );
}
