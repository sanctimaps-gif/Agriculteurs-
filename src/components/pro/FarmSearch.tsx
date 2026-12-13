"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { collection } from "@/lib/pro/model";
import { searchFarm, COLLECTION_PAGE } from "@/lib/pro/search";
import { useWorkspace } from "@/lib/pro/use-workspace";
import { ModuleHeader } from "./ModuleHeader";

/** Recherche globale dans les données de l'exploitation (sur l'appareil, hors connexion). */
export function FarmSearch() {
  const { ws } = useWorkspace();
  const [q, setQ] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQ(new URLSearchParams(window.location.search).get("q") ?? "");
  }, []);
  const hits = searchFarm(ws, q, { limit: 60 });
  return (
    <>
      <ModuleHeader title="Rechercher dans mon exploitation" intro="Parcelles, interventions, stocks, documents, animaux… La recherche s’effectue sur l’appareil, même hors connexion." />
      <label htmlFor="fs-q" className="sr-only">Recherche</label>
      <input id="fs-q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex. : colza, vidange, facture, FR001…" className="w-full rounded-xl border border-beige px-4 py-3 text-lg" />
      {q.trim().length > 1 && (
        <>
          <p className="mt-3 text-sm text-ardoise/70">{hits.length} résultat(s)</p>
          <ul className="mt-2 divide-y divide-beige rounded-2xl border border-beige bg-white">
            {hits.map((h) => (
              <li key={h.collection + h.record.id} className="p-3">
                <Link href={h.collection === "plots" ? `/pro/parcelles?id=${h.record.id}` : COLLECTION_PAGE[h.collection]} className="font-medium text-agri underline">{h.label}</Link>
                <span className="ml-2 rounded-full bg-beige px-2 py-0.5 text-xs">{collection(h.collection).singular}</span>
                <p className="mt-1 text-xs text-ardoise/70">{h.text.slice(0, 220)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
