"use client";

import { useLocal } from "@/lib/local-store";

/** Carnet personnel : l'utilisateur note ce qu'il retient, sans vote ni classement. */
export function DebateNotebook({ slug }: { slug: string }) {
  const [notes, setNotes] = useLocal<Record<string, string>>("agriterre:debats-carnet", {});
  return (
    <label className="block text-sm">
      <span className="font-semibold">Mon carnet de réflexion</span> <span className="text-xs text-ardoise/70">(sur cet appareil uniquement — personne d&apos;autre ne le voit)</span>
      <textarea rows={4} maxLength={5000} className="mt-1 w-full rounded-lg border border-ardoise/20 px-2 py-1.5" placeholder="Ce que j'ai compris, les questions qui me restent, les sources à lire…" value={notes[slug] ?? ""} onChange={(e) => setNotes({ ...notes, [slug]: e.target.value })} />
    </label>
  );
}
