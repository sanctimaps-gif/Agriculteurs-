import { notFound } from "next/navigation";
import { FichePage } from "@/components/encyclopedie/FichePage";
import { ELEVAGE, getElevage } from "@/content/encyclopedie/elevage";

export function generateStaticParams() {
  return ELEVAGE.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const f = getElevage((await params).slug);
  return { title: f ? f.name : "Fiche introuvable", description: f?.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const f = getElevage((await params).slug);
  if (!f) notFound();
  return <FichePage fiche={f} sectionId="elevage" parent={{ label: "Élevage", href: "/encyclopedie/elevage" }} />;
}
