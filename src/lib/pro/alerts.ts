import { recordLabel, type BaseRecord } from "./model";
import { list, type Workspace } from "./store";
import { stockLevels } from "./calc";

/**
 * Alertes de l'exploitation, calculées uniquement à partir des données saisies.
 * Les alertes météo viennent d'une source identifiée (Open-Meteo) et sont ajoutées à part.
 */
export type AlertKind = "tache_retard" | "tache_proche" | "stock_faible" | "stock_negatif" | "maintenance" | "document" | "peremption" | "sauvegarde" | "anomalie";

export interface ProAlert {
  kind: AlertKind;
  priority: "basse" | "normale" | "haute";
  title: string;
  detail?: string;
  href: string;
  date?: string;
}

export const ALERT_LABELS: Record<AlertKind, string> = {
  tache_retard: "Tâches en retard",
  tache_proche: "Tâches à venir",
  stock_faible: "Stocks faibles",
  stock_negatif: "Stock théorique négatif",
  maintenance: "Maintenances à prévoir",
  document: "Documents à renouveler",
  peremption: "Produits proches de leur date limite",
  sauvegarde: "Sauvegarde à faire",
  anomalie: "Données incohérentes",
};

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const open = (t: BaseRecord) => t.status === "a_faire" || t.status === "en_cours";

export function overdueTasks(ws: Workspace, today: string) {
  return list(ws, "tasks").filter((t) => open(t) && String(t.date) < today).sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

export function upcomingTasks(ws: Workspace, today: string, days = 7) {
  const end = addDays(today, days);
  return list(ws, "tasks").filter((t) => open(t) && String(t.date) >= today && String(t.date) <= end).sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

/** Prochaine occurrence d'une tâche récurrente (créée seulement quand la tâche est marquée faite). */
export function nextOccurrence(date: string, recurrence: unknown): string | undefined {
  const d = new Date(date + "T12:00:00Z");
  if (recurrence === "hebdo") d.setUTCDate(d.getUTCDate() + 7);
  else if (recurrence === "mensuelle") d.setUTCMonth(d.getUTCMonth() + 1);
  else if (recurrence === "annuelle") d.setUTCFullYear(d.getUTCFullYear() + 1);
  else return undefined;
  return d.toISOString().slice(0, 10);
}

export function computeProAlerts(ws: Workspace, today: string, opts: { reminderDays?: number; disabled?: AlertKind[] } = {}): ProAlert[] {
  const days = opts.reminderDays ?? 7;
  const soon = addDays(today, days);
  const out: ProAlert[] = [];
  for (const t of overdueTasks(ws, today)) out.push({ kind: "tache_retard", priority: t.priority === "haute" ? "haute" : "normale", title: String(t.title), detail: `prévue le ${t.date}`, href: "/pro/calendrier", date: String(t.date) });
  for (const t of upcomingTasks(ws, today, days)) if (t.priority === "haute") out.push({ kind: "tache_proche", priority: "normale", title: String(t.title), detail: `le ${t.date}`, href: "/pro/calendrier", date: String(t.date) });
  for (const s of stockLevels(ws)) {
    if (s.quantity < 0) out.push({ kind: "stock_negatif", priority: "normale", title: String(s.item.name), detail: `stock théorique ${s.quantity} ${s.item.unit} : un mouvement manque ou un inventaire est à faire`, href: "/pro/stocks" });
    else if (s.low) out.push({ kind: "stock_faible", priority: "normale", title: String(s.item.name), detail: `${s.quantity} ${s.item.unit} (seuil ${s.item.minQty})`, href: "/pro/stocks" });
    if (typeof s.item.expiry === "string" && s.item.expiry <= soon && s.quantity > 0) out.push({ kind: "peremption", priority: s.item.expiry < today ? "haute" : "normale", title: String(s.item.name), detail: `date limite ${s.item.expiry}`, href: "/pro/stocks", date: s.item.expiry });
  }
  const lastByEquipment = new Map<string, BaseRecord>();
  for (const m of list(ws, "maintenance")) {
    const prev = lastByEquipment.get(String(m.equipmentId));
    if (!prev || String(m.date) > String(prev.date)) lastByEquipment.set(String(m.equipmentId), m);
  }
  for (const m of lastByEquipment.values()) {
    if (typeof m.nextDue === "string" && m.nextDue <= soon) {
      const eq = ws.data.equipment.find((e) => e.id === m.equipmentId);
      out.push({ kind: "maintenance", priority: m.nextDue < today ? "haute" : "normale", title: recordLabel("equipment", eq), detail: `échéance ${m.nextDue}`, href: "/pro/materiel", date: m.nextDue });
    }
  }
  for (const d of list(ws, "documents")) {
    if (typeof d.expiresOn === "string" && d.expiresOn <= addDays(today, Math.max(days, 30))) out.push({ kind: "document", priority: d.expiresOn < today ? "haute" : "normale", title: String(d.title), detail: `échéance ${d.expiresOn}`, href: "/pro/documents", date: d.expiresOn });
  }
  for (const h of list(ws, "harvests")) {
    if (typeof h.areaHa === "number" && h.areaHa === 0) out.push({ kind: "anomalie", priority: "basse", title: `Récolte du ${h.date}`, detail: "surface récoltée égale à 0", href: "/pro/recoltes" });
  }
  for (const c of list(ws, "crops")) {
    const plot = ws.data.plots.find((p) => p.id === c.plotId);
    if (typeof c.areaHa === "number" && typeof plot?.areaHa === "number" && c.areaHa > plot.areaHa * 1.001) out.push({ kind: "anomalie", priority: "basse", title: recordLabel("crops", c), detail: `surface (${c.areaHa} ha) supérieure à celle de la parcelle (${plot.areaHa} ha)`, href: "/pro/cultures" });
  }
  const changes = ws.journal.length;
  const last = ws.sync.lastExportAt;
  if (changes > 0 && !ws.demo && (!last || (ws.sync.lastChangeAt && ws.sync.lastChangeAt > last && addDays(last.slice(0, 10), 30) <= today))) {
    out.push({ kind: "sauvegarde", priority: last ? "normale" : "basse", title: last ? "Dernière sauvegarde il y a plus de 30 jours" : "Aucune sauvegarde de vos données", detail: "Vos données ne sont que sur cet appareil.", href: "/pro/donnees" });
  }
  const disabled = new Set(opts.disabled ?? []);
  const rank = { haute: 0, normale: 1, basse: 2 };
  return out.filter((a) => !disabled.has(a.kind)).sort((a, b) => rank[a.priority] - rank[b.priority] || String(a.date ?? "").localeCompare(String(b.date ?? "")));
}
