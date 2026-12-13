"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { STATIC_DEMO, withBase } from "@/lib/runtime";
import { useLocal } from "@/lib/local-store";
import { VISION_CATEGORIES, type VisionCategory, type VisionResult } from "@/lib/ai/vision-shared";

export const VISION_HISTORY_KEY = "agriterre:vision-historique";
interface Entry { id: string; date: string; category: VisionCategory; context: string; result: VisionResult }

const STATUT = { probable: "Probable", hypothese: "Hypothèse", indeterminable: "Impossible à déterminer" } as const;
const CONF = { faible: "faible", moyenne: "moyenne", elevee: "élevée" } as const;

/** Réduit l'image (1568 px max) et la convertit en JPEG base64, sans métadonnées EXIF (GPS). */
async function prepare(file: File): Promise<{ data: string; preview: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL("image/jpeg", 0.85);
  return { data: url.split(",")[1], preview: url };
}

export interface FicheLink { name: string; href: string }
const norm = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Passerelle Vision → Encyclopédie : fiches dont le nom apparaît dans l'analyse. */
export function matchFiches(r: VisionResult, fiches: FicheLink[]) {
  const text = norm([...r.observations, ...r.hypotheses.map((h) => h.libelle)].join(" "));
  return fiches.filter((f) => new RegExp(`\\b${norm(f.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(text)).slice(0, 5);
}

function ResultView({ r, fiches = [] }: { r: VisionResult; fiches?: FicheLink[] }) {
  const linked = matchFiches(r, fiches);
  if (r.hors_sujet) return <p className="text-sm">Cette image ne semble pas concerner l&apos;agriculture : aucune analyse n&apos;a été produite.</p>;
  return (
    <div className="space-y-3 text-sm">
      <div><h3 className="font-semibold">Ce qui est visible</h3><ul className="list-disc pl-5">{r.observations.map((o, i) => <li key={i}>{o}</li>)}</ul></div>
      <div><h3 className="font-semibold">Interprétations possibles</h3>
        <ul className="space-y-2">{r.hypotheses.map((h, i) => (
          <li key={i} className="rounded-lg border border-beige p-2">
            <strong>{h.libelle}</strong> — <span className="rounded bg-beige px-1.5 text-xs">{STATUT[h.statut]}</span> <span className="text-xs">confiance {CONF[h.confiance]}</span>
            {h.indices.length > 0 && <p className="text-xs text-ardoise/80">Indices : {h.indices.join(" ; ")}</p>}
          </li>))}
        </ul>
      </div>
      <p><strong>Qualité de l&apos;image :</strong> {r.qualite_image}</p>
      {r.a_verifier.length > 0 && <div><h3 className="font-semibold">À vérifier / à qui s&apos;adresser</h3><ul className="list-disc pl-5">{r.a_verifier.map((o, i) => <li key={i}>{o}</li>)}</ul></div>}
      <p className="rounded-lg bg-vert-clair p-2">{r.conseil}</p>
      {linked.length > 0 && <p>Fiches AgriTerre liées : {linked.map((f, i) => <span key={f.href}>{i > 0 && " · "}<Link className="underline" href={f.href}>{f.name}</Link></span>)}</p>}
      <p className="text-xs text-ardoise/70">Analyse automatique d&apos;une seule photo : elle ne remplace ni un diagnostic au champ, ni une analyse de laboratoire, ni l&apos;avis d&apos;un conseiller ou d&apos;un vétérinaire. Aucun produit de traitement n&apos;est recommandé.</p>
    </div>
  );
}

export function Vision({ fiches = [] }: { fiches?: FicheLink[] }) {
  const [configured, setConfigured] = useState<boolean | null>(STATIC_DEMO ? false : null);
  const [category, setCategory] = useState<VisionCategory>("plante");
  const [context, setContext] = useState("");
  const [img, setImg] = useState<{ data: string; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [consent, setConsent] = useState(false);
  const [history, setHistory] = useLocal<Entry[]>(VISION_HISTORY_KEY, []);

  useEffect(() => {
    if (STATIC_DEMO) return;
    fetch(withBase("/api/vision")).then((r) => r.json()).then((j) => setConfigured(!!j.configured)).catch(() => setConfigured(false));
  }, []);

  async function onFile(f: File | undefined) {
    setError(null); setResult(null);
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) && f.type !== "") return setError("Format non pris en charge (JPEG, PNG ou WebP).");
    if (f.size > 20_000_000) return setError("Image trop lourde (20 Mo maximum avant réduction).");
    try { setImg(await prepare(f)); } catch { setError("Impossible de lire cette image."); }
  }

  async function analyze() {
    if (!img) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch(withBase("/api/vision"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: { mediaType: "image/jpeg", data: img.data }, category, context }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Erreur");
      setResult(j.result);
      setHistory([{ id: crypto.randomUUID(), date: new Date().toISOString(), category, context: context.slice(0, 200), result: j.result }, ...history].slice(0, 30));
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur"); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      {configured === false && (
        <div role="note" className="rounded-2xl border border-terre/30 bg-beige/40 p-4 text-sm">
          <strong>Indisponible ici.</strong> {STATIC_DEMO ? "Cette version de démonstration n'a pas de serveur" : "Le serveur n'a pas de clé d'IA configurée"} : l&apos;analyse d&apos;image nécessite le modèle d&apos;IA côté serveur. L&apos;interface reste consultable ; aucune analyse fictive n&apos;est affichée.
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-beige bg-white p-4">
          <label className="block text-sm">Catégorie<br />
            <select className="w-full rounded-lg border border-ardoise/20 bg-white px-2 py-1.5" value={category} onChange={(e) => setCategory(e.target.value as VisionCategory)}>
              {Object.entries(VISION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block text-sm">Contexte (facultatif : culture, région, stade, depuis quand…)<br />
            <textarea maxLength={1000} rows={3} className="w-full rounded-lg border border-ardoise/20 px-2 py-1.5" value={context} onChange={(e) => setContext(e.target.value)} />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foret px-4 py-2 text-sm font-semibold text-white">
            <Camera size={16} /> Prendre ou choisir une photo
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (data URL) */}
          {img && <img src={img.preview} alt="Aperçu de la photo choisie" className="max-h-72 rounded-xl border border-beige" />}
          <label className="flex items-start gap-2 text-xs">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
            <span>J&apos;ai compris que la photo (réduite, sans données de localisation) est envoyée au service d&apos;IA pour l&apos;analyse, puis n&apos;est pas conservée par AgriTerre. Je n&apos;envoie pas de photo de personne identifiable.</span>
          </label>
          <button type="button" onClick={analyze} disabled={!img || !consent || busy || !configured} className="rounded-full bg-agri px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Analyse en cours…" : "Analyser"}</button>
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </div>
        <div className="rounded-2xl border border-beige bg-white p-4" aria-live="polite">
          <h2 className="text-xl font-semibold">Résultat</h2>
          {result ? <div className="mt-2"><ResultView r={result} fiches={fiches} /></div> : <p className="mt-2 text-sm text-ardoise/70">Le résultat apparaîtra ici, en séparant ce qui est visible des interprétations possibles.</p>}
        </div>
      </div>
      {history.length > 0 && (
        <section className="rounded-2xl border border-beige bg-white p-4">
          <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Historique (sur cet appareil, sans les images)</h2>
            <button type="button" onClick={() => setHistory([])} className="text-sm text-red-800 underline">Tout effacer</button></div>
          <ul className="mt-2 divide-y divide-beige">{history.map((h) => (
            <li key={h.id} className="flex items-start gap-2 py-2 text-sm">
              <details className="flex-1"><summary className="cursor-pointer">{new Date(h.date).toLocaleString("fr-FR")} · {VISION_CATEGORIES[h.category]}{h.context ? ` · ${h.context}` : ""}</summary><div className="mt-2"><ResultView r={h.result} fiches={fiches} /></div></details>
              <button type="button" aria-label="Supprimer cette analyse" onClick={() => setHistory(history.filter((x) => x.id !== h.id))} className="p-1 text-ardoise/60 hover:text-red-700"><Trash2 size={16} /></button>
            </li>))}
          </ul>
        </section>
      )}
    </div>
  );
}
