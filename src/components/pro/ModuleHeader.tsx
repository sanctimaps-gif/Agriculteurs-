import type { ReactNode } from "react";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { VisitTracker } from "@/components/layout/VisitTracker";

/** En-tête commun : titre, favori, aide contextuelle repliable. */
export function ModuleHeader({ title, intro, help }: { title: string; intro?: ReactNode; help?: ReactNode }) {
  return (
    <header className="mb-6">
      <VisitTracker title={title} />
      <div className="flex flex-wrap items-start gap-3">
        <h1 className="flex-1 text-2xl font-semibold md:text-3xl">{title}</h1>
        <FavoriteButton title={title} />
      </div>
      {intro && <p className="mt-2 max-w-3xl text-ardoise/90">{intro}</p>}
      {help && (
        <details className="mt-3 max-w-3xl rounded-xl bg-vert-clair/60 p-3 text-sm">
          <summary className="cursor-pointer font-medium">Aide : comment ça marche ?</summary>
          <div className="mt-2 space-y-2">{help}</div>
        </details>
      )}
    </header>
  );
}
