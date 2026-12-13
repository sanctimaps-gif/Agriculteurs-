import { z } from "zod";
import { COLLECTION_IDS, collection, schemaFor, type BaseRecord, type CollectionId, type Origin } from "./model";
import type { ProfileId } from "./profiles";

/**
 * Espace de travail d'une exploitation : état courant + journal des modifications.
 * Toutes les fonctions sont pures (elles renvoient un nouvel état) : rien n'est écrasé
 * silencieusement, chaque création, modification, suppression ou restauration est journalisée
 * avec sa date, son auteur, son origine et l'état avant/après.
 */

export interface FarmInfo {
  name: string;
  profiles: ProfileId[];
  mode: "conventionnel" | "conversion" | "bio" | "mixte";
  address?: string;
  lat?: number;
  lon?: number;
  legalForm?: string;
  otex?: string;
  sauHa?: number;
  createdOn?: string;
  notes?: string;
}

export interface Widget { id: WidgetId; hidden?: boolean }
export type WidgetId = "carte" | "cultures" | "travaux" | "stocks" | "alertes" | "economie" | "activite" | "calendrier" | "elevage" | "meteo" | "eau";
export interface Dashboard { id: string; name: string; widgets: Widget[] }

export interface Settings {
  uiMode: "simple" | "avance";
  modules: Partial<Record<string, boolean>>;
  dashboards: Dashboard[];
  activeDashboard: string;
  currentMember?: string;
  /** Catégories de données que chaque assistant peut lire (rien par défaut). */
  aiPermissions: Record<string, string[]>;
  alerts: Record<string, { enabled: boolean; priority: "basse" | "normale" | "haute" }>;
  /** Jours d'anticipation des rappels */
  reminderDays: number;
}

export type ChangeAction = "create" | "update" | "delete" | "restore" | "purge" | "farm";

export interface Change {
  id: string;
  at: string;
  author: string;
  origin: Origin;
  action: ChangeAction;
  collection?: CollectionId;
  recordId?: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  /** Modification annulée par une restauration ultérieure */
  revertedBy?: string;
}

export interface Workspace {
  format: "agriterre-exploitation";
  version: 1;
  workspaceId: string;
  farm: FarmInfo | null;
  settings: Settings;
  data: Record<CollectionId, BaseRecord[]>;
  journal: Change[];
  sync: { lastExportAt?: string; lastMergeAt?: string; lastChangeAt?: string; device: string };
  /** Profil de démonstration chargé : toutes les données sont fictives. */
  demo?: ProfileId;
}

export interface Ctx { author?: string; origin?: Origin; now?: string; id?: () => string }

export const DEFAULT_WIDGETS: WidgetId[] = ["alertes", "travaux", "carte", "cultures", "stocks", "economie", "activite", "calendrier"];

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function emptyWorkspace(device = "cet appareil"): Workspace {
  const data = Object.fromEntries(COLLECTION_IDS.map((c) => [c, []])) as unknown as Record<CollectionId, BaseRecord[]>;
  return {
    format: "agriterre-exploitation",
    version: 1,
    workspaceId: uid(),
    farm: null,
    settings: {
      uiMode: "simple",
      modules: {},
      dashboards: [{ id: "principal", name: "Mon exploitation en un coup d'œil", widgets: DEFAULT_WIDGETS.map((id) => ({ id })) }],
      activeDashboard: "principal",
      aiPermissions: {},
      alerts: {},
      reminderDays: 7,
    },
    data,
    journal: [],
    sync: { device },
  };
}

export class ValidationError extends Error {
  constructor(public issues: string[]) {
    super(issues.join(" ; "));
  }
}

/** Valide les champs métier ; lève ValidationError avec des messages lisibles. */
export function validate(c: CollectionId, fields: Record<string, unknown>): Record<string, unknown> {
  const missing = collection(c).fields.filter((f) => f.required && (fields[f.key] === undefined || fields[f.key] === null || fields[f.key] === ""));
  if (missing.length) throw new ValidationError(missing.map((f) => `${f.label} : obligatoire`));
  const r = schemaFor(c).safeParse(fields);
  if (!r.success) throw new ValidationError(r.error.issues.map((i) => i.message));
  return r.data as Record<string, unknown>;
}

const META = new Set(["id", "createdAt", "updatedAt", "author", "origin", "rev", "deletedAt"]);
export function businessFields(r: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(r).filter(([k]) => !META.has(k)));
}

function stamp(ctx: Ctx) {
  return { now: ctx.now ?? new Date().toISOString(), author: ctx.author ?? "moi", origin: ctx.origin ?? "saisie", id: ctx.id ?? uid };
}

function withChange(ws: Workspace, ch: Change, data?: Workspace["data"]): Workspace {
  return { ...ws, data: data ?? ws.data, journal: [...ws.journal, ch], sync: { ...ws.sync, lastChangeAt: ch.at } };
}

export function createRecord(ws: Workspace, c: CollectionId, fields: Record<string, unknown>, ctx: Ctx = {}): [Workspace, BaseRecord] {
  const s = stamp(ctx);
  const clean = validate(c, fields);
  const rec: BaseRecord = { ...clean, id: s.id(), createdAt: s.now, updatedAt: s.now, author: s.author, origin: s.origin, rev: 1 };
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "create", collection: c, recordId: rec.id, before: null, after: rec };
  return [withChange(ws, ch, { ...ws.data, [c]: [...ws.data[c], rec] }), rec];
}

export function getRecord(ws: Workspace, c: CollectionId, id: string): BaseRecord | undefined {
  return ws.data[c].find((r) => r.id === id);
}

/** Enregistrements actifs (hors corbeille). */
export function list(ws: Workspace, c: CollectionId): BaseRecord[] {
  return ws.data[c].filter((r) => !r.deletedAt);
}

export function updateRecord(ws: Workspace, c: CollectionId, id: string, patch: Record<string, unknown>, ctx: Ctx = {}): Workspace {
  const prev = getRecord(ws, c, id);
  if (!prev) throw new Error(`Enregistrement introuvable : ${id}`);
  const s = stamp(ctx);
  const merged = { ...businessFields(prev), ...patch };
  for (const k of Object.keys(merged)) if (merged[k] === undefined || merged[k] === "") delete merged[k];
  const clean = validate(c, merged);
  const next: BaseRecord = { ...clean, id, createdAt: prev.createdAt, author: prev.author, origin: prev.origin, updatedAt: s.now, rev: prev.rev + 1, ...(prev.deletedAt ? { deletedAt: prev.deletedAt } : {}) };
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "update", collection: c, recordId: id, before: prev, after: next };
  return withChange(ws, ch, { ...ws.data, [c]: ws.data[c].map((r) => (r.id === id ? next : r)) });
}

/** Mise à la corbeille (restaurable). */
export function deleteRecord(ws: Workspace, c: CollectionId, id: string, ctx: Ctx = {}): Workspace {
  const prev = getRecord(ws, c, id);
  if (!prev || prev.deletedAt) return ws;
  const s = stamp(ctx);
  const next: BaseRecord = { ...prev, deletedAt: s.now, updatedAt: s.now, rev: prev.rev + 1 };
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "delete", collection: c, recordId: id, before: prev, after: next };
  return withChange(ws, ch, { ...ws.data, [c]: ws.data[c].map((r) => (r.id === id ? next : r)) });
}

export function restoreRecord(ws: Workspace, c: CollectionId, id: string, ctx: Ctx = {}): Workspace {
  const prev = getRecord(ws, c, id);
  if (!prev?.deletedAt) return ws;
  const s = stamp({ origin: "restauration", ...ctx });
  const { deletedAt: _d, ...rest } = prev;
  void _d;
  const next: BaseRecord = { ...rest, updatedAt: s.now, rev: prev.rev + 1 };
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "restore", collection: c, recordId: id, before: prev, after: next };
  return withChange(ws, ch, { ...ws.data, [c]: ws.data[c].map((r) => (r.id === id ? next : r)) });
}

/** Suppression définitive depuis la corbeille (après confirmation de l'utilisateur). Le journal garde la trace. */
export function purgeRecord(ws: Workspace, c: CollectionId, id: string, ctx: Ctx = {}): Workspace {
  const prev = getRecord(ws, c, id);
  if (!prev?.deletedAt) throw new Error("Seul un élément de la corbeille peut être supprimé définitivement.");
  const s = stamp(ctx);
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "purge", collection: c, recordId: id, before: { id, deletedAt: prev.deletedAt }, after: null };
  return withChange(ws, ch, { ...ws.data, [c]: ws.data[c].filter((r) => r.id !== id) });
}

export function updateFarm(ws: Workspace, farm: FarmInfo, ctx: Ctx = {}): Workspace {
  const parsed = FarmInfoSchema.parse(farm);
  const s = stamp(ctx);
  const ch: Change = { id: s.id(), at: s.now, author: s.author, origin: s.origin, action: "farm", before: (ws.farm as unknown as Record<string, unknown>) ?? null, after: parsed as unknown as Record<string, unknown> };
  return { ...withChange(ws, ch), farm: parsed };
}

/**
 * Annule une modification du journal en appliquant l'état « avant » comme une nouvelle
 * modification (la modification annulée reste visible, marquée comme restaurée).
 */
export function revertChange(ws: Workspace, changeId: string, ctx: Ctx = {}): Workspace {
  const ch = ws.journal.find((j) => j.id === changeId);
  if (!ch) throw new Error("Modification introuvable");
  if (ch.revertedBy) throw new Error("Cette modification a déjà été annulée.");
  const c2: Ctx = { origin: "restauration", ...ctx };
  let next: Workspace;
  if (ch.action === "farm") {
    if (!ch.before) throw new Error("Rien à restaurer : la fiche n'existait pas.");
    next = updateFarm(ws, ch.before as unknown as FarmInfo, c2);
  } else {
    const c = ch.collection!;
    const id = ch.recordId!;
    const cur = getRecord(ws, c, id);
    if (ch.action === "create") {
      next = cur && !cur.deletedAt ? deleteRecord(ws, c, id, c2) : ws;
    } else if (ch.action === "delete") {
      next = restoreRecord(ws, c, id, c2);
    } else if (ch.action === "update" || ch.action === "restore") {
      if (!cur) throw new Error("L'élément a été supprimé définitivement.");
      next = updateRecord(ws, c, id, Object.fromEntries(Object.keys({ ...businessFields(cur), ...businessFields(ch.before!) }).map((k) => [k, (ch.before as Record<string, unknown>)[k]])), c2);
      if (ch.before?.deletedAt && !cur.deletedAt) next = deleteRecord(next, c, id, c2);
    } else {
      throw new Error("Une suppression définitive ne peut pas être annulée.");
    }
  }
  if (next === ws) return ws;
  const last = next.journal[next.journal.length - 1];
  return { ...next, journal: next.journal.map((j) => (j.id === changeId ? { ...j, revertedBy: last.id } : j)) };
}

/** Historique d'un enregistrement (versions successives). */
export function historyOf(ws: Workspace, c: CollectionId, id: string): Change[] {
  return ws.journal.filter((j) => j.collection === c && j.recordId === id);
}

export const FarmInfoSchema = z.object({
  name: z.string().trim().min(1, "Nom obligatoire").max(120),
  profiles: z.array(z.enum(["grandes_cultures", "elevage", "maraichage", "arboriculture", "viticulture", "polyculture_elevage"])).min(1, "Choisissez au moins un type de production"),
  mode: z.enum(["conventionnel", "conversion", "bio", "mixte"]),
  address: z.string().max(300).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  legalForm: z.string().max(80).optional(),
  otex: z.string().max(120).optional(),
  sauHa: z.number().min(0).optional(),
  createdOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().max(5000).optional(),
});

const RecordSchema = z.object({
  id: z.string().min(1).max(80),
  createdAt: z.string(), updatedAt: z.string(), author: z.string().max(120),
  origin: z.string(), rev: z.number().int().min(1), deletedAt: z.string().optional(),
}).passthrough();

/** Vérifie un espace de travail importé (fichier) : structure, version et champs de chaque enregistrement. */
export function parseWorkspace(raw: unknown): Workspace {
  const base = z.object({
    format: z.literal("agriterre-exploitation"),
    version: z.literal(1),
    workspaceId: z.string().min(1),
    farm: FarmInfoSchema.nullable(),
    settings: z.object({}).passthrough(),
    data: z.record(z.string(), z.array(RecordSchema)),
    journal: z.array(z.object({ id: z.string(), at: z.string(), action: z.string() }).passthrough()),
    sync: z.object({}).passthrough().optional(),
    demo: z.string().optional(),
  }).parse(raw);
  const empty = emptyWorkspace();
  const data = { ...empty.data };
  for (const c of COLLECTION_IDS) {
    data[c] = (base.data[c] ?? []).map((r) => {
      validate(c, businessFields(r));
      return r as BaseRecord;
    });
  }
  return {
    ...empty,
    ...base,
    settings: { ...empty.settings, ...(base.settings as Partial<Settings>) },
    data,
    journal: base.journal as unknown as Change[],
    sync: { ...empty.sync, ...(base.sync ?? {}) },
    demo: base.demo as ProfileId | undefined,
  };
}
