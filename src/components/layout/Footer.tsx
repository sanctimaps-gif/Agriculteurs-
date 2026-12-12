import Link from "next/link";
import { NAV_GROUPS, sectionsByGroup } from "@/content/sections";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-foret text-vert-clair">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-5">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="font-serif text-lg text-white">AgriTerre</span>
          </div>
          <p className="mt-3 text-sm italic">« Comprendre l&apos;agriculture, apprendre de la terre, construire demain. »</p>
        </div>
        {NAV_GROUPS.slice(0, 8).map((g) => (
          <div key={g.id}>
            <p className="font-semibold text-white">{g.title}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {sectionsByGroup(g.id).map((s) => (
                <li key={s.id}>
                  <Link href={s.path} className="hover:text-white hover:underline">
                    {s.shortTitle ?? s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-4 px-4 py-4 text-xs">
          <Link href="/a-propos" className="hover:underline">À propos et méthode</Link>
          <Link href="/statut" className="hover:underline">Statut des fonctionnalités</Link>
          <Link href="/confidentialite" className="hover:underline">Confidentialité</Link>
          <Link href="/accessibilite" className="hover:underline">Accessibilité</Link>
          <Link href="/bibliotheque/sources" className="hover:underline">Registre des sources</Link>
          <span className="ml-auto opacity-80">Cartes © contributeurs OpenStreetMap · Données Banque mondiale CC BY 4.0</span>
        </div>
      </div>
    </footer>
  );
}
