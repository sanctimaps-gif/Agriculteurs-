"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Stockage local (navigateur) — favoris, historique, préférences, projet d'orientation,
 * données d'exploitation en mode local. Aucune donnée n'est envoyée à un serveur.
 */
export function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("agriterre:store", { detail: key }));
  } catch {
    /* quota dépassé */
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("agriterre:store", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("agriterre:store", cb);
    window.removeEventListener("storage", cb);
  };
}

/** État synchronisé avec localStorage (multi-composants et multi-onglets). */
export function useLocal<T>(key: string, fallback: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => undefined as unknown as string | null,
  );
  const ready = raw !== undefined;
  const value = useMemo<T>(() => {
    if (raw === undefined || raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const set = useCallback(
    (v: T | ((p: T) => T)) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(readLocal(key, fallback)) : v;
      writeLocal(key, next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set, ready];
}

export interface PageRef {
  path: string;
  title: string;
  at: number;
}

export const KEYS = {
  favorites: "agriterre:favorites",
  history: "agriterre:history",
  prefs: "agriterre:prefs",
  orientation: "agriterre:orientation",
  farm: "agriterre:farm",
  notifications: "agriterre:notifications",
} as const;

export interface Prefs {
  profiles: string[]; // centres d'intérêt : lyceen, agriculteur, enseignant, citoyen, chercheur, etudiant
  level: "decouverte" | "approfondissement" | "scientifique" | "professionnel";
  historyEnabled: boolean;
}

export const DEFAULT_PREFS: Prefs = { profiles: [], level: "decouverte", historyEnabled: true };
