"use client";

/**
 * Fichiers et photos de l'exploitation, stockés dans IndexedDB sur l'appareil (jamais envoyés).
 * Les photos sont redimensionnées (1 600 px, JPEG) : les métadonnées EXIF, dont la position GPS,
 * sont supprimées par le redessin.
 */
const DB = "agriterre-pro-fichiers";
const STORE = "fichiers";

export interface StoredFile { id: string; name: string; type: string; size: number; blob: Blob; addedAt: string }

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export const MAX_FILE = 20 * 1024 * 1024;

export async function putFile(file: Blob, name: string): Promise<string> {
  if (file.size > MAX_FILE) throw new Error("Fichier trop volumineux (20 Mo maximum).");
  const id = crypto.randomUUID();
  await tx("readwrite", (s) => s.put({ id, name, type: file.type, size: file.size, blob: file, addedAt: new Date().toISOString() } satisfies StoredFile));
  return id;
}

export const getFile = (id: string) => tx<StoredFile | undefined>("readonly", (s) => s.get(id));
export const deleteFile = (id: string) => tx("readwrite", (s) => s.delete(id));
export const listFiles = () => tx<StoredFile[]>("readonly", (s) => s.getAll());

export async function resizeImage(file: File, max = 1600): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Conversion impossible"))), "image/jpeg", 0.85));
}

export function download(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
