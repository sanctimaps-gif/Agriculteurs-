"use client";

import { useEffect, useState } from "react";
import { STATIC_DEMO, withBase } from "@/lib/runtime";
import { optionLabel } from "@/lib/pro/model";
import { createRecord, list } from "@/lib/pro/store";
import { getFile } from "@/lib/pro/files";
import { useWorkspace, today } from "@/lib/pro/use-workspace";
import type { Extraction } from "@/lib/pro/ai-engine";

const toB64 = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = () => rej(r.error); r.readAsDataURL(b); });

/**
 * Lecture assistée d'une facture : l'IA propose des valeurs (avec leur degré de certitude),
 * l'utilisateur les corrige puis valide. Le document original reste conservé et lié à la dépense.
 */
const C = ({ v }: { v: { valeur: string; certitude: string } }) => <span className={v.certitude === "lisible" ? "" : "text-terre"}>{v.valeur || "—"} <span className="text-xs">({v.certitude})</span></span>;

export function DocumentExtraction() {
  const { ws, apply } = useWorkspace();
  const [available, setAvailable] = useState<boolean | null>(STATIC_DEMO ? false : null);
  const [docId, setDocId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<Extraction | null>(null);
  const [form, setForm] = useState({ date: "", amount: "", category: "autre", supplier: "", nature: "reel", campaignId: "" });
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (STATIC_DEMO) return;
    fetch(withBase("/api/pro/extraction")).then((r) => r.json()).then((j) => setAvailable(!!j.configured)).catch(() => setAvailable(false));
  }, []);
  const docs = list(ws, "documents").filter((d) => Array.isArray(d.files) && d.files.length);
  const run = async () => {
    setErr(null); setRes(null); setMsg(null); setBusy(true);
    try {
      const d = docs.find((x) => x.id === docId)!;
      const f = await getFile((d.files as string[])[0]);
      if (!f) throw new Error("Fichier absent de cet appareil.");
      if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(f.type)) throw new Error("Format non pris en charge (PDF, JPEG, PNG, WebP).");
      const r = await fetch(withBase("/api/pro/extraction"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file: { mediaType: f.type, data: await toB64(f.blob) } }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `Erreur ${r.status}`);
      const x = j.result as Extraction;
      setRes(x);
      setForm({ date: /^\d{4}-\d{2}-\d{2}$/.test(x.date.valeur) ? x.date.valeur : today(), amount: x.montant_ht.valeur, category: x.categorie_suggeree, supplier: x.fournisseur.valeur, nature: "reel", campaignId: "" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };
  return (
    <section className="rounded-2xl border border-beige bg-white p-4 text-sm" aria-label="Lecture assistée d’une facture">
      <h2 className="text-xl font-semibold">Lecture assistée d’une facture</h2>
      {available === false ? (
        <p className="mt-2 text-ardoise/80">Indisponible ici : nécessite un déploiement serveur avec une clé d’IA configurée (statut « à configurer »). Saisissez la dépense manuellement dans Gestion économique.</p>
      ) : (
        <>
          <p className="mt-1 text-ardoise/80">Le fichier est envoyé au service d’IA pour cette lecture seulement (ni stockage ni journalisation). Rien n’est enregistré sans votre validation.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="ext-doc">Document</label>
            <select id="ext-doc" value={docId} onChange={(e) => setDocId(e.target.value)} className="rounded-xl border border-beige px-3 py-2"><option value="">Choisir un document avec fichier…</option>{docs.map((d) => <option key={d.id} value={d.id}>{String(d.title)}</option>)}</select>
            <button disabled={!docId || busy || !available} onClick={run} className="rounded-xl bg-foret px-4 py-2 text-white disabled:opacity-50">{busy ? "Lecture…" : "Lire le document"}</button>
          </div>
          {err && <p className="mt-2 text-red-800" role="alert">{err}</p>}
          {res && (
            <div className="mt-3 space-y-2">
              <p>Valeurs lues ({res.type_document}) : fournisseur <C v={res.fournisseur} />, date <C v={res.date} />, n° <C v={res.numero} />, HT <C v={res.montant_ht} />, TVA <C v={res.tva} />, TTC <C v={res.montant_ttc} />.</p>
              {res.remarques.length > 0 && <ul className="list-disc pl-5 text-terre">{res.remarques.map((r, i) => <li key={i}>{r}</li>)}</ul>}
              <div className="grid gap-2 sm:grid-cols-3">
                <label>Date<input type="date" className="w-full rounded-lg border border-beige px-2 py-2" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
                <label>Montant HT (€)<input inputMode="decimal" className="w-full rounded-lg border border-beige px-2 py-2" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
                <label>Catégorie<select className="w-full rounded-lg border border-beige px-2 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["semences", "engrais", "produits", "carburant", "electricite", "eau", "entretien", "reparation", "materiel", "main_oeuvre", "prestations", "fermage", "assurance", "aliments", "veterinaire", "autre"].map((c) => <option key={c} value={c}>{optionLabel("expenses", "category", c)}</option>)}</select></label>
                <label>Fournisseur<input className="w-full rounded-lg border border-beige px-2 py-2" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} /></label>
                <label>Campagne<select className="w-full rounded-lg border border-beige px-2 py-2" value={form.campaignId} onChange={(e) => setForm({ ...form, campaignId: e.target.value })}><option value="">—</option>{list(ws, "campaigns").map((c) => <option key={c.id} value={c.id}>{String(c.name)}</option>)}</select></label>
              </div>
              <button className="rounded-xl bg-foret px-4 py-2 text-white" onClick={() => {
                const amount = Number(form.amount.replace(",", "."));
                if (!Number.isFinite(amount)) { setMsg("Montant à vérifier."); return; }
                setMsg(apply((w, ctx) => createRecord(w, "expenses", { date: form.date, category: form.category, amount, nature: "reel", supplier: form.supplier || undefined, documentId: docId, campaignId: form.campaignId || undefined, notes: "Saisie après lecture assistée, vérifiée par l’utilisateur" }, { ...ctx, origin: "saisie" })[0]) ?? "Dépense enregistrée et liée au document.");
              }}>Valider et créer la dépense</button>
              {msg && <p role="status">{msg}</p>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
