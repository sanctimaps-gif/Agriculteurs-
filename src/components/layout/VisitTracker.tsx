"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { DEFAULT_PREFS, KEYS, readLocal, writeLocal, type PageRef, type Prefs } from "@/lib/local-store";

/** Enregistre la page dans l'historique local (désactivable dans Mon espace). */
export function VisitTracker({ title }: { title: string }) {
  const path = usePathname();
  useEffect(() => {
    const prefs = readLocal<Prefs>(KEYS.prefs, DEFAULT_PREFS);
    if (!prefs.historyEnabled) return;
    const hist = readLocal<PageRef[]>(KEYS.history, []).filter((h) => h.path !== path);
    writeLocal(KEYS.history, [{ path, title, at: Date.now() }, ...hist].slice(0, 50));
  }, [path, title]);
  return null;
}
