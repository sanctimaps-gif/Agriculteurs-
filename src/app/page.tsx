import Link from "next/link";
import { NAV_GROUPS, sectionsByGroup } from "@/content/sections";
import { PageShell } from "@/components/layout/PageShell";
import { GlobalSearchBox } from "@/components/ui/GlobalSearchBox";
import { HomePersonalized } from "@/components/home/HomePersonalized";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-foret text-white">
        <div aria-hidden className="absolute inset-0 opacity-25" style={{ backgroundImage: "repeating-linear-gradient(170deg, transparent 0 22px, rgba(232,223,200,.25) 22px 24px)" }} />
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="text-sm uppercase tracking-[0.2em] text-beige">AgriTerre</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold !text-white md:text-6xl">Comprendre l&apos;agriculture, apprendre de la terre, construire demain.</h1>
          <p className="mt-5 max-w-2xl text-lg text-vert-clair">
            Une plateforme consacrée à toute l&apos;agriculture — française, européenne et mondiale : sciences, territoires, acteurs, chiffres sourcés, agriculture biologique, métiers, outils et assistants IA spécialisés qui citent leurs sources.
          </p>
          <div className="mt-8 max-w-2xl">
            <GlobalSearchBox large />
          </div>
        </div>
      </section>
      <PageShell sectionId="accueil" title="Explorer AgriTerre" noFavorite headingLevel={2}>
        <HomePersonalized />
        <h2 className="mt-12 text-2xl">Toutes les rubriques</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {NAV_GROUPS.map((g) => (
            <div key={g.id}>
              <p className="text-xs font-bold uppercase tracking-wide text-terre">{g.title}</p>
              <ul className="mt-2 space-y-1">
                {sectionsByGroup(g.id).map((s) => (
                  <li key={s.id}>
                    <Link href={s.path} className="text-sm text-foret hover:underline">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageShell>
    </>
  );
}
