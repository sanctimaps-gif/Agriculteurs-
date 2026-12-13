"use client";

import Link from "next/link";
import { useState } from "react";
import { MODULES, PROFILES, PROFILE_IDS, activeModules, type ProfileId } from "@/lib/pro/profiles";
import { ROLE_LABELS, ROLE_MATRIX, type Role } from "@/lib/pro/permissions";
import { CATEGORY_LABELS, recordLabel, type Category } from "@/lib/pro/model";
import { list, updateFarm, type FarmInfo } from "@/lib/pro/store";
import { currentCampaign, fertilizerProductKgHa, mmToM3, plotHistory, reviewRotation, round, seedingRateKgHa } from "@/lib/pro/calc";
import { CROP_CALENDARS, MONTHS } from "@/lib/calendar/calendar";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { EntityManager } from "./EntityManager";
import { ModuleHeader } from "./ModuleHeader";

const inp = "w-full rounded-xl border border-beige px-3 py-3";

function FarmCard() {
  const { ws, apply } = useWorkspace();
  const f = ws.farm!;
  const [d, setD] = useState<FarmInfo>(f);
  const [msg, setMsg] = useState<string | null>(null);
  const num = (v: string) => (v.trim() === "" ? undefined : Number(v.replace(",", ".")));
  return (
    <section className="rounded-2xl border border-beige bg-white p-5" aria-label="Fiche de l'exploitation">
      <h2 className="text-xl font-semibold">Fiche de l’exploitation</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Nom *<input className={inp} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></label>
        <label className="text-sm font-medium">Mode de production
          <select className={inp} value={d.mode} onChange={(e) => setD({ ...d, mode: e.target.value as FarmInfo["mode"] })}><option value="conventionnel">Conventionnel</option><option value="conversion">En conversion</option><option value="bio">Biologique</option><option value="mixte">Mixte</option></select>
        </label>
        <fieldset className="sm:col-span-2"><legend className="text-sm font-medium">Types de production *</legend>
          <div className="mt-1 flex flex-wrap gap-2">{PROFILE_IDS.map((p) => (
            <label key={p} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${d.profiles.includes(p) ? "border-agri bg-vert-clair" : "border-beige"}`}>
              <input type="checkbox" checked={d.profiles.includes(p)} onChange={(e) => setD({ ...d, profiles: e.target.checked ? [...d.profiles, p] : d.profiles.filter((x) => x !== p) as ProfileId[] })} /> {PROFILES[p].label}
            </label>))}
          </div>
        </fieldset>
        <label className="text-sm font-medium">Adresse <span className="font-normal text-ardoise/60">facultatif</span><input className={inp} value={d.address ?? ""} onChange={(e) => setD({ ...d, address: e.target.value || undefined })} /></label>
        <label className="text-sm font-medium">Surface agricole (ha) <span className="font-normal text-ardoise/60">facultatif</span><input inputMode="decimal" className={inp} value={d.sauHa ?? ""} onChange={(e) => setD({ ...d, sauHa: num(e.target.value) })} /></label>
        <label className="text-sm font-medium">Latitude <span className="font-normal text-ardoise/60">facultatif (météo)</span><input inputMode="decimal" className={inp} value={d.lat ?? ""} onChange={(e) => setD({ ...d, lat: num(e.target.value) })} /></label>
        <label className="text-sm font-medium">Longitude<input inputMode="decimal" className={inp} value={d.lon ?? ""} onChange={(e) => setD({ ...d, lon: num(e.target.value) })} /></label>
        <label className="text-sm font-medium">Forme juridique <span className="font-normal text-ardoise/60">facultatif</span><input className={inp} value={d.legalForm ?? ""} onChange={(e) => setD({ ...d, legalForm: e.target.value || undefined })} /></label>
        <label className="text-sm font-medium">Orientation technico-économique <span className="font-normal text-ardoise/60">facultatif</span><input className={inp} value={d.otex ?? ""} onChange={(e) => setD({ ...d, otex: e.target.value || undefined })} /></label>
        <label className="text-sm font-medium">Date de création <span className="font-normal text-ardoise/60">facultatif</span><input type="date" className={inp} value={d.createdOn ?? ""} onChange={(e) => setD({ ...d, createdOn: e.target.value || undefined })} /></label>
      </div>
      <button className="mt-4 rounded-xl bg-foret px-5 py-3 text-white" onClick={() => {
        if (typeof d.lat === "number" !== (typeof d.lon === "number")) { setMsg("Indiquez la latitude et la longitude ensemble."); return; }
        setMsg(apply((w, ctx) => updateFarm(w, d, ctx)) ?? "Fiche enregistrée (version précédente conservée dans le journal).");
      }}>Enregistrer la fiche</button>
      {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
      <p className="mt-2 text-xs text-ardoise/60">La position sert uniquement à la météo : elle reste sur l’appareil et n’est transmise au fournisseur météo qu’arrondie à 0,01° (~1 km).</p>
    </section>
  );
}

function Configuration() {
  const { ws, apply } = useWorkspace();
  const active = new Set(activeModules(ws.farm?.profiles ?? [], ws.settings.modules).map((m) => m.id));
  return (
    <section className="rounded-2xl border border-beige bg-white p-5" aria-label="Configuration des modules">
      <h2 className="text-xl font-semibold">Modules affichés et mode d’interface</h2>
      <p className="mt-1 text-sm text-ardoise/80">Proposés selon vos types de production ; vous pouvez en ajouter ou en retirer à tout moment.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {MODULES.filter((m) => !["tableau", "exploitation", "donnees"].includes(m.id)).map((m) => (
          <label key={m.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={active.has(m.id)} onChange={(e) => apply((w) => ({ ...w, settings: { ...w.settings, modules: { ...w.settings.modules, [m.id]: e.target.checked } } }))} /> {m.label}
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="radio" name="ui" checked={ws.settings.uiMode === "simple"} onChange={() => apply((w) => ({ ...w, settings: { ...w.settings, uiMode: "simple" } }))} /> Mode simplifié (formulaires courts)</label>
        <label className="flex items-center gap-2"><input type="radio" name="ui" checked={ws.settings.uiMode === "avance"} onChange={() => apply((w) => ({ ...w, settings: { ...w.settings, uiMode: "avance" } }))} /> Mode avancé (tous les champs)</label>
      </div>
    </section>
  );
}

function Roles() {
  const { ws, apply } = useWorkspace();
  const cats = Object.keys(CATEGORY_LABELS) as Category[];
  return (
    <section className="rounded-2xl border border-beige bg-white p-5" aria-label="Droits par rôle">
      <h2 className="text-xl font-semibold">Droits par rôle</h2>
      <p className="mt-1 text-sm text-ardoise/80">Lecture (L), écriture (É), export (X). Tant qu’aucun compte n’est configuré, tout reste sur cet appareil : ce tableau prépare les invitations et sert de référence aux règles de la base de données (appliquées par Supabase une fois configuré). Vous pouvez prévisualiser la vue d’un membre :</p>
      <label className="mt-2 block text-sm">Prévisualiser comme
        <select className="ml-2 rounded-xl border border-beige px-3 py-2" value={ws.settings.currentMember ?? ""} onChange={(e) => apply((w) => ({ ...w, settings: { ...w.settings, currentMember: e.target.value || undefined } }))}>
          <option value="">moi (tous les droits)</option>
          {list(ws, "members").map((m) => <option key={m.id} value={m.id}>{recordLabel("members", m)} ({ROLE_LABELS[m.role as Role]})</option>)}
        </select>
      </label>
      <div className="mt-3 overflow-x-auto">
        <table className="text-xs">
          <caption className="sr-only">Matrice des droits</caption>
          <thead><tr><th className="p-1 text-left">Rôle</th>{cats.map((c) => <th key={c} className="p-1 text-left font-normal">{CATEGORY_LABELS[c]}</th>)}</tr></thead>
          <tbody>{(Object.keys(ROLE_MATRIX) as Role[]).map((r) => (
            <tr key={r} className="border-t border-beige"><th className="p-1 text-left">{ROLE_LABELS[r]}</th>
              {cats.map((c) => { const m = ROLE_MATRIX[r]; const s = [m.lire.includes(c) && "L", m.ecrire.includes(c) && "É", m.exporter.includes(c) && "X"].filter(Boolean).join(" "); return <td key={c} className={`p-1 ${s ? "" : "text-ardoise/30"}`}>{s || "—"}</td>; })}
            </tr>))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-ardoise/60">Invitations par courriel : en attente de configuration externe (comptes Supabase).</p>
    </section>
  );
}

export function ExploitationPage() {
  return (
    <>
      <ModuleHeader title="Mon exploitation" intro="Fiche centrale, organisation en sites et unités, membres et droits, configuration des modules."
        help={<><p>Ne remplissez que ce qui vous est utile : seuls le nom et les types de production sont obligatoires.</p><p>Chaque modification est conservée dans le journal (onglet Données) et peut être annulée.</p></>} />
      <div className="space-y-6">
        <FarmCard />
        <Configuration />
        <EntityManager collection="sites" title="Sites, bâtiments et unités" columns={["kind"]} filters={["kind"]} />
        <EntityManager collection="members" title="Membres de l'exploitation" columns={["role", "active"]} filters={["role"]} defaults={{ active: true }} />
        <Roles />
      </div>
    </>
  );
}

function CropCalendarHint() {
  const { ws } = useWorkspace();
  const camp = currentCampaign(ws, today());
  const species = [...new Set(list(ws, "crops").filter((c) => !camp || c.campaignId === camp.id).map((c) => String(c.species).toLowerCase()))];
  const matches = CROP_CALENDARS.filter((cal) => species.some((s) => cal.name.toLowerCase().includes(s) || s.includes(cal.slug.replace(/-/g, " "))));
  if (!matches.length) return null;
  return (
    <section className="rounded-2xl border border-beige bg-white p-5" aria-label="Calendrier cultural indicatif">
      <h2 className="text-xl font-semibold">Calendrier cultural indicatif de vos cultures</h2>
      <p className="mt-1 text-sm text-ardoise/80">Périodes transcrites des fiches AgriTerre, variables selon la région, l’année et la variété : un repère, pas une prescription.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="text-xs">
          <thead><tr><th className="p-1 text-left">Culture</th>{MONTHS.map((m) => <th key={m} className="p-1 font-normal">{m}</th>)}</tr></thead>
          <tbody>{matches.map((cal) => (
            <tr key={cal.name} className="border-t border-beige"><th className="p-1 text-left font-normal">{cal.name} <span className="text-ardoise/50">({cal.territory})</span></th>
              {MONTHS.map((_, i) => { const ph = cal.phases.filter((p) => p.months.includes(i + 1)); return <td key={i} className="p-1 text-center" title={ph.map((p) => p.label).join(", ")}>{ph.map((p) => p.label[0]).join("")}</td>; })}
            </tr>))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-ardoise/60">Lettres : initiale de la phase (S = semis, R = récolte, F/É = floraison/épiaison…). Détails dans le <Link href="/calendrier" className="underline">calendrier agricole</Link>.</p>
    </section>
  );
}

function Rotations() {
  const { ws } = useWorkspace();
  const scenarios = list(ws, "rotations");
  return (
    <div className="space-y-4">
      <EntityManager collection="rotations" title="Scénarios de rotation" columns={["plotId", "sequence"]} emptyText="Aucun scénario : créez-en deux pour les comparer." />
      {scenarios.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {scenarios.map((s) => {
            const past = s.plotId ? plotHistory(ws, String(s.plotId)).map((h) => String(h.crop.species)) : [];
            const seq = [...past, ...((s.sequence as string[]) ?? [])];
            const r = reviewRotation(seq);
            return (
              <article key={s.id} className="rounded-2xl border border-beige bg-white p-4 text-sm">
                <h3 className="font-semibold">{String(s.name)}</h3>
                {past.length > 0 && <p className="text-xs text-ardoise/70">Inclut l’historique enregistré de la parcelle : {past.join(" → ")}</p>}
                <p className="mt-1">{seq.join(" → ")}</p>
                <ul className="mt-2 list-disc pl-5">
                  <li>{r.distinctCrops} culture(s) différente(s) sur {r.years} an(s)</li>
                  <li>{r.legumes} année(s) de légumineuse, {r.covers} couvert(s) mentionné(s)</li>
                  {r.consecutive.map((c, i) => <li key={i} className="text-terre">{c.crop} deux années de suite (années {c.from} et {c.from + 1}) : point à examiner (maladies, ravageurs, adventices)</li>)}
                  {r.repeats.filter((x) => !r.consecutive.some((c) => c.crop === x.crop)).map((x) => <li key={x.crop}>{x.crop} revient les années {x.years.join(", ")}</li>)}
                </ul>
                <p className="mt-2 text-xs text-ardoise/60">Lecture automatique de la succession, pas un avis agronomique : les délais de retour dépendent de la culture, du sol et de la pression sanitaire. Demandez l’avis d’AgriCultures ou d’un conseiller.</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CulturesPage() {
  const { ws } = useWorkspace();
  const camp = currentCampaign(ws, today());
  return (
    <>
      <ModuleHeader title="Cultures et campagnes" intro="Une campagne par année ou par période ; les campagnes précédentes sont conservées telles quelles."
        help={<><p>Créez la campagne, puis une culture par parcelle. La surface reprend celle de la parcelle si vous la laissez vide.</p><p>L’objectif de production est un chiffre prévisionnel : il n’est jamais présenté comme un résultat.</p></>} />
      <div className="space-y-8">
        <EntityManager collection="campaigns" title="Campagnes" columns={["start", "end"]} sort={(a, b) => String(b.start).localeCompare(String(a.start))} />
        <EntityManager collection="crops" title="Cultures" columns={["plotId", "campaignId", "status", "areaHa", "sowingDate"]} filters={["campaignId", "plotId", "status"]} defaults={camp ? { campaignId: camp.id, status: "en_place" } : { status: "en_place" }} sort={(a, b) => String(a.species).localeCompare(String(b.species))} />
        <CropCalendarHint />
        <Rotations />
        <EntityManager collection="observations" title="Observations de cultures" columns={["category", "plotId", "severity"]} filters={["category", "plotId"]} />
      </div>
    </>
  );
}

export function InterventionsPage() {
  return (
    <>
      <ModuleHeader title="Carnet d'interventions" intro="Toutes les opérations réalisées, filtrables par parcelle, type, opérateur ; saisie rapide, modèles et duplication."
        help={<><p>Le bouton « Intervention » en bas de l’écran ouvre une saisie courte, disponible hors connexion. Dupliquez une intervention pour la répéter sur une autre parcelle.</p><p>Choisir un article du stock enregistre la sortie correspondante. Ce carnet n’est pas présenté comme un registre phytopharmaceutique officiellement conforme : vérifiez les mentions exigées par la réglementation applicable.</p></>} />
      <div className="space-y-8">
        <EntityManager collection="activities" title="Interventions réalisées" columns={["type", "plotId", "product", "quantity", "unit", "operator"]} filters={["type", "plotId", "operator", "equipmentId"]} />
        <EntityManager collection="templates" title="Modèles d'intervention" columns={["type", "product", "quantity", "unit"]} emptyText="Créez un modèle pour vos opérations répétitives : il préremplit la saisie rapide." />
      </div>
    </>
  );
}

function AgroTools() {
  const [g, setG] = useState({ d: "250", tgw: "45", em: "90" });
  const [f, setF] = useState({ u: "50", t: "27" });
  const [w, setW] = useState({ mm: "20", ha: "1" });
  const n = (s: string) => Number(s.replace(",", "."));
  let seed: string, fert: string;
  try { seed = `${round(seedingRateKgHa(n(g.d), n(g.tgw), n(g.em) / 100), 1)} kg/ha`; } catch { seed = "paramètres hors bornes"; }
  try { fert = `${round(fertilizerProductKgHa(n(f.u), n(f.t)), 1)} kg/ha de produit`; } catch { fert = "paramètres hors bornes"; }
  const box = "rounded-2xl border border-beige bg-white p-4 text-sm";
  const ni = "w-24 rounded-lg border border-beige px-2 py-2";
  return (
    <section aria-label="Outils agronomiques" className="grid gap-4 md:grid-cols-3">
      <div className={box}>
        <h3 className="font-semibold">Dose de semis</h3>
        <label className="mt-2 block">Densité visée <input className={ni} value={g.d} onChange={(e) => setG({ ...g, d: e.target.value })} /> grains/m²</label>
        <label className="mt-1 block">PMG <input className={ni} value={g.tgw} onChange={(e) => setG({ ...g, tgw: e.target.value })} /> g</label>
        <label className="mt-1 block">Levée attendue <input className={ni} value={g.em} onChange={(e) => setG({ ...g, em: e.target.value })} /> %</label>
        <p className="mt-2 text-lg font-semibold">{seed}</p>
        <p className="text-xs text-ardoise/70">Formule : densité × PMG ÷ 100 ÷ taux de levée. Hypothèse : le taux de levée saisi ; il varie selon le lit de semence et la météo.</p>
      </div>
      <div className={box}>
        <h3 className="font-semibold">Quantité d’engrais</h3>
        <label className="mt-2 block">Apport visé <input className={ni} value={f.u} onChange={(e) => setF({ ...f, u: e.target.value })} /> unités/ha</label>
        <label className="mt-1 block">Teneur <input className={ni} value={f.t} onChange={(e) => setF({ ...f, t: e.target.value })} /> %</label>
        <p className="mt-2 text-lg font-semibold">{fert}</p>
        <p className="text-xs text-ardoise/70">Formule : unités ÷ (teneur ÷ 100). Calcul arithmétique : il ne détermine pas la dose à apporter, qui relève du raisonnement de fertilisation et de la réglementation locale.</p>
      </div>
      <div className={box}>
        <h3 className="font-semibold">Lame d’eau et volume</h3>
        <label className="mt-2 block">Lame <input className={ni} value={w.mm} onChange={(e) => setW({ ...w, mm: e.target.value })} /> mm</label>
        <label className="mt-1 block">Surface <input className={ni} value={w.ha} onChange={(e) => setW({ ...w, ha: e.target.value })} /> ha</label>
        <p className="mt-2 text-lg font-semibold">{round(mmToM3(n(w.mm), n(w.ha)), 1)} m³</p>
        <p className="text-xs text-ardoise/70">1 mm sur 1 ha = 10 m³ (conversion exacte).</p>
      </div>
    </section>
  );
}

function SoilComparison() {
  const { ws } = useWorkspace();
  const [plot, setPlot] = useState("");
  const rows = list(ws, "soilAnalyses").filter((a) => !plot || a.plotId === plot).sort((a, b) => String(a.sampledOn).localeCompare(String(b.sampledOn)));
  if (!list(ws, "soilAnalyses").length) return null;
  const keys: [string, string][] = [["ph", "pH"], ["omPct", "MO %"], ["cec", "CEC"], ["p2o5", "P₂O₅"], ["k2o", "K₂O"], ["mgo", "MgO"], ["limestonePct", "Calcaire %"]];
  return (
    <section className="rounded-2xl border border-beige bg-white p-4" aria-label="Comparaison des analyses">
      <div className="flex flex-wrap items-center gap-2"><h2 className="mr-auto text-xl font-semibold">Comparer les analyses</h2>
        <select aria-label="Parcelle" value={plot} onChange={(e) => setPlot(e.target.value)} className="rounded-xl border border-beige px-3 py-2 text-sm"><option value="">Toutes les parcelles</option>{list(ws, "plots").map((p) => <option key={p.id} value={p.id}>{String(p.name)}</option>)}</select>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-ardoise/60"><th className="p-1">Date</th><th className="p-1">Parcelle</th><th className="p-1">Nature</th><th className="p-1">Laboratoire</th>{keys.map(([, l]) => <th key={l} className="p-1">{l}</th>)}</tr></thead>
          <tbody>{rows.map((a) => (
            <tr key={a.id} className="border-t border-beige"><td className="p-1">{String(a.sampledOn)}</td><td className="p-1">{recordLabel("plots", ws.data.plots.find((p) => p.id === a.plotId))}</td><td className="p-1">{a.nature === "mesure" ? "mesure" : <span className="text-terre">estimation</span>}</td><td className="p-1">{String(a.laboratory ?? "—")}</td>{keys.map(([k]) => <td key={k} className="p-1">{a[k] === undefined ? "—" : String(a[k])}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-ardoise/60">Comparez seulement des analyses aux méthodes identiques (voir « Méthodes et unités du laboratoire ») : une méthode d’extraction différente change les valeurs.</p>
    </section>
  );
}

export function SolsPage() {
  return (
    <>
      <ModuleHeader title="Sols et agronomie" intro="Analyses de sol par parcelle, historique et comparaison, outils de calcul avec leurs formules."
        help={<><p>Recopiez les valeurs du rapport du laboratoire et joignez le rapport dans Documents. Une estimation doit être saisie comme telle : elle n’est jamais affichée comme une mesure.</p><p>Pour comprendre la texture et la réserve utile, voir le <Link href="/lab/texture-du-sol" className="underline">laboratoire des sols</Link>.</p></>} />
      <div className="space-y-8">
        <EntityManager collection="soilAnalyses" title="Analyses de sol" columns={["plotId", "nature", "laboratory", "ph", "omPct"]} filters={["plotId", "nature"]} defaults={{ nature: "mesure" }} />
        <SoilComparison />
        <AgroTools />
      </div>
    </>
  );
}

