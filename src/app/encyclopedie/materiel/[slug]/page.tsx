import { notFound } from "next/navigation";
import { FichePage } from "@/components/encyclopedie/FichePage";
import { MATERIEL, getMateriel } from "@/content/encyclopedie/materiel";

export function generateStaticParams() {
  return MATERIEL.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const f = getMateriel((await params).slug);
  return { title: f ? f.name : "Fiche introuvable", description: f?.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const f = getMateriel((await params).slug);
  if (!f) notFound();
  return <FichePage fiche={f} sectionId="materiel" parent={{ label: "Matériel agricole", href: "/encyclopedie/materiel" }} />;
}
