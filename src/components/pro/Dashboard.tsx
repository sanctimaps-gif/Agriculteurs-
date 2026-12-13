"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Settings2 } from "lucide-react";
import { recordLabel, type CollectionId } from "@/lib/pro/model";
import { list, uid, type Dashboard as Dash, type WidgetId, type Workspace } from "@/lib/pro/store";
import { WIDGET_LABELS } from "@/lib/pro/profiles";
import { computeProAlerts, overdueTasks, upcomingTasks } from "@/lib/pro/alerts";
import { campaignTotals, currentCampaign, farmLocation, headCount, irrigationTotals, round, stockLevels } from "@/lib/pro/calc";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { FarmWeather } from "./FarmWeather";
import { NatureBadge } from "./EntityManager";

function Block({ title, href, children, updated }: { title: string; href: string; children: ReactNode; updated?: string }) {
  return (
    <section className="rounded-2xl border border-beige bg-white p-4" aria-label={title}>
      <div className="mb-2 flex items-baseline gap-2">
        <h2 className="mr-auto text-lg font-semibold">{title}</h2>
        <Link href={href} className="text-sm text-agri underline">Ouvrir</Link>
      </div>
      {children}
      {updated && <p className="mt-2 text-xs text-ardoise/60">Dernière donnée : {updated}</p>}
    </section>
  );
}

const Missing = ({ children, href, cta }: { children: ReactNode; href: string; cta: string }) => (
  <p className="text-sm text-ardoise/80">{children} <Link href={href} className="text-agri underline">{cta}</Link></p>
);

const lastUpdate = (ws: Workspace, ...cs: CollectionId[]) => {
  const d = cs.flatMap((c) => list(ws, c).map((r) => r.updatedAt)).sort().at(-1);
  return d ? new Date(d).toLocaleString("fr-FR") : undefined;
};

function W({ id, ws }: { id: WidgetId; ws: Workspace }) {
  const t = today();
  const camp = currentCampaign(ws, t);
  switch (id) {
    case "alertes": {
      const disabled = Object.entries(ws.settings.alerts).filter(([, v]) => !v.enabled).map(([k]) => k) as never[];
      const a = computeProAlerts(ws, t, { reminderDays: ws.settings.reminderDays, disabled });
      return (
        <Block title={WIDGET_LABELS.alertes} href="/pro/calendrier">
          {a.length === 0 ? <p className="text-sm">Aucune alerte d’après vos données.</p> : (
            <ul className="space-y-1 text-sm">{a.slice(0, 6).map((x, i) => <li key={i}><span className={`mr-1 inline-block rounded px-1.5 text-xs ${x.priority === "haute" ? "bg-red-50 text-red-800" : "bg-beige"}`}>{x.priority}</span><Link href={x.href} className="hover:underline"><strong>{x.title}</strong>{x.detail ? ` — ${x.detail}` : ""}</Link></li>)}{a.length > 6 && <li className="text-ardoise/60">+ {a.length - 6} autre(s)</li>}</ul>
          )}
          <p className="mt-2 text-xs text-ardoise/60">Calculées à partir de vos données ; alertes météo dans le bloc Météo.</p>
        </Block>
      );
    }
    case "travaux": {
      const late = overdueTasks(ws, t), soon = upcomingTasks(ws, t, 7);
      const done = list(ws, "activities").filter((a) => String(a.date) >= t.slice(0, 8) + "01").length;
      return (
        <Block title={WIDGET_LABELS.travaux} href="/pro/calendrier" updated={lastUpdate(ws, "tasks", "activities")}>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-red-50 p-2"><p className="text-2xl font-semibold">{late.length}</p><p className="text-xs">en retard</p></div>
            <div className="rounded-xl bg-beige p-2"><p className="text-2xl font-semibold">{soon.length}</p><p className="text-xs">prévus sous 7 j</p></div>
            <div className="rounded-xl bg-vert-clair p-2"><p className="text-2xl font-semibold">{done}</p><p className="text-xs">interventions ce mois</p></div>
          </div>
          <ul className="mt-2 space-y-1 text-sm">{[...late, ...soon].slice(0, 5).map((x) => <li key={x.id}>{String(x.date)} · {String(x.title)}{x.priority === "haute" ? " (prioritaire)" : ""}</li>)}</ul>
        </Block>
      );
    }
    case "carte": {
      const plots = list(ws, "plots");
      const drawn = plots.filter((p) => p.geometry).length;
      const area = round(plots.reduce((s, p) => s + (Number(p.areaHa) || 0), 0), 2);
      return (
        <Block title={WIDGET_LABELS.carte} href="/pro/parcelles" updated={lastUpdate(ws, "plots", "sites")}>
          {plots.length ? <p className="text-sm"><strong>{plots.length}</strong> parcelle(s), <strong>{area.toLocaleString("fr-FR")} ha</strong> renseignés, {drawn} contour(s) dessiné(s), {list(ws, "sites").length} site(s).</p>
            : <Missing href="/pro/parcelles" cta="Ajouter ou dessiner une parcelle">Aucune parcelle.</Missing>}
          {plots.some((p) => p.areaHa === undefined) && <p className="mt-1 text-xs text-terre">Surface manquante pour {plots.filter((p) => p.areaHa === undefined).length} parcelle(s).</p>}
        </Block>
      );
    }
    case "cultures": {
      const crops = list(ws, "crops").filter((c) => c.campaignId === camp?.id);
      const by = new Map<string, number>();
      for (const c of crops) {
        const a = Number(c.areaHa ?? ws.data.plots.find((p) => p.id === c.plotId)?.areaHa) || 0;
        by.set(String(c.species), round((by.get(String(c.species)) ?? 0) + a, 2));
      }
      const next = crops.filter((c) => c.harvestPlanned && String(c.harvestPlanned) >= t).sort((a, b) => String(a.harvestPlanned).localeCompare(String(b.harvestPlanned)))[0];
      return (
        <Block title={WIDGET_LABELS.cultures} href="/pro/cultures" updated={lastUpdate(ws, "crops")}>
          {!camp ? <Missing href="/pro/cultures" cta="Créer la campagne">Aucune campagne en cours.</Missing> : crops.length === 0 ? <Missing href="/pro/cultures" cta="Ajouter une culture">{String(camp.name)} : aucune culture.</Missing> : (
            <>
              <p className="text-sm text-ardoise/80">{String(camp.name)}</p>
              <ul className="mt-1 space-y-1 text-sm">{[...by].sort((a, b) => b[1] - a[1]).map(([k, v]) => <li key={k} className="flex justify-between gap-2"><span>{k}</span><span>{v ? `${v.toLocaleString("fr-FR")} ha` : "surface ?"}</span></li>)}</ul>
              {next && <p className="mt-2 text-sm">Prochaine récolte prévue : {recordLabel("crops", next)} le {String(next.harvestPlanned)} <NatureBadge value="prevision" /></p>}
            </>
          )}
        </Block>
      );
    }
    case "stocks": {
      const s = stockLevels(ws);
      const moves = list(ws, "movements").sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
      return (
        <Block title={WIDGET_LABELS.stocks} href="/pro/stocks" updated={lastUpdate(ws, "movements", "inventory")}>
          {!s.length ? <Missing href="/pro/stocks" cta="Ajouter un article">Aucun article suivi.</Missing> : (
            <>
              <p className="text-sm">{s.length} article(s), dont <strong>{s.filter((x) => x.low).length}</strong> sous le seuil.</p>
              <ul className="mt-1 space-y-1 text-sm">{s.filter((x) => x.low).slice(0, 4).map((x) => <li key={x.item.id}>{String(x.item.name)} : {x.quantity} {String(x.item.unit)} (théorique)</li>)}</ul>
              {moves.length > 0 && <p className="mt-2 text-xs text-ardoise/70">Derniers mouvements : {moves.map((m) => recordLabel("movements", m)).join(" · ")}</p>}
            </>
          )}
        </Block>
      );
    }
    case "economie": {
      const tot = campaignTotals(ws, camp?.id);
      const has = list(ws, "expenses").length + list(ws, "revenues").length > 0;
      const eur = (n: number) => `${n.toLocaleString("fr-FR")} €`;
      return (
        <Block title={WIDGET_LABELS.economie} href="/pro/economie" updated={lastUpdate(ws, "expenses", "revenues")}>
          {!has ? <Missing href="/pro/economie" cta="Enregistrer une dépense">Aucune donnée économique.</Missing> : (
            <table className="w-full text-sm">
              <caption className="sr-only">Montants de la campagne par nature</caption>
              <thead><tr className="text-left text-xs text-ardoise/60"><th></th><th>Réel</th><th>Estimé</th><th>Prévu</th></tr></thead>
              <tbody>
                <tr><th className="text-left font-normal">Dépenses</th><td>{eur(tot.expenses.reel)}</td><td>{eur(tot.expenses.estime)}</td><td>{eur(tot.expenses.prevision)}</td></tr>
                <tr><th className="text-left font-normal">Recettes</th><td>{eur(tot.revenues.reel)}</td><td>{eur(tot.revenues.estime)}</td><td>{eur(tot.revenues.prevision)}</td></tr>
                <tr className="border-t border-beige font-medium"><th className="text-left">Solde réel</th><td colSpan={3}>{eur(tot.balanceReal)}</td></tr>
              </tbody>
            </table>
          )}
          <p className="mt-1 text-xs text-ardoise/60">{camp ? String(camp.name) : "Toutes périodes"} · montants HT saisis ; ce n’est pas une comptabilité.</p>
        </Block>
      );
    }
    case "activite": {
      const items = (["activities", "observations", "harvests", "documents"] as CollectionId[]).flatMap((c) => list(ws, c).map((r) => ({ c, r }))).sort((a, b) => b.r.createdAt.localeCompare(a.r.createdAt)).slice(0, 6);
      const lbl: Partial<Record<CollectionId, string>> = { activities: "Intervention", observations: "Observation", harvests: "Récolte", documents: "Document" };
      return (
        <Block title={WIDGET_LABELS.activite} href="/pro/interventions">
          {!items.length ? <p className="text-sm text-ardoise/80">Rien d’enregistré pour l’instant.</p> : <ul className="space-y-1 text-sm">{items.map(({ c, r }) => <li key={r.id}><span className="text-ardoise/60">{lbl[c]} ·</span> {recordLabel(c, r)}</li>)}</ul>}
        </Block>
      );
    }
    case "calendrier": {
      const items = list(ws, "tasks").filter((x) => String(x.date) >= t && x.status !== "faite" && x.status !== "annulee").sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 6);
      return (
        <Block title={WIDGET_LABELS.calendrier} href="/pro/calendrier">
          {!items.length ? <Missing href="/pro/calendrier" cta="Planifier une tâche">Aucune tâche à venir.</Missing> : <ul className="space-y-1 text-sm">{items.map((x) => <li key={x.id}>{new Date(String(x.date)).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {String(x.title)}</li>)}</ul>}
        </Block>
      );
    }
    case "elevage": {
      const groups = list(ws, "groups");
      return (
        <Block title={WIDGET_LABELS.elevage} href="/pro/elevage" updated={lastUpdate(ws, "groups", "animals", "livestockEvents")}>
          {!groups.length ? <Missing href="/pro/elevage" cta="Créer un lot">Aucun lot.</Missing> : <ul className="space-y-1 text-sm">{groups.map((g) => { const h = headCount(ws, g.id); return <li key={g.id}>{String(g.name)} : {h.source === "inconnu" ? "effectif non renseigné" : `${h.count} animal(aux) (${h.source === "animaux" ? "d'après les animaux enregistrés" : "effectif déclaré"})`}</li>; })}</ul>}
        </Block>
      );
    }
    case "meteo": {
      const loc = farmLocation(ws);
      return (
        <Block title={WIDGET_LABELS.meteo} href="/pro/meteo">
          {loc ? <FarmWeather {...loc} compact /> : <Missing href="/pro/exploitation" cta="Indiquer la position de l'exploitation">Position inconnue : aucune météo affichée.</Missing>}
        </Block>
      );
    }
    case "eau": {
      const tot = irrigationTotals(ws, (r) => !camp || (String(r.date) >= String(camp.start) && String(r.date) <= String(camp.end)));
      return (
        <Block title={WIDGET_LABELS.eau} href="/pro/eau" updated={lastUpdate(ws, "irrigation")}>
          {!tot.records ? <Missing href="/pro/eau" cta="Enregistrer une irrigation">Aucune irrigation enregistrée.</Missing> : <p className="text-sm">{tot.records} irrigation(s), <strong>{tot.volumeM3.toLocaleString("fr-FR")} m³</strong>{tot.estimatedFromDepth ? ` dont ${tot.estimatedFromDepth} m³ calculés depuis la lame d'eau` : ""}.</p>}
        </Block>
      );
    }
  }
}

/** « Mon exploitation en un coup d'œil » : blocs déplaçables, masquables, plusieurs tableaux. */
export function Dashboard() {
  const { ws, apply } = useWorkspace();
  const [edit, setEdit] = useState(false);
  const dash = ws.settings.dashboards.find((d) => d.id === ws.settings.activeDashboard) ?? ws.settings.dashboards[0];
  const setDash = (fn: (d: Dash) => Dash) => apply((w) => ({ ...w, settings: { ...w.settings, dashboards: w.settings.dashboards.map((d) => (d.id === dash.id ? fn(d) : d)) } }));
  const move = (i: number, dir: -1 | 1) => setDash((d) => { const w = [...d.widgets]; const j = i + dir; if (j < 0 || j >= w.length) return d; [w[i], w[j]] = [w[j], w[i]]; return { ...d, widgets: w }; });
  const missing = (Object.keys(WIDGET_LABELS) as WidgetId[]).filter((k) => !dash.widgets.some((w) => w.id === k));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-semibold md:text-3xl">{dash.name}</h1>
        {ws.settings.dashboards.length > 1 && (
          <select aria-label="Tableau de bord affiché" value={dash.id} onChange={(e) => apply((w) => ({ ...w, settings: { ...w.settings, activeDashboard: e.target.value } }))} className="rounded-xl border border-beige px-3 py-2 text-sm">
            {ws.settings.dashboards.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
        <button onClick={() => setEdit(!edit)} aria-pressed={edit} className="inline-flex items-center gap-1 rounded-xl border border-beige px-3 py-2 text-sm"><Settings2 className="h-4 w-4" aria-hidden /> Personnaliser</button>
      </div>
      {edit && (
        <div className="rounded-2xl border border-agri bg-white p-4 text-sm">
          <p className="mb-2">Déplacez, masquez ou ajoutez des blocs. Préférences enregistrées sur l’appareil.</p>
          <ol className="space-y-1">
            {dash.widgets.map((w, i) => (
              <li key={w.id} className="flex items-center gap-2">
                <span className={`flex-1 ${w.hidden ? "text-ardoise/50 line-through" : ""}`}>{WIDGET_LABELS[w.id]}</span>
                <button onClick={() => move(i, -1)} aria-label={`Monter ${WIDGET_LABELS[w.id]}`} className="rounded p-1 hover:bg-vert-clair"><ArrowUp className="h-4 w-4" aria-hidden /></button>
                <button onClick={() => move(i, 1)} aria-label={`Descendre ${WIDGET_LABELS[w.id]}`} className="rounded p-1 hover:bg-vert-clair"><ArrowDown className="h-4 w-4" aria-hidden /></button>
                <button onClick={() => setDash((d) => ({ ...d, widgets: d.widgets.map((x) => (x.id === w.id ? { ...x, hidden: !x.hidden } : x)) }))} aria-label={`${w.hidden ? "Afficher" : "Masquer"} ${WIDGET_LABELS[w.id]}`} className="rounded p-1 hover:bg-vert-clair">{w.hidden ? <Eye className="h-4 w-4" aria-hidden /> : <EyeOff className="h-4 w-4" aria-hidden />}</button>
              </li>
            ))}
          </ol>
          {missing.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{missing.map((m) => <button key={m} onClick={() => setDash((d) => ({ ...d, widgets: [...d.widgets, { id: m }] }))} className="inline-flex items-center gap-1 rounded-lg bg-vert-clair px-2 py-1"><Plus className="h-3.5 w-3.5" aria-hidden />{WIDGET_LABELS[m]}</button>)}</div>}
          <div className="mt-3 flex flex-wrap gap-2 border-t border-beige pt-3">
            <button onClick={() => { const name = prompt("Nom du nouveau tableau de bord", "Tableau de bord 2"); if (name) { const id = uid(); apply((w) => ({ ...w, settings: { ...w.settings, dashboards: [...w.settings.dashboards, { id, name, widgets: dash.widgets }], activeDashboard: id } })); } }} className="rounded-lg border border-beige px-3 py-1">Créer un autre tableau de bord</button>
            {ws.settings.dashboards.length > 1 && <button onClick={() => apply((w) => { const rest = w.settings.dashboards.filter((d) => d.id !== dash.id); return { ...w, settings: { ...w.settings, dashboards: rest, activeDashboard: rest[0].id } }; })} className="rounded-lg border border-beige px-3 py-1">Supprimer ce tableau</button>}
          </div>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {dash.widgets.filter((w) => !w.hidden).map((w) => <W key={w.id} id={w.id} ws={ws} />)}
      </div>
      <p className="text-xs text-ardoise/60">Toutes les valeurs proviennent de vos saisies ; les données manquantes sont signalées, rien n’est complété à votre place. Réel, estimé et prévisionnel sont distingués.</p>
    </div>
  );
}
