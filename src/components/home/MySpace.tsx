"use client";
import Link from "next/link";
import { DEFAULT_PREFS, KEYS, useLocal, type PageRef, type Prefs } from "@/lib/local-store";

const LEVELS: { id: Prefs["level"]; label: string }[] = [
  { id: "decouverte", label: "Découverte" },
  { id: "approfondissement", label: "Approfondissement" },
  { id: "scientifique", label: "Scientifique" },
  { id: "professionnel", label: "Professionnel" },
];

const NOTIF_TOPICS = ["Réglementation et aides", "Agriculture biologique", "Météo (alertes de gel)", "Métiers et formations", "Actualités de la recherche", "Communauté"];

export function MySpace() {
  const [favs, setFavs] = useLocal<PageRef[]>(KEYS.favorites, []);
  const [hist, setHist] = useLocal<PageRef[]>(KEYS.history, []);
  const [prefs, setPrefs] = useLocal<Prefs>(KEYS.prefs, DEFAULT_PREFS);
  const [notifs, setNotifs] = useLocal<string[]>(KEYS.notifications, []);

  function exportAll() {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith("agriterre:")) data[k] = JSON.parse(localStorage.getItem(k) ?? "null");
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `agriterre-mes-donnees-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }

  function wipe() {
    if (!confirm("Supprimer toutes vos données AgriTerre de cet appareil (favoris, historique, conversations IA, projet d'orientation, exploitation locale) ?")) return;
    Object.keys(localStorage).filter((k) => k.startsWith("agriterre:")).forEach((k) => localStorage.removeItem(k));
    location.reload();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section>
        <h2 className="text-xl">Mes favoris</h2>
        {favs.length === 0 ? <p className="mt-2 text-sm text-ardoise/70">Aucun favori. Utilisez le bouton « Ajouter aux favoris » sur une page.</p> : (
          <ul className="mt-2 space-y-1">
            {favs.map((f) => (
              <li key={f.path} className="flex items-center gap-2">
                <Link href={f.path} className="flex-1 text-agri underline">{f.title}</Link>
                <button type="button" className="text-xs text-terre hover:underline" onClick={() => setFavs(favs.filter((x) => x.path !== f.path))}>Retirer</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl">Historique</h2>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={prefs.historyEnabled} onChange={(e) => setPrefs({ ...prefs, historyEnabled: e.target.checked })} /> Enregistrer mon historique de navigation
        </label>
        <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
          {hist.map((h) => (
            <li key={h.path + h.at} className="text-sm"><Link href={h.path} className="text-agri underline">{h.title}</Link> <span className="text-ardoise/60">· {new Date(h.at).toLocaleString("fr-FR")}</span></li>
          ))}
        </ul>
        {hist.length > 0 && <button type="button" className="mt-2 text-sm text-terre underline" onClick={() => setHist([])}>Effacer l&apos;historique</button>}
      </section>
      <section>
        <h2 className="text-xl">Niveau de lecture par défaut</h2>
        <p className="text-sm text-ardoise/70">Utilisé par les fiches de l&apos;encyclopédie (modifiable sur chaque fiche).</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" aria-pressed={prefs.level === l.id} onClick={() => setPrefs({ ...prefs, level: l.id })}
              className={`rounded-full border px-3 py-1 text-sm ${prefs.level === l.id ? "border-foret bg-foret text-white" : "border-beige bg-white"}`}>{l.label}</button>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-xl">Notifications</h2>
        <p className="text-sm text-ardoise/70">
          Choix des thèmes enregistré localement. L&apos;envoi effectif de notifications (e-mail ou push) nécessite un compte et un service d&apos;envoi : <strong>à configurer</strong>.
        </p>
        <ul className="mt-2 space-y-1">
          {NOTIF_TOPICS.map((t) => (
            <li key={t}>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={notifs.includes(t)} onChange={(e) => setNotifs(e.target.checked ? [...notifs, t] : notifs.filter((x) => x !== t))} /> {t}
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section className="lg:col-span-2 rounded-2xl border border-beige bg-white p-5">
        <h2 className="text-xl">Mes données</h2>
        <p className="text-sm">Exportez ou supprimez toutes les données AgriTerre stockées sur cet appareil.</p>
        <div className="mt-3 flex gap-3">
          <button type="button" onClick={exportAll} className="rounded-md bg-foret px-4 py-2 text-sm text-white">Exporter (JSON)</button>
          <button type="button" onClick={wipe} className="rounded-md border border-terre px-4 py-2 text-sm text-terre">Tout supprimer</button>
        </div>
      </section>
    </div>
  );
}
