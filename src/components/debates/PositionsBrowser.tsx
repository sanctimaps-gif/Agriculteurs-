"use client";

import { useState } from "react";
import { ACTOR_TYPES, type Position } from "@/lib/debates/dossiers";

/** Comparaison des positions documentées : filtre par type d'acteur, chaque position renvoie à son document original. */
export function PositionsBrowser({ positions }: { positions: Position[] }) {
  const [type, setType] = useState("");
  if (positions.length === 0) return (
    <p className="text-sm">Aucune position n&apos;est encore documentée pour ce dossier. AgriTerre n&apos;attribue jamais une opinion à une organisation sans document justificatif : les positions sont ajoutées par les responsables, avec le lien vers le texte original.</p>
  );
  const list = positions.filter((p) => !type || p.typeActeur === type);
  const byId = new Map(positions.map((p) => [p.id, p]));
  return (
    <div>
      <select aria-label="Type d'acteur" className="rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">Tous les acteurs</option>{Object.entries(ACTOR_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {list.map((p) => (
          <li key={p.id} id={p.id} className="rounded-xl border border-beige bg-white p-3 text-sm">
            <p className="text-xs text-ardoise/70">{ACTOR_TYPES[p.typeActeur]} · {new Date(p.date).toLocaleDateString("fr-FR")}</p>
            <h4 className="font-semibold text-foret">{p.organisation}</h4>
            <p className="mt-1">{p.resume}</p>
            {p.citationCourte && <blockquote className="mt-1 border-l-4 border-beige pl-2 italic">« {p.citationCourte} »</blockquote>}
            {p.arguments.length > 0 && <ul className="mt-1 list-disc pl-5">{p.arguments.map((a, i) => <li key={i}>{a}</li>)}</ul>}
            {p.reponses.length > 0 && <p className="mt-1 text-xs">En réponse à : {p.reponses.map((r) => <a key={r} href={`#${r}`} className="underline">{byId.get(r)?.organisation ?? r}</a>)}</p>}
            <p className="mt-2 text-xs">Document original : <a className="underline" href={p.documentUrl} target="_blank" rel="noopener noreferrer">{p.documentTitre}</a> · vérifié le {new Date(p.verifieLe).toLocaleDateString("fr-FR")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
