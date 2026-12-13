"use client";

import { useMemo, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { useLocal } from "@/lib/local-store";
import { TEMPLATES, compute, createFarm, missingData, newId, parseImport, type VirtualFarm } from "@/lib/simulator/farm";

export const SIMULATOR_KEY = "agriterre:simulateur";
const eur = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";
const input = "w-full min-w-16 rounded-md border border-ardoise/20 bg-white px-1.5 py-1 text-sm";

type Col<T> = { key: keyof T; label: string; type: "text" | "number"; unit?: string };

function EditableTable<T extends { id: string }>({ caption, rows, cols, onChange, onAdd }: { caption: string; rows: T[]; cols: Col<T>[]; onChange: (rows: T[]) => void; onAdd: () => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="mb-1 text-left font-semibold text-foret">{caption}</caption>
        <thead><tr>{cols.map((c) => <th key={String(c.key)} scope="col" className="px-1 text-left text-xs font-medium">{c.label}{c.unit ? ` (${c.unit})` : ""}</th>)}<th><span className="sr-only">Supprimer</span></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {cols.map((c) => (
                <td key={String(c.key)} className="p-1">
                  <input aria-label={`${c.label}`} className={input} type={c.type} min={c.type === "number" ? 0 : undefined} step="any"
                    value={String(r[c.key] ?? "")}
                    onChange={(e) => onChange(rows.map((x) => x.id === r.id ? { ...x, [c.key]: c.type === "number" ? Math.max(0, Number(e.target.value) || 0) : e.target.value.slice(0, 120) } : x))} />
                </td>
              ))}
              <td><button type="button" aria-label="Supprimer la ligne" onClick={() => onChange(rows.filter((x) => x.id !== r.id))} className="p-1 text-ardoise/60 hover:text-red-700"><Trash2 size={16} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onAdd} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-agri"><Plus size={14} /> Ajouter une ligne</button>
    </div>
  );
}

export function Simulator() {
  const [farms, setFarms, ready] = useLocal<VirtualFarm[]>(SIMULATOR_KEY, []);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [tpl, setTpl] = useState("grandes-cultures");
  const [msg, setMsg] = useState<string | null>(null);
  const [sc, setSc] = useState({ name: "", priceVar: 0, yieldVar: 0, costVar: 0 });
  const fileRef = useRef<HTMLInputElement>(null);
  const farm = farms.find((f) => f.id === currentId) ?? farms[0];
  const update = (patch: Partial<VirtualFarm>) => farm && setFarms(farms.map((f) => f.id === farm.id ? { ...f, ...patch } : f));
  const base = useMemo(() => farm && compute(farm), [farm]);
  const missing = useMemo(() => farm ? missingData(farm) : [], [farm]);

  function create(e: React.FormEvent) {
    e.preventDefault();
    const f = createFarm(name.trim().slice(0, 80) || "Mon exploitation virtuelle", tpl);
    setFarms([...farms, f]); setCurrentId(f.id); setName("");
  }
  function exportJson() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ format: "agriterre-simulateur", version: 1, farms }, null, 2)], { type: "application/json" }));
    a.download = "agriterre-simulateur.json"; a.click(); URL.revokeObjectURL(a.href);
  }
  async function importJson(file: File) {
    try {
      const imported = parseImport(await file.text()).map((f) => ({ ...f, id: newId() }));
      setFarms([...farms, ...imported]); setMsg(`${imported.length} exploitation(s) importée(s).`);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Import impossible."); }
  }

  if (!ready) return <p className="text-sm">Chargement…</p>;
  const scenarios = farm ? [{ id: "base", name: "Situation de base", priceVar: 0, yieldVar: 0, costVar: 0 }, ...farm.scenarios] : [];
  const compared = farm ? scenarios.map((s) => ({ s, r: compute(farm, s) })) : [];

  return (
    <div className="space-y-6">
      <div role="note" className="rounded-2xl border border-terre/30 bg-beige/40 p-4 text-sm">
        <strong>Simulation pédagogique.</strong> Toutes les valeurs sont celles que vous saisissez : AgriTerre ne fournit aucun rendement, prix ou coût par défaut. Les résultats ne constituent ni un conseil de gestion, ni une prévision, ni une garantie de rentabilité. Vos exploitations virtuelles restent sur cet appareil.
      </div>

      <form onSubmit={create} className="flex flex-wrap items-end gap-2 rounded-2xl border border-beige bg-white p-4">
        <label className="text-sm">Nom<br /><input className="rounded-lg border border-ardoise/20 px-2 py-1.5" value={name} onChange={(e) => setName(e.target.value)} placeholder="Mon exploitation virtuelle" /></label>
        <label className="text-sm">Structure de départ<br />
          <select className="rounded-lg border border-ardoise/20 bg-white px-2 py-1.5" value={tpl} onChange={(e) => setTpl(e.target.value)}>
            {Object.entries(TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
          </select>
        </label>
        <button className="rounded-full bg-agri px-4 py-2 text-sm font-semibold text-white">Créer</button>
        <span className="flex-1" />
        <button type="button" onClick={exportJson} disabled={!farms.length} className="inline-flex items-center gap-1 rounded-full border border-foret/30 px-3 py-1.5 text-sm disabled:opacity-50"><Download size={14} /> Exporter (JSON)</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-full border border-foret/30 px-3 py-1.5 text-sm"><Upload size={14} /> Importer</button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
      </form>
      {msg && <p role="status" className="text-sm">{msg}</p>}

      {farms.length > 0 && farm && base && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-sm">Exploitation&nbsp;
              <select className="rounded-lg border border-ardoise/20 bg-white px-2 py-1.5" value={farm.id} onChange={(e) => setCurrentId(e.target.value)}>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => { if (confirm(`Supprimer « ${farm.name} » ?`)) { setFarms(farms.filter((f) => f.id !== farm.id)); setCurrentId(null); } }} className="text-sm text-red-800 underline">Supprimer cette exploitation</button>
          </div>

          <section className="space-y-5 rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-xl font-semibold">Hypothèses saisies</h2>
            <EditableTable caption="Cultures (par parcelle)" rows={farm.crops} onChange={(crops) => update({ crops })}
              onAdd={() => update({ crops: [...farm.crops, { id: newId(), plot: "", crop: "", areaHa: 0, yieldTHa: 0, pricePerT: 0, opCostPerHa: 0, aidPerHa: 0 }] })}
              cols={[{ key: "plot", label: "Parcelle", type: "text" }, { key: "crop", label: "Culture", type: "text" }, { key: "areaHa", label: "Surface", type: "number", unit: "ha" }, { key: "yieldTHa", label: "Rendement", type: "number", unit: "t/ha" }, { key: "pricePerT", label: "Prix", type: "number", unit: "€/t" }, { key: "opCostPerHa", label: "Charges op.", type: "number", unit: "€/ha" }, { key: "aidPerHa", label: "Aides", type: "number", unit: "€/ha" }]} />
            <EditableTable caption="Ateliers d'élevage" rows={farm.herds} onChange={(herds) => update({ herds })}
              onAdd={() => update({ herds: [...farm.herds, { id: newId(), species: "", heads: 0, productPerHead: 0, opCostPerHead: 0 }] })}
              cols={[{ key: "species", label: "Atelier", type: "text" }, { key: "heads", label: "Effectif", type: "number", unit: "têtes" }, { key: "productPerHead", label: "Produit", type: "number", unit: "€/tête" }, { key: "opCostPerHead", label: "Charges op.", type: "number", unit: "€/tête" }]} />
            <EditableTable caption="Matériel (amortissement linéaire)" rows={farm.equipment} onChange={(equipment) => update({ equipment })}
              onAdd={() => update({ equipment: [...farm.equipment, { id: newId(), name: "", purchase: 0, residual: 0, years: 5 }] })}
              cols={[{ key: "name", label: "Matériel", type: "text" }, { key: "purchase", label: "Prix d'achat", type: "number", unit: "€" }, { key: "residual", label: "Valeur résiduelle", type: "number", unit: "€" }, { key: "years", label: "Durée", type: "number", unit: "ans" }]} />
            <div className="grid gap-5 md:grid-cols-2">
              <EditableTable caption="Charges de structure" rows={farm.fixedCosts} onChange={(fixedCosts) => update({ fixedCosts })}
                onAdd={() => update({ fixedCosts: [...farm.fixedCosts, { id: newId(), label: "", amount: 0 }] })}
                cols={[{ key: "label", label: "Poste", type: "text" }, { key: "amount", label: "Montant annuel", type: "number", unit: "€" }]} />
              <EditableTable caption="Autres produits" rows={farm.otherRevenue} onChange={(otherRevenue) => update({ otherRevenue })}
                onAdd={() => update({ otherRevenue: [...farm.otherRevenue, { id: newId(), label: "", amount: 0 }] })}
                cols={[{ key: "label", label: "Produit", type: "text" }, { key: "amount", label: "Montant annuel", type: "number", unit: "€" }]} />
            </div>
          </section>

          {missing.length > 0 && (
            <section className="rounded-2xl border border-terre/30 bg-white p-4 text-sm">
              <h2 className="font-semibold">Données manquantes ({missing.length})</h2>
              <ul className="mt-1 list-disc pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
              <p className="mt-1 text-xs text-ardoise/70">Pour des repères chiffrés, consultez vos propres comptes, votre centre de gestion ou les références publiques (Agreste RICA, instituts techniques) en vérifiant leur date.</p>
            </section>
          )}

          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-xl font-semibold">Tableau de bord simulé</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[["Produit brut", base.grossProduct], ["Charges opérationnelles", base.opCosts], ["Marge brute", base.grossMargin], ["Résultat simulé", base.result]].map(([l, v]) => (
                <div key={l as string} className="rounded-xl bg-vert-clair p-3"><dt className="text-xs">{l}</dt><dd className="text-xl font-semibold text-foret">{eur(v as number)}</dd></div>
              ))}
            </dl>
            <details className="mt-3 text-sm" open>
              <summary className="cursor-pointer font-semibold">Formules utilisées</summary>
              <ul className="mt-1 list-disc pl-5">
                <li>Produit brut = Σ (surface × rendement × prix) + Σ (surface × aides) + Σ (effectif × produit par tête) + autres produits = {eur(base.cropProduct)} + {eur(base.aids)} + {eur(base.herdProduct)} + {eur(base.otherRevenue)}</li>
                <li>Marge brute = produit brut − charges opérationnelles = {eur(base.grossProduct)} − {eur(base.opCosts)}</li>
                <li>Amortissement linéaire = (prix d&apos;achat − valeur résiduelle) ÷ durée : {eur(base.depreciation)} par an</li>
                <li>Résultat simulé = marge brute − charges de structure − amortissements = {eur(base.grossMargin)} − {eur(base.fixedCosts)} − {eur(base.depreciation)}</li>
                <li>Simplifications : pas de fiscalité, de frais financiers, de variation de stocks ni de rémunération de l&apos;exploitant.</li>
              </ul>
            </details>
            {base.perCrop.length > 0 && (
              <table className="mt-3 w-full text-sm"><caption className="text-left font-semibold">Marge par culture</caption>
                <thead><tr><th className="text-left">Culture</th><th className="text-right">Produit</th><th className="text-right">Marge</th><th className="text-right">Marge / ha</th></tr></thead>
                <tbody>{base.perCrop.map((c) => <tr key={c.id}><td>{c.label}</td><td className="text-right">{eur(c.product)}</td><td className="text-right">{eur(c.margin)}</td><td className="text-right">{c.marginPerHa === null ? "—" : eur(c.marginPerHa)}</td></tr>)}</tbody>
              </table>
            )}
          </section>

          <section className="rounded-2xl border border-beige bg-white p-4">
            <h2 className="text-xl font-semibold">Scénarios</h2>
            <form className="mt-2 flex flex-wrap items-end gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); update({ scenarios: [...farm.scenarios, { id: newId(), name: sc.name.trim().slice(0, 80) || `Scénario ${farm.scenarios.length + 1}`, priceVar: sc.priceVar, yieldVar: sc.yieldVar, costVar: sc.costVar }] }); setSc({ name: "", priceVar: 0, yieldVar: 0, costVar: 0 }); }}>
              <label>Nom<br /><input className="rounded-lg border border-ardoise/20 px-2 py-1.5" value={sc.name} onChange={(e) => setSc({ ...sc, name: e.target.value })} /></label>
              {([["priceVar", "Prix"], ["yieldVar", "Rendements"], ["costVar", "Charges op."]] as const).map(([k, l]) => (
                <label key={k}>{l} (%)<br /><input type="number" min={-100} max={500} className="w-24 rounded-lg border border-ardoise/20 px-2 py-1.5" value={sc[k]} onChange={(e) => setSc({ ...sc, [k]: Number(e.target.value) || 0 })} /></label>
              ))}
              <button className="rounded-full bg-agri px-4 py-2 font-semibold text-white">Ajouter le scénario</button>
            </form>
            <div className="mt-4 h-64">
              <ResponsiveContainer>
                <BarChart data={compared.map(({ s, r }) => ({ nom: s.name, resultat: Math.round(r.result) }))} margin={{ left: 16 }}>
                  <CartesianGrid stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)} k€`} />
                  <Tooltip formatter={(v) => eur(Number(v))} />
                  <Bar dataKey="resultat" name="Résultat simulé" fill="#257de0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="mt-3 w-full text-sm"><caption className="text-left font-semibold">Comparaison des scénarios</caption>
              <thead><tr><th className="text-left">Scénario</th><th>Prix</th><th>Rdt</th><th>Charges</th><th className="text-right">Produit brut</th><th className="text-right">Marge brute</th><th className="text-right">Résultat</th><th /></tr></thead>
              <tbody>{compared.map(({ s, r }) => (
                <tr key={s.id}><td>{s.name}</td><td className="text-center">{s.priceVar}%</td><td className="text-center">{s.yieldVar}%</td><td className="text-center">{s.costVar}%</td>
                  <td className="text-right">{eur(r.grossProduct)}</td><td className="text-right">{eur(r.grossMargin)}</td><td className="text-right font-semibold">{eur(r.result)}</td>
                  <td>{s.id !== "base" && <button type="button" aria-label={`Supprimer ${s.name}`} onClick={() => update({ scenarios: farm.scenarios.filter((x) => x.id !== s.id) })} className="p-1 text-ardoise/60 hover:text-red-700"><Trash2 size={14} /></button>}</td></tr>
              ))}</tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
