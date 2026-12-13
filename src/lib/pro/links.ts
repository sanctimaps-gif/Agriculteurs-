import type { BaseRecord, CollectionId } from "./model";
import { createRecord, getRecord, updateRecord, type Ctx, type Workspace } from "./store";
import { nextOccurrence } from "./alerts";

/**
 * Liens entre modules (éviter les doubles saisies). Chaque effet découle d'un choix explicite
 * de l'utilisateur dans le formulaire et est journalisé avec l'origine « automatique » :
 * - intervention liée à un article du stock → mouvement de sortie ;
 * - récolte liée à un article du stock → mouvement d'entrée ;
 * - tâche récurrente marquée « faite » → prochaine occurrence créée « à faire ».
 */
export function createWithLinks(ws: Workspace, c: CollectionId, fields: Record<string, unknown>, ctx: Ctx = {}): [Workspace, BaseRecord] {
  const created = createRecord(ws, c, fields, ctx);
  let next = created[0];
  const rec = created[1];
  const auto = { ...ctx, origin: "automatique" as const };
  if (c === "activities" && rec.itemId && typeof rec.quantity === "number") {
    [next] = createRecord(next, "movements", { itemId: rec.itemId, date: rec.date, kind: "sortie", quantity: rec.quantity, notes: `Intervention du ${rec.date}` }, auto);
  }
  if (c === "harvests" && rec.itemId) {
    [next] = createRecord(next, "movements", { itemId: rec.itemId, date: rec.date, kind: "entree", quantity: rec.quantity, notes: `Récolte du ${rec.date}` }, auto);
  }
  if (c === "tasks" && rec.status === "faite") next = spawnRecurrence(next, rec, auto);
  return [next, rec];
}

export function updateWithLinks(ws: Workspace, c: CollectionId, id: string, patch: Record<string, unknown>, ctx: Ctx = {}): Workspace {
  const before = getRecord(ws, c, id);
  let next = updateRecord(ws, c, id, patch, ctx);
  const after = getRecord(next, c, id)!;
  if (c === "tasks" && before?.status !== "faite" && after.status === "faite") next = spawnRecurrence(next, after, { ...ctx, origin: "automatique" });
  return next;
}

function spawnRecurrence(ws: Workspace, task: BaseRecord, ctx: Ctx): Workspace {
  const date = nextOccurrence(String(task.date), task.recurrence);
  if (!date) return ws;
  const fields: Record<string, unknown> = { title: task.title, date, status: "a_faire" };
  for (const k of ["priority", "category", "assignee", "plotId", "groupId", "equipmentId", "recurrence", "notes"]) if (task[k] !== undefined) fields[k] = task[k];
  return createRecord(ws, "tasks", fields, ctx)[0];
}
