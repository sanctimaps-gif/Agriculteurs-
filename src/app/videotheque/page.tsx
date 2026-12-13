import { PageShell } from "@/components/layout/PageShell";
import { VideoLibrary } from "@/components/videos/VideoLibrary";
import { Callout } from "@/components/ui/bits";
import { VIDEO_CATEGORIES, VIDEOS } from "@/lib/videos/catalog";

export const metadata = { title: "Vidéothèque agricole" };

export default function Page() {
  return (
    <PageShell sectionId="videotheque" intro="Reportages, cours, conférences et démonstrations sélectionnés par les responsables d'AgriTerre. Les vidéos sont lues avec le lecteur officiel de leur plateforme : AgriTerre n'héberge aucune vidéo.">
      {VIDEOS.length === 0 ? (
        <Callout tone="warning" title="Catalogue en cours de constitution">
          Aucune vidéo n&apos;a encore été fournie par les responsables : la vidéothèque reste vide plutôt que d&apos;afficher des vidéos non vérifiées. Les catégories prévues sont : {VIDEO_CATEGORIES.join(", ")}.
        </Callout>
      ) : <VideoLibrary videos={VIDEOS} />}
      <p className="mt-6 text-xs text-ardoise/70">L&apos;assistant AgriVidéo ne travaille que sur les fiches (métadonnées, résumé, chapitres) : il n&apos;a pas accès au contenu des vidéos et le précise.</p>
    </PageShell>
  );
}
