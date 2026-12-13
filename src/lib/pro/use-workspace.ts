"use client";
import { useCallback, useMemo } from "react";
import { readLocal, useLocal, writeLocal } from "@/lib/local-store";
import { emptyWorkspace, type Ctx, type Workspace } from "./store";

export const PRO_KEY = "agriterre:pro";

/**
 * Espace de travail stocké sur l'appareil (localStorage). Aucune donnée n'est envoyée à un
 * serveur ; les photos et fichiers sont dans IndexedDB (voir files.ts).
 */
export function useWorkspace() {
  const [raw, setRaw, ready] = useLocal<Workspace | null>(PRO_KEY, null);
  const ws = useMemo(() => raw ?? emptyWorkspace(), [raw]);
  const author = useMemo(() => {
    const m = ws.data.members.find((x) => x.id === ws.settings.currentMember);
    return m ? String(m.name) : "moi";
  }, [ws]);
  /** Applique une transformation pure ; renvoie une erreur lisible plutôt que d'écraser. */
  const apply = useCallback((fn: (w: Workspace, ctx: Ctx) => Workspace): string | null => {
    try {
      const current = readLocal<Workspace | null>(PRO_KEY, null) ?? ws;
      const next = fn(current, { author });
      writeLocal(PRO_KEY, next);
      if (readLocal<Workspace | null>(PRO_KEY, null)?.journal.length !== next.journal.length) {
        return "Enregistrement impossible : espace de stockage de l'appareil plein. Exportez vos données puis videz la corbeille ou les anciennes démonstrations.";
      }
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  }, [ws, author]);
  const replace = useCallback((next: Workspace | null) => setRaw(next), [setRaw]);
  return { ws, apply, replace, ready, author, exists: !!raw?.farm };
}

export function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function storageUsage(): number {
  try {
    return (localStorage.getItem(PRO_KEY) ?? "").length * 2;
  } catch {
    return 0;
  }
}
