"use client";

import Link from "next/link";
import { useState } from "react";
import { PROFILES, PROFILE_IDS, defaultWidgets, type ProfileId } from "@/lib/pro/profiles";
import { createRecord, emptyWorkspace, updateFarm, type FarmInfo } from "@/lib/pro/store";
import { buildDemo } from "@/lib/pro/demo";
import { today, useWorkspace } from "@/lib/pro/use-workspace";

/** Création de l'espace : trois questions, le reste est facultatif et modifiable ensuite. */
export function Onboarding() {
  const { replace } = useWorkspace();
  const [name, setName] = useState("");
  const [profiles, setProfiles] = useState<ProfileId[]>([]);
  const [mode, setMode] = useState<FarmInfo["mode"]>("conventionnel");
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState<ProfileId>("grandes_cultures");

  const create = () => {
    try {
      const d = today();
      const y = Number(d.slice(0, 4));
      const ctx = { author: "moi" };
      let ws = emptyWorkspace();
      ws = updateFarm(ws, { name: name.trim(), profiles, mode }, ctx);
      [ws] = createRecord(ws, "members", { name: "Moi", role: "proprietaire", active: true }, { ...ctx, origin: "automatique" });
      [ws] = createRecord(ws, "campaigns", { name: `Campagne ${y}`, start: `${y}-01-01`, end: `${y}-12-31` }, { ...ctx, origin: "automatique" });
      ws = { ...ws, settings: { ...ws.settings, dashboards: [{ id: "principal", name: "Mon exploitation en un coup d'œil", widgets: defaultWidgets(profiles).map((id) => ({ id })) }] } };
      replace(ws);
    } catch (e) {
      setError(e instanceof Error ? (e.message.includes("[") ? "Indiquez un nom et au moins un type de production." : e.message) : String(e));
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-3xl space-y-8">
      <section className="rounded-2xl border border-beige bg-white p-6">
        <h1 className="text-2xl font-semibold">Créer mon espace d’exploitation</h1>
        <p className="mt-2 text-ardoise/90">Trois informations suffisent. Les modules s’adaptent à votre système de production ; vous pourrez tout modifier ensuite. Vos données restent sur cet appareil tant qu’aucun compte n’est configuré.</p>
        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="farm-name" className="mb-1 block font-medium">Nom de l’exploitation <span className="text-terre">*</span></label>
            <input id="farm-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-beige px-3 py-3 text-base" />
          </div>
          <fieldset>
            <legend className="mb-2 font-medium">Types de production <span className="text-terre">*</span></legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {PROFILE_IDS.map((p) => (
                <label key={p} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${profiles.includes(p) ? "border-agri bg-vert-clair" : "border-beige"}`}>
                  <input type="checkbox" className="mt-1 h-5 w-5" checked={profiles.includes(p)} onChange={(e) => setProfiles((x) => (e.target.checked ? [...x, p] : x.filter((y) => y !== p)))} />
                  <span><span className="font-medium">{PROFILES[p].label}</span><br /><span className="text-sm text-ardoise/80">{PROFILES[p].hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="farm-mode" className="mb-1 block font-medium">Mode de production</label>
            <select id="farm-mode" value={mode} onChange={(e) => setMode(e.target.value as FarmInfo["mode"])} className="w-full rounded-xl border border-beige px-3 py-3">
              <option value="conventionnel">Conventionnel</option><option value="conversion">En conversion bio</option><option value="bio">Biologique</option><option value="mixte">Mixte</option>
            </select>
          </div>
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          <button onClick={create} className="rounded-xl bg-foret px-6 py-3 font-medium text-white">Créer mon espace</button>
        </div>
      </section>
      <section className="rounded-2xl border border-dashed border-terre bg-white p-6">
        <h2 className="text-lg font-semibold">Découvrir avec une démonstration</h2>
        <p className="mt-1 text-sm text-ardoise/90">Une exploitation <strong>fictive</strong>, clairement signalée, pour essayer l’outil. Ses valeurs ne sont pas des références techniques.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label htmlFor="demo-profile" className="sr-only">Type de démonstration</label>
          <select id="demo-profile" value={demo} onChange={(e) => setDemo(e.target.value as ProfileId)} className="rounded-xl border border-beige px-3 py-3">
            {PROFILE_IDS.map((p) => <option key={p} value={p}>{PROFILES[p].label}</option>)}
          </select>
          <button onClick={() => replace(buildDemo(demo, today()))} className="rounded-xl border border-terre px-4 py-3 text-terre">Charger la démonstration</button>
        </div>
        <p className="mt-4 text-sm">Vous avez une sauvegarde ? <Link href="/pro/donnees" className="text-agri underline">Importer mes données</Link></p>
      </section>
    </div>
  );
}
