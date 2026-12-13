import { COLLECTION_IDS, type BaseRecord, type CollectionId } from "./model";
import type { Change, Workspace } from "./store";

/**
 * Fusion de deux copies d'un même espace de travail (ex. fichier exporté depuis le téléphone
 * et rapporté sur l'ordinateur). Règles :
 * - un enregistrement présent d'un seul côté est repris ;
 * - si une copie contient déjà la dernière modification de l'autre, la plus récente l'emporte ;
 * - si les deux copies ont modifié le même enregistrement chacune de leur côté, c'est un CONFLIT :
 *   aucune version n'est choisie automatiquement, l'utilisateur tranche ;
 * - les journaux sont réunis sans doublon (identifiants uniques).
 */

export interface Conflict {
  collection: CollectionId;
  id: string;
  local: BaseRecord;
  remote: BaseRecord;
}

export interface MergeResult {
  workspace: Workspace;
  conflicts: Conflict[];
  added: number;
  updated: number;
  unchanged: number;
}

function lastChangeId(journal: Change[], c: CollectionId, id: string): string | undefined {
  for (let i = journal.length - 1; i >= 0; i--) {
    const j = journal[i];
    if (j.collection === c && j.recordId === id) return j.id;
  }
  return undefined;
}

function same(a: BaseRecord, b: BaseRecord) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export class MergeError extends Error {}

export function mergeWorkspaces(local: Workspace, remote: Workspace, now = new Date().toISOString()): MergeResult {
  if (local.workspaceId !== remote.workspaceId) {
    throw new MergeError("Ce fichier provient d'une autre exploitation : il ne peut pas être fusionné. Les données de plusieurs exploitations ne sont jamais mélangées.");
  }
  const localIds = new Set(local.journal.map((j) => j.id));
  const remoteIds = new Set(remote.journal.map((j) => j.id));
  const conflicts: Conflict[] = [];
  let added = 0, updated = 0, unchanged = 0;
  const data = { ...local.data };
  for (const c of COLLECTION_IDS) {
    const byId = new Map(local.data[c].map((r) => [r.id, r]));
    for (const r of remote.data[c] ?? []) {
      const l = byId.get(r.id);
      if (!l) { byId.set(r.id, r); added++; continue; }
      if (same(l, r)) { unchanged++; continue; }
      const lLast = lastChangeId(local.journal, c, r.id);
      const rLast = lastChangeId(remote.journal, c, r.id);
      const remoteKnowsLocal = lLast !== undefined && remoteIds.has(lLast);
      const localKnowsRemote = rLast !== undefined && localIds.has(rLast);
      if (remoteKnowsLocal && !localKnowsRemote) { byId.set(r.id, r); updated++; }
      else if (localKnowsRemote && !remoteKnowsLocal) { unchanged++; }
      else conflicts.push({ collection: c, id: r.id, local: l, remote: r });
    }
    data[c] = [...byId.values()];
  }
  const journal = [...local.journal, ...remote.journal.filter((j) => !localIds.has(j.id))].sort((a, b) => a.at.localeCompare(b.at));
  return {
    workspace: { ...local, data, journal, farm: local.farm ?? remote.farm, sync: { ...local.sync, lastMergeAt: now } },
    conflicts,
    added,
    updated,
    unchanged,
  };
}

/** Applique le choix de l'utilisateur pour un conflit ; le choix est journalisé. */
export function resolveConflict(ws: Workspace, conflict: Conflict, keep: "local" | "remote", author = "moi", now = new Date().toISOString(), id = () => crypto.randomUUID()): Workspace {
  const chosen = keep === "local" ? conflict.local : conflict.remote;
  const other = keep === "local" ? conflict.remote : conflict.local;
  const rec: BaseRecord = { ...chosen, rev: Math.max(conflict.local.rev, conflict.remote.rev) + 1, updatedAt: now };
  const ch: Change = { id: id(), at: now, author, origin: "fusion", action: "update", collection: conflict.collection, recordId: conflict.id, before: other, after: rec };
  return {
    ...ws,
    data: { ...ws.data, [conflict.collection]: ws.data[conflict.collection].map((r) => (r.id === conflict.id ? rec : r)) },
    journal: [...ws.journal, ch],
  };
}
