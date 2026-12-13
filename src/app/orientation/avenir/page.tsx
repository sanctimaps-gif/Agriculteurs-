import { PageShell } from "@/components/layout/PageShell";
import { OrientationProject } from "@/components/tools/OrientationProject";

export const metadata = { title: "Mon projet d'avenir" };

export default function Page() {
  return (
    <PageShell sectionId="orientation" title="Mon projet d'avenir" breadcrumbs={[{ label: "AgriOrientation", href: "/orientation" }, { label: "Mon projet d'avenir" }]} intro="Un espace personnel pour explorer, noter et préparer vos étapes — sans compte, sans transmission de données.">
      <OrientationProject />
    </PageShell>
  );
}
