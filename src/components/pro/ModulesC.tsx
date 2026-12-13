"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Check, Download, Eye } from "lucide-react";
import { optionLabel, recordLabel, type BaseRecord } from "@/lib/pro/model";
import { createRecord, list } from "@/lib/pro/store";
import { updateWithLinks } from "@/lib/pro/links";
import { annuity, campaignTotals, cropEconomics, expensesByCategory, harvestYield, irrigationTotals, plotHistory, reviewRotation, round, stockLevels } from "@/lib/pro/calc";
import { addDays, overdueTasks } from "@/lib/pro/alerts";
import { toIcs } from "@/lib/calendar/calendar";
import { download, getFile } from "@/lib/pro/files";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { EntityManager } from "./EntityManager";
import { ModuleHeader } from "./ModuleHeader";
import { DocumentExtraction } from "./DocumentExtraction";

const eur = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;

function Economics() {
  const { ws } = useWorkspace();
  const camps = list(ws, "campaigns");
  const [camp, setCamp] = useState<string>("");
  const rows = cropEconomics(ws, camp || undefined).filter((r) => r.expenses.reel + r.expenses.estime + r.expenses.prevision + r.revenues.reel + r.revenues.estime + r.revenues.prevision > 0);
  const cats = expensesByCategory(ws, camp || undefined);
  const max = Math.max(1, ...cats.map((c) => c.amount));
  if (!list(ws, "expenses").length && !list(ws, "revenues").length) return null;
  return (
    <section className="space-y-4 rounded-2xl border border-beige bg-white p-4" aria-label="Analyses économiques">
      <div className="flex flex-wrap items-center gap-2"><h2 className="mr-auto text-xl font-semibold">Analyses</h2>
        <select aria-label="Campagne" value={camp} onChange={(e) => setCamp(e.target.value)} className="rounded-xl border border-beige px-3 py-2 text-sm"><option value="">Toutes les campagnes</option>{camps.map((c) => <option key={c.id} value={c.id}>{String(c.name)}</option>)}</select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="text-left text-sm font-semibold">Marge brute par culture</caption>
          <thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1">Culture</th><th className="p-1">Surface</th><th className="p-1">Charges réelles</th><th className="p-1">Produits réels</th><th className="p-1">Marge réelle</th><th className="p-1">Coût réel / ha</th><th className="p-1">Marge avec estimations et prévisions</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.crop.id} className="border-t border-beige"><td className="p-1">{recordLabel("crops", r.crop)} <span className="text-xs text-ardoise/60">({recordLabel("plots", ws.data.plots.find((p) => p.id === r.crop.plotId))})</span></td><td className="p-1">{r.areaHa ? `${r.areaHa} ha` : "?"}</td><td className="p-1">{eur(r.expenses.reel)}</td><td className="p-1">{eur(r.revenues.reel)}</td><td className="p-1 font-medium">{eur(r.marginReal)}</td><td className="p-1">{r.costPerHaReal !== undefined ? eur(r.costPerHaReal) : "surface ?"}</td><td className="p-1 text-ardoise/80">{eur(r.marginWithEstimates)} <span className="text-xs">(non réel)</span></td></tr>
          ))}{!rows.length && <tr><td colSpan={7} className="p-2 text-ardoise/60">Aucune dépense ou recette rattachée à une culture.</td></tr>}</tbody>
        </table>
      </div>
      {cats.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold">Charges réelles par catégorie</h3>
          <ul className="mt-1 space-y-1 text-sm">{cats.map((c) => (
            <li key={c.category} className="grid grid-cols-[10rem_1fr_6rem] items-center gap-2"><span>{optionLabel("expenses", "category", c.category)}</span><span className="h-3 rounded-r bg-[#257de0]" style={{ width: `${(c.amount / max) * 100}%` }} aria-hidden /><span className="text-right">{eur(c.amount)}</span></li>
          ))}</ul>
        </div>
      )}
      {camps.length > 1 && (
        <table className="text-sm"><caption className="text-left text-sm font-semibold">Comparaison des campagnes (montants réels)</caption>
          <thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1">Campagne</th><th className="p-1">Charges</th><th className="p-1">Produits</th><th className="p-1">Solde</th></tr></thead>
          <tbody>{camps.map((c) => { const t = campaignTotals(ws, c.id); return <tr key={c.id} className="border-t border-beige"><td className="p-1">{String(c.name)}</td><td className="p-1">{eur(t.expenses.reel)}</td><td className="p-1">{eur(t.revenues.reel)}</td><td className="p-1">{eur(t.balanceReal)}</td></tr>; })}</tbody></table>
      )}
      <p className="text-xs text-ardoise/60">Marge brute = produits − charges rattachés à la culture, montants HT saisis. Les montants réels, estimés et prévisionnels ne sont jamais additionnés dans la colonne « réelle ». Ce n’est ni une comptabilité ni un résultat certifié.</p>
    </section>
  );
}

export function EconomiePage() {
  return (
    <>
      <ModuleHeader title="Gestion économique" intro="Dépenses, recettes, coûts par culture et par hectare, marges brutes estimées, comparaison des campagnes."
        help={<><p>Rattachez une dépense à une campagne et, si possible, à une culture : c’est ce qui permet le calcul des coûts et marges. Joignez la facture depuis Documents.</p><p>AgriTerre n’est pas un logiciel comptable : exportez en CSV pour votre comptable.</p></>} />
      <div className="space-y-8">
        <Economics />
        <EntityManager collection="expenses" title="Dépenses" columns={["category", "amount", "nature", "campaignId", "cropId"]} filters={["category", "nature", "campaignId"]} defaults={{ nature: "reel" }} />
        <EntityManager collection="revenues" title="Recettes" columns={["category", "amount", "nature", "campaignId", "cropId"]} filters={["category", "nature", "campaignId"]} defaults={{ nature: "reel" }} />
      </div>
    </>
  );
}

function FileButtons({ ids }: { ids: string[] }) {
  const [err, setErr] = useState<string | null>(null);
  const open = async (id: string, dl: boolean) => {
    const f = await getFile(id);
    if (!f) { setErr("Fichier absent de cet appareil (importé depuis un autre appareil ?)."); return; }
    if (dl) download(f.name, f.blob, f.type);
    else window.open(URL.createObjectURL(f.blob), "_blank", "noopener");
  };
  return (
    <>
      {ids.map((id, i) => (
        <span key={id} className="inline-flex">
          <button onClick={() => open(id, false)} className="rounded-lg p-2 hover:bg-vert-clair" aria-label={`Prévisualiser le fichier ${i + 1}`}><Eye className="h-4 w-4" aria-hidden /></button>
          <button onClick={() => open(id, true)} className="rounded-lg p-2 hover:bg-vert-clair" aria-label={`Télécharger le fichier ${i + 1}`}><Download className="h-4 w-4" aria-hidden /></button>
        </span>
      ))}
      {err && <span className="text-xs text-terre">{err}</span>}
    </>
  );
}

export function DocumentsPage() {
  return (
    <>
      <ModuleHeader title="Documents et administration" intro="Bibliothèque privée : factures, analyses, contrats, certifications, documents d’élevage et de matériel, avec rappels d’échéance."
        help={<><p>Les fichiers restent sur cet appareil (stockage du navigateur). Pour une nouvelle version d’un document, dupliquez la fiche et joignez le nouveau fichier : l’ancienne reste consultable.</p><p>La lecture assistée d’une facture propose des valeurs à vérifier ; rien n’est enregistré sans votre validation et le document original est conservé.</p></>} />
      <div className="space-y-8">
        <EntityManager collection="documents" title="Documents" columns={["category", "date", "expiresOn", "tags"]} filters={["category", "plotId", "equipmentId"]}
          extraActions={(r) => <FileButtons ids={(r.files as string[] | undefined) ?? []} />} />
        <DocumentExtraction />
      </div>
    </>
  );
}

type View = "jour" | "semaine" | "mois" | "campagne" | "personne" | "parcelle";

function TaskBoard() {
  const { ws, apply } = useWorkspace();
  const [view, setView] = useState<View>("semaine");
  const t = today();
  const tasks = list(ws, "tasks").filter((x) => x.status !== "annulee");
  const late = overdueTasks(ws, t);
  const groups = (() => {
    const inRange = (end: string) => tasks.filter((x) => String(x.date) >= t && String(x.date) <= end);
    const by = (rs: BaseRecord[], key: (r: BaseRecord) => string) => { const m = new Map<string, BaseRecord[]>(); for (const r of rs) m.set(key(r), [...(m.get(key(r)) ?? []), r]); return [...m].sort(([a], [b]) => a.localeCompare(b)); };
    const date = (r: BaseRecord) => new Date(String(r.date)).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    switch (view) {
      case "jour": return by(inRange(t), date);
      case "semaine": return by(inRange(addDays(t, 6)), date);
      case "mois": return by(inRange(addDays(t, 30)), date);
      case "campagne": return by(tasks, (r) => String(r.date).slice(0, 7));
      case "personne": return by(tasks.filter((x) => x.status !== "faite"), (r) => recordLabel("members", ws.data.members.find((m) => m.id === r.assignee)) || "Non attribuée");
      case "parcelle": return by(tasks.filter((x) => x.status !== "faite"), (r) => recordLabel("plots", ws.data.plots.find((m) => m.id === r.plotId)) || "Sans parcelle");
    }
  })();
  const done = (r: BaseRecord) => apply((w, ctx) => updateWithLinks(w, "tasks", r.id, { status: "faite", doneDate: t }, ctx));
  const Item = ({ r }: { r: BaseRecord }) => (
    <li className="flex items-center gap-2 py-1">
      {r.status !== "faite" ? <button onClick={() => done(r)} className="rounded-lg border border-beige p-1.5 hover:bg-vert-clair" aria-label={`Marquer « ${r.title} » comme faite`}><Check className="h-4 w-4" aria-hidden /></button> : <Check className="h-4 w-4 text-agri" aria-label="faite" />}
      <span className={r.status === "faite" ? "line-through text-ardoise/60" : ""}>{String(r.title)}</span>
      <span className="text-xs text-ardoise/60">{String(r.date)}{r.priority === "haute" ? " · prioritaire" : ""}{r.recurrence && r.recurrence !== "aucune" ? " · récurrente" : ""}</span>
    </li>
  );
  return (
    <section className="rounded-2xl border border-beige bg-white p-4" aria-label="Planning">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-xl font-semibold">Planning</h2>
        <div role="group" aria-label="Vue" className="flex flex-wrap gap-1">
          {(["jour", "semaine", "mois", "campagne", "personne", "parcelle"] as View[]).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 text-sm ${view === v ? "bg-foret text-white" : "border border-beige"}`}>{v === "personne" ? "par salarié" : v === "parcelle" ? "par parcelle" : v}</button>)}
        </div>
        <button onClick={() => download("taches-agriterre.ics", toIcs(tasks.filter((x) => x.status !== "faite").map((x) => ({ id: x.id, date: String(x.date), title: String(x.title), note: String(x.notes ?? ""), reminderDays: 1 }))), "text/calendar")} className="inline-flex items-center gap-1 rounded-lg border border-beige px-3 py-1.5 text-sm"><Download className="h-4 w-4" aria-hidden /> Agenda (.ics)</button>
      </div>
      {late.length > 0 && <div className="mt-3 rounded-xl bg-red-50 p-3"><h3 className="text-sm font-semibold text-red-800">En retard ({late.length})</h3><ul>{late.map((r) => <Item key={r.id} r={r} />)}</ul></div>}
      {groups.length === 0 ? <p className="mt-3 text-sm text-ardoise/70">Aucune tâche sur cette période.</p> : groups.map(([k, rs]) => <div key={k} className="mt-3"><h3 className="text-sm font-semibold capitalize">{k}</h3><ul>{rs.map((r) => <Item key={r.id} r={r} />)}</ul></div>)}
      <p className="mt-2 text-xs text-ardoise/60">Une tâche planifiée n’est jamais considérée comme réalisée : cochez-la, ou enregistrez l’intervention correspondante.</p>
    </section>
  );
}

export function CalendrierPage() {
  return (
    <>
      <ModuleHeader title="Calendrier et tâches" intro="Tâches, rendez-vous, échéances, maintenances et suivi des animaux ; vues jour, semaine, mois, campagne, par salarié et par parcelle."
        help={<><p>Une tâche récurrente cochée crée automatiquement sa prochaine occurrence « à faire ». L’export .ics ajoute vos tâches dans votre agenda habituel.</p><p>Les échéances administratives sourcées sont dans le <Link href="/calendrier" className="underline">calendrier agricole</Link>.</p></>} />
      <div className="space-y-8">
        <TaskBoard />
        <EntityManager collection="tasks" title="Toutes les tâches" columns={["status", "priority", "assignee", "plotId"]} filters={["status", "priority", "assignee", "category"]} defaults={{ status: "a_faire", priority: "normale", date: today() }} sort={(a, b) => String(a.date).localeCompare(String(b.date))} />
      </div>
    </>
  );
}

interface Indicator { name: string; value: ReactNode; definition: string; formula: string; unit: string; period: string; data: string; limits: string; reliability: "élevée" | "moyenne" | "faible" | "non calculé" }

export function AnalysesPage() {
  const { ws } = useWorkspace();
  const plots = list(ws, "plots");
  const camps = list(ws, "campaigns");
  const [camp, setCamp] = useState("");
  const cId = camp || camps.at(-1)?.id || "";
  const campName = camps.find((c) => c.id === cId)?.name as string | undefined;
  const crops = list(ws, "crops").filter((c) => c.campaignId === cId);
  const area = round(plots.reduce((s, p) => s + (Number(p.areaHa) || 0), 0), 2);
  const covered = plots.filter((p) => crops.some((c) => c.plotId === p.id && c.status !== "abandonnee"));
  const div = plots.map((p) => reviewRotation(plotHistory(ws, p.id).map((h) => String(h.crop.species)))).filter((r) => r.years > 0);
  const meanDiv = div.length ? round(div.reduce((s, r) => s + r.distinctCrops / r.years, 0) / div.length, 2) : undefined;
  const measured = list(ws, "harvests").filter((h) => h.nature === "mesure").map((h) => harvestYield(ws, h)).filter((y) => y.yieldPerHa !== undefined);
  const t = campaignTotals(ws, cId || undefined);
  const water = irrigationTotals(ws);
  const acts = list(ws, "activities");
  const actTypes = new Map<string, number>();
  for (const a of acts) actTypes.set(optionLabel("activities", "type", a.type), (actTypes.get(optionLabel("activities", "type", a.type)) ?? 0) + 1);
  const ind: Indicator[] = [
    { name: "Surface renseignée", value: `${area.toLocaleString("fr-FR")} ha`, definition: "Somme des surfaces des parcelles enregistrées.", formula: "Σ surface des parcelles", unit: "ha", period: "état actuel", data: `${plots.length} parcelle(s), ${plots.filter((p) => p.areaHa === undefined).length} sans surface`, limits: "Surfaces saisies ou calculées depuis un contour dessiné ; pas une surface déclarée.", reliability: plots.some((p) => p.areaHa === undefined) ? "moyenne" : "élevée" },
    { name: "Couverture des parcelles par une culture", value: plots.length ? `${covered.length} / ${plots.length}` : "—", definition: "Parcelles portant une culture (non abandonnée) sur la campagne.", formula: "parcelles avec culture ÷ parcelles", unit: "parcelles", period: campName ?? "—", data: `${crops.length} culture(s)`, limits: "Ne mesure pas la couverture du sol en interculture si les couverts ne sont pas saisis.", reliability: crops.length ? "moyenne" : "non calculé" },
    { name: "Diversité des successions", value: meanDiv ?? "—", definition: "Moyenne, par parcelle, du nombre de cultures différentes rapporté au nombre de campagnes enregistrées.", formula: "moyenne(cultures distinctes ÷ années)", unit: "sans unité (0 à 1)", period: "toutes campagnes", data: `${div.length} parcelle(s) avec historique`, limits: "Dépend de l’ancienneté de l’historique saisi ; 1 = jamais la même culture.", reliability: div.length ? "moyenne" : "non calculé" },
    { name: "Rendements mesurés", value: measured.length ? `${measured.length} récolte(s)` : "—", definition: "Rendements calculés sur les seules quantités mesurées (pesées).", formula: "quantité ÷ surface récoltée", unit: "selon l’unité saisie /ha", period: "toutes campagnes", data: measured.map((y) => `${y.yieldPerHa} ${y.unit}`).join(", ") || "aucune", limits: "Les quantités estimées ou déclarées sont exclues de cet indicateur.", reliability: measured.length ? "élevée" : "non calculé" },
    { name: "Solde économique réel", value: eur(t.balanceReal), definition: "Recettes réelles − dépenses réelles enregistrées.", formula: "Σ recettes (réel) − Σ dépenses (réel)", unit: "€ HT", period: campName ?? "toutes", data: `${list(ws, "expenses").length} dépense(s), ${list(ws, "revenues").length} recette(s)`, limits: "Seulement ce qui est saisi ; hors amortissements et stocks.", reliability: list(ws, "expenses").length ? "moyenne" : "non calculé" },
    { name: "Eau d’irrigation", value: `${water.volumeM3.toLocaleString("fr-FR")} m³`, definition: "Volumes d’irrigation enregistrés.", formula: "Σ volumes (ou index, ou lame × surface)", unit: "m³", period: "toutes campagnes", data: `${water.records} irrigation(s), ${water.estimatedFromDepth} m³ calculés`, limits: "Volumes calculés depuis une lame : dépendent de la surface saisie.", reliability: water.records ? (water.estimatedFromDepth ? "moyenne" : "élevée") : "non calculé" },
    { name: "Interventions par type", value: acts.length ? [...actTypes].map(([k, v]) => `${k} : ${v}`).join(" · ") : "—", definition: "Nombre d’interventions enregistrées par type.", formula: "comptage", unit: "interventions", period: "toutes", data: `${acts.length} intervention(s)`, limits: "Reflète la saisie, pas forcément toute l’activité.", reliability: acts.length ? "moyenne" : "non calculé" },
    { name: "Articles en stock faible", value: String(stockLevels(ws).filter((s) => s.low).length), definition: "Articles dont le stock théorique est sous le seuil fixé.", formula: "stock théorique ≤ seuil", unit: "articles", period: "état actuel", data: `${list(ws, "inventory").length} article(s)`, limits: "Stock théorique : vérifier par inventaire.", reliability: list(ws, "inventory").length ? "moyenne" : "non calculé" },
    { name: "Émissions de gaz à effet de serre, carbone stocké, biodiversité", value: "non calculés", definition: "Indicateurs environnementaux nécessitant une méthode reconnue et des données dédiées.", formula: "—", unit: "—", period: "—", data: "Données d’entrée non collectées (fertilisation détaillée, énergie, infrastructures agroécologiques…)", limits: "AgriTerre ne produit pas de score opaque : ces indicateurs restent non calculés tant qu’une méthode documentée n’est pas intégrée.", reliability: "non calculé" },
  ];
  return (
    <>
      <ModuleHeader title="Analyses et indicateurs" intro="Indicateurs agronomiques, économiques et environnementaux, chacun avec sa définition, sa formule, son unité, sa période, ses données, ses limites et sa fiabilité." />
      {camps.length > 0 && <label className="mb-4 block text-sm">Campagne <select className="ml-2 rounded-xl border border-beige px-3 py-2" value={cId} onChange={(e) => setCamp(e.target.value)}>{camps.map((c) => <option key={c.id} value={c.id}>{String(c.name)}</option>)}</select></label>}
      <div className="grid gap-4 md:grid-cols-2">
        {ind.map((i) => (
          <article key={i.name} className="rounded-2xl border border-beige bg-white p-4 text-sm">
            <h2 className="font-semibold">{i.name}</h2>
            <p className="mt-1 text-2xl font-semibold text-foret">{i.value}</p>
            <dl className="mt-2 space-y-0.5 text-xs text-ardoise/80">
              <div><dt className="inline font-medium">Définition : </dt><dd className="inline">{i.definition}</dd></div>
              <div><dt className="inline font-medium">Formule : </dt><dd className="inline">{i.formula}</dd></div>
              <div><dt className="inline font-medium">Unité : </dt><dd className="inline">{i.unit}</dd> · <dt className="inline font-medium">Période : </dt><dd className="inline">{i.period}</dd></div>
              <div><dt className="inline font-medium">Données utilisées : </dt><dd className="inline">{i.data}</dd></div>
              <div><dt className="inline font-medium">Source : </dt><dd className="inline">vos saisies dans AgriTerre Exploitation</dd></div>
              <div><dt className="inline font-medium">Limites : </dt><dd className="inline">{i.limits}</dd></div>
              <div><dt className="inline font-medium">Fiabilité : </dt><dd className="inline">{i.reliability}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}

function Sim({ title, kind, children, summary }: { title: string; kind: string; children: ReactNode; summary: string }) {
  const { apply } = useWorkspace();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border border-beige bg-white p-4 text-sm" aria-label={title}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 space-y-1">{children}</div>
      <p className="mt-2 rounded-lg bg-vert-clair p-2">{summary}</p>
      <button onClick={() => setMsg(apply((w, ctx) => createRecord(w, "simulations", { name: title, kind, date: today(), summary }, ctx)[0]) ?? "Simulation enregistrée.")} className="mt-2 rounded-lg border border-beige px-3 py-1.5">Enregistrer le résultat</button>
      {msg && <span className="ml-2 text-xs" role="status">{msg}</span>}
    </section>
  );
}

const Num = ({ label, v, set, unit }: { label: string; v: string; set: (s: string) => void; unit: string }) => (
  <label className="block">{label} <input inputMode="decimal" className="w-24 rounded-lg border border-beige px-2 py-1.5" value={v} onChange={(e) => set(e.target.value)} /> {unit}</label>
);

export function SimulationsPage() {
  const [inv, setInv] = useState({ c: "", r: "", n: "", h: "" });
  const [irr, setIrr] = useState({ ha: "", mm: "", k: "", p: "" });
  const [fod, setFod] = useState({ ha: "", y: "", head: "", need: "", days: "" });
  const [sto, setSto] = useState({ t: "", d: "" });
  const n = (s: string) => Number(s.replace(",", "."));
  const ok = (...xs: string[]) => xs.every((x) => x.trim() !== "" && Number.isFinite(n(x)));
  let invS = "Renseignez le capital, le taux et la durée.";
  if (ok(inv.c, inv.r, inv.n) && n(inv.n) > 0) { const a = annuity(n(inv.c), n(inv.r), n(inv.n)); invS = `Annuité : ${eur(round(a))}/an pendant ${n(inv.n)} ans (coût total ${eur(round(a * n(inv.n)))}).${ok(inv.h) && n(inv.h) > 0 ? ` Soit ${eur(round(a / n(inv.h)))} par heure pour ${n(inv.h)} h/an (hors carburant, entretien, assurance).` : ""}`; }
  let irrS = "Renseignez surface, lame, nombre de tours et prix de l’eau.";
  if (ok(irr.ha, irr.mm, irr.k)) { const v = n(irr.ha) * n(irr.mm) * 10 * n(irr.k); irrS = `Volume : ${round(v).toLocaleString("fr-FR")} m³${ok(irr.p) ? `, coût de l’eau ${eur(round(v * n(irr.p)))}` : ""}. N’est pas une autorisation de prélèvement.`; }
  let fodS = "Renseignez surfaces, rendement attendu et besoins du troupeau.";
  if (ok(fod.ha, fod.y, fod.head, fod.need, fod.days)) { const prod = n(fod.ha) * n(fod.y); const need = (n(fod.head) * n(fod.need) * n(fod.days)) / 1000; fodS = `Production : ${round(prod, 1)} t MS ; besoins : ${round(need, 1)} t MS ; ${prod >= need ? `excédent ${round(prod - need, 1)}` : `déficit ${round(need - prod, 1)}`} t MS (avant pertes de conservation).`; }
  let stoS = "Renseignez le tonnage et la masse volumique.";
  if (ok(sto.t, sto.d) && n(sto.d) > 0) stoS = `Volume nécessaire : ${round((n(sto.t) * 1000) / n(sto.d), 1)} m³ (hors marge de sécurité).`;
  return (
    <>
      <ModuleHeader title="Simulateurs" intro="Comparez des scénarios avec vos propres hypothèses : chaque calcul affiche ses paramètres et sa formule. Une simulation n’est jamais une garantie de résultat."
        help={<><p>Aucune valeur n’est préremplie : ce sont vos hypothèses. Pour un simulateur complet d’exploitation (cultures, troupeaux, charges, scénarios), utilisez le <Link href="/simulateur" className="underline">simulateur AgriTerre</Link> ; pour comparer des rotations, la page <Link href="/pro/cultures" className="underline">Cultures</Link>.</p></>} />
      <div className="grid gap-4 md:grid-cols-2">
        <Sim title="Investissement matériel" kind="investissement" summary={invS}>
          <Num label="Capital emprunté" v={inv.c} set={(c) => setInv({ ...inv, c })} unit="€" /><Num label="Taux annuel" v={inv.r} set={(r) => setInv({ ...inv, r })} unit="%" /><Num label="Durée" v={inv.n} set={(x) => setInv({ ...inv, n: x })} unit="ans" /><Num label="Utilisation" v={inv.h} set={(h) => setInv({ ...inv, h })} unit="h/an" />
          <p className="text-xs text-ardoise/60">Annuité constante : C·r ÷ (1 − (1+r)^−n).</p>
        </Sim>
        <Sim title="Scénario d’irrigation" kind="irrigation" summary={irrS}>
          <Num label="Surface" v={irr.ha} set={(ha) => setIrr({ ...irr, ha })} unit="ha" /><Num label="Lame par tour" v={irr.mm} set={(mm) => setIrr({ ...irr, mm })} unit="mm" /><Num label="Nombre de tours" v={irr.k} set={(k) => setIrr({ ...irr, k })} unit="" /><Num label="Prix de l’eau" v={irr.p} set={(p) => setIrr({ ...irr, p })} unit="€/m³" />
          <p className="text-xs text-ardoise/60">Volume = surface × lame × 10 × tours.</p>
        </Sim>
        <Sim title="Production fourragère" kind="fourrage" summary={fodS}>
          <Num label="Surface fourragère" v={fod.ha} set={(ha) => setFod({ ...fod, ha })} unit="ha" /><Num label="Rendement attendu" v={fod.y} set={(y) => setFod({ ...fod, y })} unit="t MS/ha" /><Num label="Animaux" v={fod.head} set={(head) => setFod({ ...fod, head })} unit="têtes" /><Num label="Besoin" v={fod.need} set={(need) => setFod({ ...fod, need })} unit="kg MS/tête/j" /><Num label="Durée" v={fod.days} set={(days) => setFod({ ...fod, days })} unit="jours" />
          <p className="text-xs text-ardoise/60">Production = surface × rendement ; besoins = têtes × besoin × jours ÷ 1 000.</p>
        </Sim>
        <Sim title="Besoin de stockage" kind="stockage" summary={stoS}>
          <Num label="Quantité à stocker" v={sto.t} set={(t) => setSto({ ...sto, t })} unit="t" /><Num label="Masse volumique" v={sto.d} set={(d) => setSto({ ...sto, d })} unit="kg/m³" />
          <p className="text-xs text-ardoise/60">Volume = masse ÷ masse volumique (à relever pour votre produit).</p>
        </Sim>
      </div>
      <div className="mt-8"><EntityManager collection="simulations" title="Simulations enregistrées" columns={["kind", "date"]} filters={["kind"]} /></div>
    </>
  );
}
