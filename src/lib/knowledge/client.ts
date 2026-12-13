"use client";

import { withBase } from "@/lib/runtime";
import type { PrivatePassage } from "@/lib/knowledge/types";
import { toPrivate } from "./index";

/** Côté navigateur (mode hors ligne et démonstration statique) : copie publique de l'index. */
export async function loadPassagesClient(id: string): Promise<PrivatePassage[]> {
  const res = await fetch(withBase(`/connaissances/${id}.json`));
  if (!res.ok) throw new Error(`Index documentaire indisponible (${res.status}).`);
  return ((await res.json()).passages as Parameters<typeof toPrivate>[0][]).map(toPrivate);
}
