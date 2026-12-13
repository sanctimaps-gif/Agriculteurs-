"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, X, Star, User } from "lucide-react";
import { NAV_GROUPS, sectionsByGroup } from "@/content/sections";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(null);
    setMobile(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-beige bg-creme/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" aria-label="AgriTerre — accueil">
          <Logo />
        </Link>
        <nav aria-label="Navigation principale" className="ml-4 hidden flex-1 lg:block">
          <ul className="flex items-center gap-1">
            {NAV_GROUPS.map((g) => (
              <li key={g.id} className="relative">
                <button
                  type="button"
                  aria-expanded={open === g.id}
                  aria-controls={`menu-${g.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(open === g.id ? null : g.id);
                  }}
                  className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-ardoise hover:bg-vert-clair"
                >
                  {g.title} <ChevronDown className="h-4 w-4" aria-hidden />
                </button>
                {open === g.id && (
                  <div id={`menu-${g.id}`} className="absolute left-0 top-full mt-2 w-80 rounded-xl border border-beige bg-white p-2 shadow-xl">
                    <p className="px-3 pb-2 pt-1 text-xs text-terre">{g.description}</p>
                    <ul>
                      {sectionsByGroup(g.id).map((s) => (
                        <li key={s.id}>
                          <Link href={s.path} className="block rounded-lg px-3 py-2 hover:bg-vert-clair">
                            <span className="block text-sm font-semibold text-foret">{s.title}</span>
                            <span className="block text-xs text-ardoise/80">{s.description}</span>
                          </Link>
                        </li>
                      ))}
                      {g.id === "outils" && (
                        <li>
                          <Link href="/pro" className="block rounded-lg px-3 py-2 hover:bg-vert-clair">
                            <span className="block text-sm font-semibold text-foret">AgriTerre Exploitation (espace pro)</span>
                            <span className="block text-xs text-ardoise/80">Gérer mon exploitation : parcelles, carnet, élevage, stocks, économie, tâches.</span>
                          </Link>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/recherche" className="rounded-md p-2 hover:bg-vert-clair" aria-label="Recherche globale">
            <Search className="h-5 w-5" />
          </Link>
          <Link href="/mon-espace" className="rounded-md p-2 hover:bg-vert-clair" aria-label="Mon espace : favoris, historique, préférences">
            <Star className="h-5 w-5" />
          </Link>
          <Link href="/compte" className="rounded-md p-2 hover:bg-vert-clair" aria-label="Compte">
            <User className="h-5 w-5" />
          </Link>
          <button type="button" className="rounded-md p-2 hover:bg-vert-clair lg:hidden" aria-label={mobile ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {mobile && (
        <nav aria-label="Navigation mobile" className="max-h-[75vh] overflow-y-auto border-t border-beige bg-creme px-4 pb-6 lg:hidden">
          {NAV_GROUPS.map((g) => (
            <div key={g.id} className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-terre">{g.title}</p>
              <ul className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2">
                {sectionsByGroup(g.id).map((s) => (
                  <li key={s.id}>
                    <Link href={s.path} className="block rounded-md px-2 py-2 text-sm hover:bg-vert-clair">
                      {s.title}
                    </Link>
                  </li>
                ))}
                {g.id === "outils" && <li><Link href="/pro" className="block rounded-md px-2 py-2 text-sm font-semibold hover:bg-vert-clair">AgriTerre Exploitation (espace pro)</Link></li>}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
