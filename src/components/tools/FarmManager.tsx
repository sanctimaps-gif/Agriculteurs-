"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { KEYS, useLocal } from "@/lib/local-store";

interface Parcelle { id: string; nom: string; surfaceHa: number; culture: string; notes: string }
interface Intervention { id: string; date: string; parcelleId: string; type: string; produit: string; dose: string; notes: string }
interface Farm { parcelles: Parcelle[]; interventions: Intervention[] }

const EMPTY: Farm = { parcelles: [], interventions: [] };
const TYPES = ["Travail du sol", "Semis / plantation", "Fertilisation", "Traitement phytosanitaire", "Irrigation", "Désherbage mécanique", "Récolte", "Observation", "Autre"];

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

function download(name: string, content: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Carnet d'exploitation local : parcelles et interventions, export/import, rien n'est envoyé. */
export function FarmManager() {
  const [raw, setFarm, ready] = useLocal<Farm>(KEYS.farm, EMPTY);
  const farm = { ...EMPTY, ...raw };
  const [p, setP] = useState({ nom: "", surfaceHa: "", culture: "", notes: "" });
  const [it, setIt] = useState({ date: new Date().toISOString().slice(0, 10), parcelleId: "", type: TYPES[0], produit: "", dose: "", notes: "" });
  const [msg, setMsg] = useState<string | null>(null);

  const total = farm.parcelles.reduce((s, x) => s + (x.surfaceHa || 0), 0);
  const name = (id: string) => farm.parcelles.find((x) => x.id === id)?.nom ?? "—";

  function addParcelle(e: React.FormEvent) {
    e.preventDefault();
    const surface = parseFloat(p.surfaceHa);
    if (!p.nom.trim() || !(surface > 0)) return setMsg("Indiquez un nom et une surface positive.");
    setFarm({ ...farm, parcelles: [...farm.parcelles, { id: crypto.randomUUID(), nom: p.nom.trim().slice(0, 80), surfaceHa: surface, culture: p.culture.trim().slice(0, 80), notes: p.notes.slice(0, 500) }] });
    setP({ nom: "", surfaceHa: "", culture: "", notes: "" });
    setMsg(null);
  }

  function addIntervention(e: React.FormEvent) {
    e.preventDefault();
    if (!it.parcelleId) return setMsg("Choisissez une parcelle.");
    setFarm({ ...farm, interventions: [{ id: crypto.randomUUID(), ...it, produit: it.produit.slice(0, 120), dose: it.dose.slice(0, 60), notes: it.notes.slice(0, 500) }, ...farm.interventions] });
    setIt({ ...it, produit: "", dose: "", notes: "" });
    setMsg(null);
  }

  function exportCsv() {
    const head = ["date", "parcelle", "surface_ha", "culture", "type", "produit", "dose", "notes"].join(";");
    const rows = farm.interventions.map((i) => {
      const pa = farm.parcelles.find((x) => x.id === i.parcelleId);
      return [i.date, pa?.nom ?? "", pa?.surfaceHa ?? "", pa?.culture ?? "", i.type, i.produit, i.dose, i.notes].map(csvCell).join(";");
    });
    download("registre-interventions.csv", "﻿" + [head, ...rows].join("\n"), "text/csv;charset=utf-8");
  }

  async function importJson(f?: File) {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!Array.isArray(j.parcelles) || !Array.isArray(j.interventions)) throw new Error();
      setFarm({ parcelles: j.parcelles, interventions: j.interventions });
      setMsg("Import réussi.");
    } catch {
      setMsg("Fichier invalide : utilisez un export JSON d'AgriTerre.");
    }
  }

  if (!ready) return <p>Chargement…</p>;

  return (
    <div className="space-y-8">
      {msg && <p role="status" className="rounded-lg bg-beige/60 p-3 text-sm">{msg}</p>}
      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-parc">
        <h2 id="h-parc" className="text-xl">Parcelles <span className="text-base font-normal text-ardoise/70">— {farm.parcelles.length} parcelle(s), {total.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ha</span></h2>
        <form onSubmit={addParcelle} className="mt-3 grid gap-2 sm:grid-cols-5">
          <input aria-label="Nom de la parcelle" placeholder="Nom (ex. Grand champ)" value={p.nom} onChange={(e) => setP({ ...p, nom: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <input aria-label="Surface en hectares" placeholder="Surface (ha)" inputMode="decimal" value={p.surfaceHa} onChange={(e) => setP({ ...p, surfaceHa: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <input aria-label="Culture" placeholder="Culture en place" value={p.culture} onChange={(e) => setP({ ...p, culture: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <input aria-label="Notes" placeholder="Notes" value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <button className="flex items-center justify-center gap-1 rounded-md bg-agri px-3 py-1.5 text-sm text-white"><Plus className="h-4 w-4" /> Ajouter</button>
        </form>
        {farm.parcelles.length > 0 && (
          <ul className="mt-3 divide-y divide-beige/70 text-sm">
            {farm.parcelles.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-2 py-2">
                <span><strong>{x.nom}</strong> — {x.surfaceHa} ha{x.culture && ` · ${x.culture}`}{x.notes && <span className="text-ardoise/70"> · {x.notes}</span>}</span>
                <button onClick={() => confirm(`Supprimer ${x.nom} et ses interventions ?`) && setFarm({ parcelles: farm.parcelles.filter((y) => y.id !== x.id), interventions: farm.interventions.filter((i) => i.parcelleId !== x.id) })} aria-label={`Supprimer ${x.nom}`}><Trash2 className="h-4 w-4 text-ardoise/60" /></button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-ardoise/70">Le calcul de surface à partir de points GPS est disponible dans les <Link className="underline" href="/outils">outils</Link>.</p>
      </section>

      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-int">
        <h2 id="h-int" className="text-xl">Registre des interventions</h2>
        <form onSubmit={addIntervention} className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <input type="date" aria-label="Date" value={it.date} onChange={(e) => setIt({ ...it, date: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <select aria-label="Parcelle" value={it.parcelleId} onChange={(e) => setIt({ ...it, parcelleId: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm">
            <option value="">Parcelle…</option>
            {farm.parcelles.map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </select>
          <select aria-label="Type d'intervention" value={it.type} onChange={(e) => setIt({ ...it, type: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <input aria-label="Produit" placeholder="Produit / matériel" value={it.produit} onChange={(e) => setIt({ ...it, produit: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <input aria-label="Dose" placeholder="Dose (ex. 1,5 L/ha)" value={it.dose} onChange={(e) => setIt({ ...it, dose: e.target.value })} className="rounded-md border border-beige px-2 py-1.5 text-sm" />
          <button className="flex items-center justify-center gap-1 rounded-md bg-agri px-3 py-1.5 text-sm text-white"><Plus className="h-4 w-4" /> Enregistrer</button>
        </form>
        {farm.interventions.length === 0 ? <p className="mt-3 text-sm text-ardoise/70">Aucune intervention enregistrée.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-beige text-left"><th scope="col" className="p-2">Date</th><th scope="col" className="p-2">Parcelle</th><th scope="col" className="p-2">Type</th><th scope="col" className="p-2">Produit</th><th scope="col" className="p-2">Dose</th><th className="p-2"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {farm.interventions.map((i) => (
                  <tr key={i.id} className="border-b border-beige/60">
                    <td className="p-2">{new Date(i.date).toLocaleDateString("fr-FR")}</td><td className="p-2">{name(i.parcelleId)}</td><td className="p-2">{i.type}</td><td className="p-2">{i.produit}</td><td className="p-2">{i.dose}</td>
                    <td className="p-2"><button onClick={() => setFarm({ ...farm, interventions: farm.interventions.filter((x) => x.id !== i.id) })} aria-label="Supprimer l'intervention"><Trash2 className="h-4 w-4 text-ardoise/60" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <button onClick={exportCsv} className="flex items-center gap-2 rounded-full bg-agri px-4 py-2 text-sm font-semibold text-white"><Download className="h-4 w-4" /> Registre CSV</button>
        <button onClick={() => download("exploitation-agriterre.json", JSON.stringify({ exporteLe: new Date().toISOString(), ...farm }, null, 2), "application/json")} className="flex items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-sm"><Download className="h-4 w-4" /> Sauvegarde JSON</button>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-sm"><Upload className="h-4 w-4" /> Restaurer<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => importJson(e.target.files?.[0])} /></label>
      </div>
      <p className="text-xs text-ardoise/70">Données privées enregistrées uniquement dans ce navigateur (pensez à faire des sauvegardes). Elles ne sont jamais publiées. La synchronisation multi-appareils et le partage avec des associés passeront par un compte (base Supabase, à configurer). Ce carnet ne remplace pas les registres réglementaires exigés (ex. registre phytosanitaire) s&apos;il ne contient pas toutes les mentions obligatoires.</p>
    </div>
  );
}
