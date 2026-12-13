"use client";

import Link from "next/link";
import { useState } from "react";
import { recordLabel } from "@/lib/pro/model";
import { createRecord, list } from "@/lib/pro/store";
import { farmLocation, harvestYield, headCount, inventoryGap, irrigationTotals, m3ToMm, mmToM3, productionBy, round, stockLevels } from "@/lib/pro/calc";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { EntityManager, NatureBadge } from "./EntityManager";
import { ModuleHeader } from "./ModuleHeader";
import { FarmWeather } from "./FarmWeather";

export function ElevagePage() {
  const { ws } = useWorkspace();
  const [group, setGroup] = useState("");
  const groups = list(ws, "groups");
  return (
    <>
      <ModuleHeader title="Élevage" intro="Lots et troupeaux, animaux, mouvements, reproduction, alimentation, suivi sanitaire et productions."
        help={<><p>Suivez vos animaux par lot (effectif déclaré) ou un par un (effectif calculé). Les documents vétérinaires se rangent dans Documents et se relient à un événement.</p><p>Le suivi ne remplace jamais le diagnostic d’un vétérinaire ; AgriTerre ne propose pas de diagnostic à partir d’observations ou de photos. L’identification officielle et la notification des mouvements se font auprès des organismes compétents (base nationale d’identification) : AgriTerre n’y est pas connecté.</p></>} />
      <div className="space-y-8">
        <EntityManager collection="groups" title="Lots et troupeaux" columns={["species", "headCount", "production", "siteId"]} filters={["species"]}
          extraActions={(g) => { const h = headCount(ws, g.id); return <span className="self-center rounded-lg bg-vert-clair px-2 py-1 text-xs">{h.source === "inconnu" ? "effectif ?" : `${h.count} (${h.source === "animaux" ? "calculé" : "déclaré"})`}</span>; }} />
        {groups.length > 0 && (
          <label className="block text-sm">Afficher le lot
            <select className="ml-2 rounded-xl border border-beige px-3 py-2" value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="">tous les lots</option>{groups.map((g) => <option key={g.id} value={g.id}>{String(g.name)}</option>)}
            </select>
          </label>
        )}
        <EntityManager collection="livestockEvents" title="Événements (mouvements, reproduction, santé, alimentation, production)" columns={["type", "groupId", "count", "value", "unit"]} filters={["type", "groupId"]} where={group ? (r) => r.groupId === group : undefined} defaults={group ? { groupId: group } : {}} />
        <EntityManager collection="animals" title="Animaux enregistrés individuellement" columns={["groupId", "breed", "sex", "status"]} filters={["groupId", "status"]} where={group ? (r) => r.groupId === group : undefined} defaults={{ status: "present", ...(group ? { groupId: group } : {}) }} sort={(a, b) => String(a.identifier).localeCompare(String(b.identifier))} />
        <p className="text-sm">Bâtiments d’élevage : enregistrez-les comme sites dans <Link className="underline" href="/pro/exploitation">Mon exploitation</Link> ; leur entretien dans <Link className="underline" href="/pro/materiel">Matériel</Link>.</p>
      </div>
    </>
  );
}

export function MaterielPage() {
  return (
    <>
      <ModuleHeader title="Matériel et machines" intro="Inventaire du matériel, entretiens, pannes, réparations, contrôles et rappels."
        help={<p>Indiquez une « prochaine échéance » lors d’un entretien : un rappel apparaît sur le tableau de bord quelques jours avant (délai réglable dans Données).</p>} />
      <div className="space-y-8">
        <EntityManager collection="equipment" title="Matériel" columns={["category", "brand", "model", "state", "hours"]} filters={["category", "state"]} sort={(a, b) => String(a.name).localeCompare(String(b.name))} />
        <EntityManager collection="maintenance" title="Entretiens, pannes et réparations" columns={["equipmentId", "kind", "cost", "nextDue"]} filters={["equipmentId", "kind"]} />
      </div>
    </>
  );
}

function StockTable() {
  const { ws, apply } = useWorkspace();
  const [count, setCount] = useState<{ id: string; q: string } | null>(null);
  const levels = stockLevels(ws);
  if (!levels.length) return null;
  return (
    <section className="rounded-2xl border border-beige bg-white p-4" aria-label="Quantités disponibles">
      <h2 className="text-xl font-semibold">Quantités disponibles</h2>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1">Article</th><th className="p-1">Stock théorique</th><th className="p-1">Seuil</th><th className="p-1">Dernier inventaire</th><th className="p-1">Dernier mouvement</th><th className="p-1"></th></tr></thead>
          <tbody>{levels.map((s) => (
            <tr key={s.item.id} className={`border-t border-beige ${s.low || s.quantity < 0 ? "bg-terre/5" : ""}`}>
              <td className="p-1">{String(s.item.name)}{s.item.category === "phyto" && <span className="ml-1 text-xs text-terre">(réglementé)</span>}</td>
              <td className="p-1 font-medium">{s.quantity.toLocaleString("fr-FR")} {String(s.item.unit)}{s.low && " · faible"}{s.quantity < 0 && " · incohérent"}</td>
              <td className="p-1">{s.item.minQty === undefined ? "—" : String(s.item.minQty)}</td>
              <td className="p-1">{s.countedAt ?? "jamais"}</td>
              <td className="p-1">{s.lastMove ?? "—"}</td>
              <td className="p-1">
                {count?.id === s.item.id ? (
                  <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); const q = Number(count.q.replace(",", ".")); if (!Number.isFinite(q) || q < 0) return; const gap = inventoryGap(ws, s.item.id, q); const err = apply((w, ctx) => createRecord(w, "movements", { itemId: s.item.id, date: today(), kind: "inventaire", quantity: q, notes: `Inventaire : écart de ${gap} ${s.item.unit} avec le stock théorique` }, ctx)[0]); if (!err) setCount(null); }}>
                    <label className="sr-only" htmlFor={`cnt-${s.item.id}`}>Quantité comptée</label>
                    <input id={`cnt-${s.item.id}`} inputMode="decimal" autoFocus className="w-20 rounded-lg border border-beige px-2 py-1" value={count.q} onChange={(e) => setCount({ ...count, q: e.target.value })} />
                    <button className="rounded-lg bg-foret px-2 text-white">OK</button>
                  </form>
                ) : <button onClick={() => setCount({ id: s.item.id, q: "" })} className="text-agri underline">Inventaire</button>}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-ardoise/60">Stock théorique = dernier inventaire compté, puis entrées − sorties enregistrées. L’écart constaté lors d’un inventaire est noté dans le mouvement. AgriTerre ne vérifie pas qu’un produit est autorisé : seul son numéro d’AMM, saisi par vous, l’identifie.</p>
    </section>
  );
}

export function StocksPage() {
  return (
    <>
      <ModuleHeader title="Stocks et approvisionnements" intro="Articles, entrées, sorties, inventaires, alertes de stock faible et de date limite."
        help={<><p>Les sorties liées à une intervention et les entrées liées à une récolte sont créées quand vous choisissez l’article dans le formulaire correspondant.</p><p>Produits phytopharmaceutiques et vétérinaires : leur détention et leur utilisation sont réglementées ; ce suivi ne remplace pas les registres obligatoires.</p></>} />
      <div className="space-y-8">
        <StockTable />
        <EntityManager collection="inventory" title="Articles" columns={["category", "unit", "minQty", "location", "expiry"]} filters={["category"]} sort={(a, b) => String(a.name).localeCompare(String(b.name))} />
        <EntityManager collection="movements" title="Mouvements" columns={["itemId", "kind", "quantity"]} filters={["itemId", "kind"]} />
      </div>
    </>
  );
}

const Prod = ({ data, title }: { data: Record<string, Record<string, number>>; title: string }) => (
  <div><h3 className="font-semibold">{title}</h3>
    <table className="mt-1 w-full text-sm"><thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1"></th><th className="p-1">Mesuré</th><th className="p-1">Déclaré</th><th className="p-1">Estimé</th><th className="p-1">Prévu</th></tr></thead>
      <tbody>{Object.entries(data).map(([k, v]) => <tr key={k} className="border-t border-beige"><td className="p-1">{k}</td>{["mesure", "declare", "estime", "prevision"].map((n) => <td key={n} className="p-1">{v[n] !== undefined ? `${v[n].toLocaleString("fr-FR")} t` : "—"}</td>)}</tr>)}</tbody></table>
  </div>
);

function YieldTable() {
  const { ws } = useWorkspace();
  const hs = list(ws, "harvests");
  if (!hs.length) return null;
  const crops = new Map(ws.data.crops.map((c) => [c.id, c]));
  const camps = new Map(ws.data.campaigns.map((c) => [c.id, c]));
  const byCrop = productionBy(ws, (h) => String(crops.get(String(h.cropId))?.species ?? "culture non précisée"));
  const byCamp = productionBy(ws, (h) => String(camps.get(String(crops.get(String(h.cropId))?.campaignId))?.name ?? "campagne non précisée"));
  return (
    <section className="space-y-4 rounded-2xl border border-beige bg-white p-4" aria-label="Rendements et production">
      <h2 className="text-xl font-semibold">Rendements calculés</h2>
      <ul className="space-y-1 text-sm">{hs.sort((a, b) => String(b.date).localeCompare(String(a.date))).map((h) => { const y = harvestYield(ws, h); return <li key={h.id}>{recordLabel("harvests", h)} · {recordLabel("plots", ws.data.plots.find((p) => p.id === h.plotId))} → {y.yieldPerHa !== undefined ? <strong>{y.yieldPerHa.toLocaleString("fr-FR")} {y.unit}</strong> : <span className="text-terre">{y.missing}</span>} <NatureBadge value={h.nature} /></li>; })}</ul>
      <div className="grid gap-4 md:grid-cols-2"><Prod data={byCrop} title="Production par culture" /><Prod data={byCamp} title="Production par campagne" /></div>
      <p className="text-xs text-ardoise/60">Rendement = quantité ÷ surface récoltée (à défaut surface de la culture, puis de la parcelle). Les totaux ne sont calculés que pour les unités de masse (t, q, kg) ; mesuré, déclaré, estimé et prévisionnel restent séparés.</p>
    </section>
  );
}

export function RecoltesPage() {
  return (
    <>
      <ModuleHeader title="Récoltes et productions" intro="Quantités récoltées, qualité, destination, stockage, rendements calculés et historique pluriannuel."
        help={<p>Précisez toujours la nature de la quantité (pesée = mesurée, bon de livraison = déclarée, estimation…) : elle accompagne chaque rendement affiché. Choisir un article du stock crée l’entrée correspondante.</p>} />
      <div className="space-y-8">
        <EntityManager collection="harvests" title="Récoltes" columns={["plotId", "cropId", "nature", "areaHa", "destination"]} filters={["plotId", "nature"]} defaults={{ nature: "mesure" }} />
        <YieldTable />
      </div>
    </>
  );
}

export function MeteoPage() {
  const { ws } = useWorkspace();
  const sites = list(ws, "sites").filter((s) => typeof s.lat === "number" && typeof s.lon === "number");
  const base = farmLocation(ws);
  const [sel, setSel] = useState("");
  const site = sites.find((s) => s.id === sel);
  const loc = site ? { lat: round(Number(site.lat), 2), lon: round(Number(site.lon), 2), from: `site « ${site.name} »` } : base;
  return (
    <>
      <ModuleHeader title="Météo agricole" intro="Prévisions et 7 derniers jours au point de l’exploitation ou d’un site : températures, pluie, vent, humidité, rayonnement, ETP."
        help={<><p>Les données viennent d’Open-Meteo (modèles météorologiques). Elles ne sont pas mesurées sur vos parcelles. Les seuils d’alerte se règlent dans <Link href="/en-direct" className="underline">En direct</Link>.</p><p>Pour la météo par parcelle, dessinez la parcelle : son centre peut servir de point.</p></>} />
      {sites.length > 0 && (
        <label className="mb-4 block text-sm">Point
          <select className="ml-2 rounded-xl border border-beige px-3 py-2" value={sel} onChange={(e) => setSel(e.target.value)}>
            <option value="">{base ? `Exploitation (${base.from})` : "Exploitation"}</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{String(s.name)}</option>)}
          </select>
        </label>
      )}
      <div className="rounded-2xl border border-beige bg-white p-4">
        {loc ? <FarmWeather {...loc} /> : <p>Position inconnue : indiquez les coordonnées dans <Link href="/pro/exploitation" className="underline">Mon exploitation</Link>, d’un site, ou dessinez une parcelle. Aucune météo n’est inventée en attendant.</p>}
      </div>
    </>
  );
}

export function EauPage() {
  const { ws } = useWorkspace();
  const [c, setC] = useState({ m3: "100", ha: "1" });
  const tot = irrigationTotals(ws);
  const n = (s: string) => Number(s.replace(",", "."));
  const camps = list(ws, "campaigns");
  return (
    <>
      <ModuleHeader title="Irrigation et gestion de l’eau" intro="Installations, irrigations, volumes, compteurs, consommation par culture et par campagne."
        help={<><p>Saisissez un volume, des index de compteur ou une lame d’eau : le volume est calculé avec la surface de la parcelle et signalé comme calculé.</p><p>Ces relevés ne valent ni autorisation de prélèvement ni déclaration : les volumes autorisés et restrictions sont fixés localement (arrêtés préfectoraux, organisme unique de gestion collective).</p></>} />
      <div className="space-y-8">
        {tot.records > 0 && (
          <section className="rounded-2xl border border-beige bg-white p-4 text-sm" aria-label="Consommation">
            <h2 className="text-xl font-semibold">Consommation enregistrée</h2>
            <p className="mt-1">Total : <strong>{tot.volumeM3.toLocaleString("fr-FR")} m³</strong> sur {tot.records} irrigation(s){tot.estimatedFromDepth ? `, dont ${tot.estimatedFromDepth} m³ calculés depuis la lame d’eau` : ""}{tot.missingArea ? ` ; ${tot.missingArea} irrigation(s) sans volume calculable (surface de parcelle manquante)` : ""}.</p>
            {camps.length > 0 && <table className="mt-2 text-sm"><thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1">Campagne</th><th className="p-1">Volume</th></tr></thead><tbody>{camps.map((cp) => <tr key={cp.id} className="border-t border-beige"><td className="p-1">{String(cp.name)}</td><td className="p-1">{irrigationTotals(ws, (r) => String(r.date) >= String(cp.start) && String(r.date) <= String(cp.end)).volumeM3.toLocaleString("fr-FR")} m³</td></tr>)}</tbody></table>}
          </section>
        )}
        <EntityManager collection="irrigation" title="Irrigations" columns={["plotId", "installationId", "volumeM3", "depthMm"]} filters={["plotId", "installationId"]} />
        <EntityManager collection="installations" title="Installations" columns={["kind", "meter"]} filters={["kind"]} />
        <section className="rounded-2xl border border-beige bg-white p-4 text-sm" aria-label="Conversion">
          <h2 className="text-lg font-semibold">Conversion volume ↔ lame d’eau</h2>
          <label className="mr-3">Volume <input className="w-24 rounded-lg border border-beige px-2 py-2" value={c.m3} onChange={(e) => setC({ ...c, m3: e.target.value })} /> m³</label>
          <label>Surface <input className="w-24 rounded-lg border border-beige px-2 py-2" value={c.ha} onChange={(e) => setC({ ...c, ha: e.target.value })} /> ha</label>
          <p className="mt-2 font-semibold">= {round(m3ToMm(n(c.m3), n(c.ha)), 2)} mm (et {round(mmToM3(1, n(c.ha)), 1)} m³ par mm)</p>
          <p className="text-xs text-ardoise/60">Conversion exacte : 1 mm sur 1 ha = 10 m³. Pour une estimation des besoins hydriques, voir le <Link className="underline" href="/lab/bilan-hydrique">bilan hydrique du Lab</Link> (hypothèses et incertitudes affichées).</p>
        </section>
      </div>
    </>
  );
}
