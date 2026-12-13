import type { CollectionId } from "./model";
import { createRecord, emptyWorkspace, updateFarm, type Workspace } from "./store";
import { addDays } from "./alerts";
import { PROFILES, defaultWidgets, type ProfileId } from "./profiles";
import { polygonAreaHa, round, type LngLat } from "./calc";

/**
 * Exploitations de DÉMONSTRATION. Toutes les valeurs sont FICTIVES : elles servent à découvrir
 * l'outil et aux tests. Elles ne décrivent aucune exploitation réelle et ne constituent pas
 * des références techniques (rendements, prix, doses). L'interface affiche un bandeau
 * « Démonstration — données fictives » tant qu'une démonstration est chargée.
 */

function square(lon: number, lat: number, dLon: number, dLat: number): LngLat[][] {
  return [[[lon, lat], [lon + dLon, lat], [lon + dLon, lat + dLat], [lon, lat + dLat], [lon, lat]]];
}

export function buildDemo(profile: ProfileId, today = new Date().toISOString().slice(0, 10)): Workspace {
  let ws = emptyWorkspace();
  const ctx = { origin: "demo" as const, author: "démonstration", now: `${today}T08:00:00.000Z` };
  const add = (c: CollectionId, f: Record<string, unknown>) => {
    const [w, r] = createRecord(ws, c, f, ctx);
    ws = w;
    return r.id;
  };
  const y = Number(today.slice(0, 4));
  ws = updateFarm(ws, {
    name: `Exploitation de démonstration — ${PROFILES[profile].label} (fictive)`,
    profiles: [profile],
    mode: profile === "maraichage" ? "bio" : "conventionnel",
    notes: "Données fictives de démonstration : aucune valeur ne décrit une exploitation réelle.",
  }, ctx);
  add("members", { name: "Responsable (démo)", role: "proprietaire", active: true });
  const salarie = add("members", { name: "Salarié (démo)", role: "salarie", active: true });
  const site = add("sites", { name: "Siège (démo)", kind: "siege" });
  const prev = add("campaigns", { name: `Campagne ${y - 1} (démo)`, start: `${y - 2}-09-01`, end: `${y - 1}-08-31` });
  const cur = add("campaigns", { name: `Campagne ${y} (démo)`, start: `${y - 1}-09-01`, end: `${y}-08-31` });
  const tractor = add("equipment", { name: "Tracteur (démo)", category: "tracteur", state: "bon", siteId: site });
  add("maintenance", { equipmentId: tractor, date: addDays(today, -170), kind: "entretien", cost: 0, nextDue: addDays(today, 5), notes: "Vidange (exemple fictif)" });

  const plots: string[] = [];
  const plotDefs: Record<ProfileId, [string, string, number][]> = {
    grandes_cultures: [["Parcelle A (démo)", "parcelle", 0.012], ["Parcelle B (démo)", "parcelle", 0.009], ["Parcelle C (démo)", "parcelle", 0.007]],
    elevage: [["Prairie du haut (démo)", "prairie", 0.01], ["Prairie du bas (démo)", "prairie", 0.008]],
    maraichage: [["Planche 1 (démo)", "planche", 0.0004], ["Planche 2 (démo)", "planche", 0.0004], ["Serre 1 (démo)", "serre", 0.0006]],
    arboriculture: [["Verger nord (démo)", "parcelle", 0.004], ["Verger sud (démo)", "parcelle", 0.003]],
    viticulture: [["Vigne du coteau (démo)", "parcelle", 0.004], ["Vigne du chemin (démo)", "parcelle", 0.003]],
    polyculture_elevage: [["Parcelle maïs (démo)", "parcelle", 0.009], ["Prairie temporaire (démo)", "prairie", 0.008]],
  };
  plotDefs[profile].forEach(([name, kind, d], i) => {
    const geometry = square(2.35 + i * 0.02, 46.5, d, d * 0.7);
    plots.push(add("plots", { name, kind, geometry, areaHa: round(polygonAreaHa(geometry), 2), siteId: site }));
  });

  const species: Record<ProfileId, [string, string]> = {
    grandes_cultures: ["blé tendre", "colza"], elevage: ["prairie permanente", "prairie permanente"],
    maraichage: ["tomate", "salade"], arboriculture: ["pommier", "poirier"], viticulture: ["vigne", "vigne"],
    polyculture_elevage: ["maïs fourrage", "prairie temporaire"],
  };
  const cropIds = plots.map((p, i) => {
    add("crops", { plotId: p, campaignId: prev, species: species[profile][(i + 1) % 2], status: "recoltee" });
    return add("crops", { plotId: p, campaignId: cur, species: species[profile][i % 2], status: "en_place", sowingDate: addDays(today, -120) });
  });

  add("activities", { date: addDays(today, -3), type: profile === "elevage" ? "entretien" : "observation", plotId: plots[0], cropId: cropIds[0], operator: salarie, notes: "Tour de plaine (exemple fictif)" });
  add("observations", { date: addDays(today, -3), category: "stade", plotId: plots[0], description: "Exemple d'observation fictive." });
  add("tasks", { title: "Exemple de tâche en retard (démo)", date: addDays(today, -2), status: "a_faire", priority: "haute", assignee: salarie });
  add("tasks", { title: "Exemple de tâche prévue (démo)", date: addDays(today, 4), status: "a_faire", priority: "normale" });
  add("templates", { name: "Tour de plaine", type: "observation" });

  const item = add("inventory", { name: "Article de démonstration", category: profile === "elevage" ? "aliment" : "semence", unit: "kg", minQty: 100 });
  add("movements", { itemId: item, date: addDays(today, -60), kind: "entree", quantity: 500 });
  add("movements", { itemId: item, date: addDays(today, -20), kind: "sortie", quantity: 450 });

  add("expenses", { date: addDays(today, -60), category: "semences", amount: 1000, nature: "reel", campaignId: cur, cropId: cropIds[0], notes: "Montant fictif" });
  add("expenses", { date: addDays(today, 30), category: "carburant", amount: 500, nature: "prevision", campaignId: cur, notes: "Prévision fictive" });

  if (profile === "elevage" || profile === "polyculture_elevage") {
    const g = add("groups", { name: "Lot de démonstration", species: "bovin", headCount: 30, production: profile === "elevage" ? "lait" : "viande", siteId: site });
    add("livestockEvents", { date: addDays(today, -10), type: "sante", groupId: g, notes: "Visite de suivi (exemple fictif)" });
  }
  ws = { ...ws, demo: profile, settings: { ...ws.settings, dashboards: [{ id: "principal", name: "Mon exploitation en un coup d'œil", widgets: defaultWidgets([profile]).map((id) => ({ id })) }] } };
  return ws;
}
