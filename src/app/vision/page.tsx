import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Vision } from "@/components/vision/Vision";
import { ALL_CROPS } from "@/content/encyclopedie/cultures";
import { ELEVAGE } from "@/content/encyclopedie/elevage";

export const metadata = { title: "AgriVision — reconnaissance d'images" };

export default function Page() {
  return (
    <PageShell sectionId="vision" intro={<>Photographiez une plante, un insecte, un sol ou du matériel : AgriVision décrit ce qui est visible et propose des pistes prudentes à vérifier. Pour approfondir, consultez l&apos;<Link className="underline" href="/encyclopedie">encyclopédie</Link> ou le <Link className="underline" href="/lab">laboratoire virtuel</Link>.</>}>
      <Vision fiches={[...ALL_CROPS.map((c) => ({ name: c.name, href: `/encyclopedie/cultures/${c.slug}` })), ...ELEVAGE.map((e) => ({ name: e.name, href: `/encyclopedie/elevage/${e.slug}` }))]} />
    </PageShell>
  );
}
