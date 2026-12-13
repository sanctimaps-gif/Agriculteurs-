import { PageShell } from "@/components/layout/PageShell";
import { Callout } from "@/components/ui/bits";
import { MyAssistants } from "@/components/private-ai/MyAssistants";

export const metadata = { title: "Mes assistants — IA sur vos propres documents" };

export default function Page() {
  return (
    <PageShell sectionId="assistants" title="Mes assistants" wide noFavorite
      breadcrumbs={[{ href: "/assistants", label: "Assistants IA" }, { label: "Mes assistants" }]}
      intro="Créez vos propres assistants et donnez-leur vos documents : ils répondent uniquement à partir de ces sources, en citant le passage utilisé, sans recherche sur internet.">
      <Callout title="Vos documents restent chez vous">
        Les fichiers sont lus et stockés <strong>dans votre navigateur</strong>, sur cet appareil (rien n&apos;est envoyé lors de l&apos;ajout).
        En mode <strong>hors ligne</strong>, tout se passe sur l&apos;appareil. En mode <strong>IA rédigée</strong>, seuls les quelques passages utiles à la question
        sont transmis pour la rédaction de la réponse, sans recherche web ni conservation. Pour changer d&apos;appareil ou partager un assistant, utilisez l&apos;export.
      </Callout>
      <div className="mt-6"><MyAssistants /></div>
    </PageShell>
  );
}
