"use client";

import { useState } from "react";
import { Quiz } from "./LabShared";

type Stage = { id: string; name: string; text: string };
const RUMINANT: Stage[] = [
  { id: "bouche", name: "Bouche", text: "Mastication rapide puis rumination : l'animal régurgite et remâche les fibres." },
  { id: "rumen", name: "Rumen (panse)", text: "Grand réservoir où des micro-organismes (bactéries, protozoaires, champignons) fermentent la cellulose. Produit des acides gras volatils, source majeure d'énergie, et du méthane." },
  { id: "reseau", name: "Réseau (bonnet)", text: "Trie les particules et participe à la régurgitation." },
  { id: "feuillet", name: "Feuillet", text: "Absorbe une partie de l'eau et des minéraux." },
  { id: "caillette", name: "Caillette", text: "Estomac « vrai », acide, comparable à celui des monogastriques. Digère notamment les microbes venus du rumen, source de protéines." },
  { id: "intestin", name: "Intestins", text: "Absorption des nutriments, fermentations complémentaires dans le gros intestin." },
];
const MONOGASTRIC: Stage[] = [
  { id: "bouche", name: "Bouche", text: "Mastication et début de digestion de l'amidon par la salive." },
  { id: "estomac", name: "Estomac unique", text: "Digestion acide et enzymatique des protéines. Peu de digestion des fibres." },
  { id: "intestin-grele", name: "Intestin grêle", text: "Digestion enzymatique et absorption de l'essentiel des nutriments." },
  { id: "gros-intestin", name: "Gros intestin", text: "Fermentation microbienne limitée d'une partie des fibres." },
];

export function AnimalLab() {
  const [kind, setKind] = useState<"ruminant" | "monogastrique">("ruminant");
  const [sel, setSel] = useState(0);
  const stages = kind === "ruminant" ? RUMINANT : MONOGASTRIC;
  const s = stages[Math.min(sel, stages.length - 1)];
  return (
    <div>
      <p className="inline-block rounded-full bg-beige px-3 py-1 text-xs font-semibold text-terre">Schéma explicatif — pas de calcul</p>
      <div className="mt-4 flex gap-2" role="group" aria-label="Type de digestion">
        {(["ruminant", "monogastrique"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSel(0); }}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${kind === k ? "bg-foret text-white" : "border border-foret/30 bg-white"}`}>
            {k === "ruminant" ? "Ruminant (vache, brebis, chèvre)" : "Monogastrique (porc, volaille)"}
          </button>
        ))}
      </div>
      <ol className="mt-4 flex flex-wrap items-center gap-2" aria-label="Étapes du tube digestif">
        {stages.map((st, i) => (
          <li key={st.id} className="flex items-center gap-2">
            <button type="button" onClick={() => setSel(i)} aria-current={i === sel ? "step" : undefined}
              className={`rounded-xl border px-3 py-2 text-sm ${i === sel ? "border-agri bg-agri/10 font-semibold" : "border-beige bg-white"}`}>{st.name}</button>
            {i < stages.length - 1 && <span aria-hidden="true">→</span>}
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-2xl border border-beige bg-white p-4" aria-live="polite">
        <h3 className="font-semibold">{s.name}</h3>
        <p className="mt-1 text-sm">{s.text}</p>
      </div>
      <section className="mt-6 rounded-2xl border border-beige bg-creme p-4 text-sm">
        <h3 className="font-semibold">Sources et limites</h3>
        <ul className="mt-2 list-disc pl-5">
          <li>INRA (2018), <em>Alimentation des ruminants</em>, éditions Quæ.</li>
          <li>Schéma volontairement simplifié : la physiologie réelle varie selon l&apos;espèce, l&apos;âge (un veau non sevré digère d&apos;abord le lait dans la caillette) et la ration.</li>
          <li>Aucune valeur chiffrée n&apos;est donnée ici ; consultez la source pour les données quantitatives.</li>
        </ul>
      </section>
      <Quiz id="digestion-animale" questions={[
        { q: "Où se fait l'essentiel de la fermentation des fibres chez la vache ?", options: ["Dans la caillette", "Dans le rumen", "Dans la bouche"], answer: 1, explanation: "Les micro-organismes du rumen dégradent la cellulose." },
        { q: "Pourquoi le porc valorise-t-il mal l'herbe par rapport à la vache ?", options: ["Il n'a pas de rumen pour fermenter les fibres", "Il ne mâche pas", "Il n'a pas d'intestin grêle"], answer: 0, explanation: "Sans pré-estomac fermentaire, la digestion des fibres reste limitée." },
      ]} />
    </div>
  );
}
