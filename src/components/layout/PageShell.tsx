import Link from "next/link";
import type { ReactNode } from "react";
import { getSection } from "@/content/sections";
import { getPersona } from "@/lib/ai/personas";
import { SectionAssistant } from "@/components/ai/SectionAssistant";
import { VisitTracker } from "@/components/layout/VisitTracker";
import { FavoriteButton } from "@/components/ui/FavoriteButton";

interface Props {
  sectionId: string;
  title?: string;
  intro?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  /** Niveau du titre : 2 quand la page a déjà un h1 (accueil). */
  headingLevel?: 1 | 2;
  children: ReactNode;
  /** Masquer le bouton favori (pages utilitaires) */
  noFavorite?: boolean;
  wide?: boolean;
  /** La page affiche elle-même l'assistant (pas de bouton flottant) */
  inlineAssistant?: boolean;
}

/**
 * Gabarit commun de toutes les pages : fil d'Ariane, titre, favori, historique,
 * et l'assistant IA contextuel de la rubrique (exigence fondamentale).
 */
export function PageShell({ sectionId, title, intro, breadcrumbs, children, noFavorite, wide, headingLevel = 1, inlineAssistant }: Props) {
  const H = headingLevel === 2 ? "h2" : "h1";
  const section = getSection(sectionId);
  const persona = getPersona(section.persona);
  const pageTitle = title ?? section.title;
  return (
    <>
      <VisitTracker title={pageTitle} />
      <div className={`mx-auto px-4 pb-24 pt-6 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>
        <nav aria-label="Fil d'Ariane" className="text-xs text-ardoise/70">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:underline">Accueil</Link></li>
            {sectionId !== "accueil" && !breadcrumbs && (
              <li>› <span aria-current="page">{section.title}</span></li>
            )}
            {breadcrumbs?.map((b, i) => (
              <li key={i}>
                › {b.href ? <Link href={b.href} className="hover:underline">{b.label}</Link> : <span aria-current="page">{b.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-3 flex flex-wrap items-start gap-3">
          <H className="flex-1 text-3xl font-semibold md:text-4xl">{pageTitle}</H>
          {!noFavorite && <FavoriteButton title={pageTitle} />}
        </div>
        {intro && <div className="mt-3 max-w-3xl text-lg text-ardoise/90">{intro}</div>}
        <div className="mt-8">{children}</div>
      </div>
      {!inlineAssistant && <SectionAssistant
        meta={{
          sectionId: section.id,
          sectionTitle: section.shortTitle ?? section.title,
          personaName: persona.name,
          personaId: persona.id,
          personaTagline: persona.tagline,
          suggestions: section.suggestions,
          limits: persona.limits,
        }}
      />}
    </>
  );
}
