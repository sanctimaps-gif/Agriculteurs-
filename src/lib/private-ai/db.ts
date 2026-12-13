"use client";

import type { AssistantPack, PrivateAssistant, PrivateDocument } from "./types";

/**
 * Stockage local (IndexedDB) : les assistants et leurs documents ne quittent pas l'appareil.
 * Seuls les passages pertinents sont envoyés au serveur, et uniquement en mode « IA générative ».
 */
const DB_NAME = "agriterre-mes-assistants";
const VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("assistants")) db.createObjectStore("assistants", { keyPath: "id" });
      if (!db.objectStoreNames.contains("documents")) {
        const s = db.createObjectStore("documents", { keyPath: "id" });
        s.createIndex("assistantId", "assistantId");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(stores: string[], mode: IDBTransactionMode, fn: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const r = fn(t);
    t.oncomplete = () => resolve(r ? r.result : undefined);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error ?? new Error("Transaction annulée (espace de stockage insuffisant ?)"));
  });
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export async function listAssistants(): Promise<PrivateAssistant[]> {
  const all = (await tx<PrivateAssistant[]>(["assistants"], "readonly", (t) => t.objectStore("assistants").getAll())) ?? [];
  return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function saveAssistant(a: PrivateAssistant) {
  await tx(["assistants"], "readwrite", (t) => void t.objectStore("assistants").put(a));
}

export async function listDocuments(assistantId: string): Promise<PrivateDocument[]> {
  const all = (await tx<PrivateDocument[]>(["documents"], "readonly", (t) => t.objectStore("documents").index("assistantId").getAll(assistantId))) ?? [];
  return all.sort((a, b) => a.addedAt.localeCompare(b.addedAt));
}

export async function saveDocument(d: PrivateDocument) {
  await tx(["documents"], "readwrite", (t) => void t.objectStore("documents").put(d));
}

export async function deleteDocument(id: string) {
  await tx(["documents"], "readwrite", (t) => void t.objectStore("documents").delete(id));
}

export async function deleteAssistant(id: string) {
  const docs = await listDocuments(id);
  await tx(["assistants", "documents"], "readwrite", (t) => {
    t.objectStore("assistants").delete(id);
    for (const d of docs) t.objectStore("documents").delete(d.id);
  });
}

export async function exportPack(a: PrivateAssistant): Promise<AssistantPack> {
  return { format: "agriterre-assistant", version: 1, exportedAt: new Date().toISOString(), assistant: a, documents: await listDocuments(a.id) };
}

/** Importe un assistant exporté (nouvel identifiant pour ne rien écraser). */
export async function importPack(raw: unknown): Promise<PrivateAssistant> {
  const p = raw as AssistantPack;
  if (!p || p.format !== "agriterre-assistant" || p.version !== 1 || !p.assistant || !Array.isArray(p.documents)) {
    throw new Error("Fichier non reconnu : ce n'est pas un assistant exporté depuis AgriTerre.");
  }
  const now = new Date().toISOString();
  const a: PrivateAssistant = {
    id: uid(),
    name: String(p.assistant.name ?? "Assistant importé").slice(0, 80),
    description: String(p.assistant.description ?? "").slice(0, 300),
    instructions: String(p.assistant.instructions ?? "").slice(0, 4000),
    createdAt: now,
    updatedAt: now,
  };
  await saveAssistant(a);
  for (const d of p.documents) {
    if (!Array.isArray(d.pages)) continue;
    await saveDocument({ id: uid(), assistantId: a.id, name: String(d.name).slice(0, 200), mediaType: String(d.mediaType), size: Number(d.size) || 0, addedAt: now, pages: d.pages.map(String) });
  }
  return a;
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  if (!navigator.storage?.estimate) return null;
  const e = await navigator.storage.estimate();
  return { usage: e.usage ?? 0, quota: e.quota ?? 0 };
}
