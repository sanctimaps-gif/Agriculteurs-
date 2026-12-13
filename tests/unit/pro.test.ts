/* eslint-disable prefer-const -- affectations par déstructuration ([ws, rec] = …) où ws est réaffecté */
import { describe, expect, it } from "vitest";
import { cleanDraft, COLLECTION_IDS, schemaFor } from "@/lib/pro/model";
import {
  createRecord, deleteRecord, emptyWorkspace, historyOf, list, parseWorkspace, purgeRecord, restoreRecord, revertChange,
  updateFarm, updateRecord, ValidationError,
} from "@/lib/pro/store";
import { mergeWorkspaces, resolveConflict, MergeError } from "@/lib/pro/merge";
import { can, ROLE_MATRIX } from "@/lib/pro/permissions";
import { activeModules, defaultWidgets, PROFILE_IDS } from "@/lib/pro/profiles";
import {
  annuity, campaignTotals, cropEconomics, fertilizerProductKgHa, harvestYield, headCount, irrigationTotals, m3ToMm, mmToM3,
  plotHistory, polygonAreaHa, productionBy, reviewRotation, seedingRateKgHa, stockLevels,
} from "@/lib/pro/calc";
import { computeProAlerts, nextOccurrence } from "@/lib/pro/alerts";
import { guessMapping, importCsv, importGeoJson, parseCsv, plotsToGeoJson, toCsv } from "@/lib/pro/io";
import { buildDemo } from "@/lib/pro/demo";
import { searchFarm } from "@/lib/pro/search";

let n = 0;
const ctx = (at = "2027-03-01T10:00:00.000Z") => ({ now: at, id: () => `id-${++n}`, author: "test" });
const TODAY = "2027-03-15";

describe("modèle et validation", () => {
  it("chaque collection a un schéma strict", () => {
    for (const c of COLLECTION_IDS) expect(() => schemaFor(c).parse({ __inconnu: 1 })).toThrow();
  });
  it("refuse une intervention sans date ni type, et des valeurs hors bornes", () => {
    const ws = emptyWorkspace();
    expect(() => createRecord(ws, "activities", { notes: "x" })).toThrow(ValidationError);
    expect(() => createRecord(ws, "soilAnalyses", { plotId: "p", sampledOn: "2027-01-01", nature: "mesure", ph: 15 })).toThrow(/maximum 14/);
  });
  it("nettoie les champs masqués et convertit les nombres saisis", () => {
    const d = cleanDraft("activities", { date: "2027-03-01", type: "maintenance", plotId: "p1", quantity: "12,5", product: "x" });
    expect(d.plotId).toBeUndefined(); // masqué pour une maintenance
    expect(d.quantity).toBeUndefined();
    const d2 = cleanDraft("activities", { date: "2027-03-01", type: "semis", quantity: "12,5" });
    expect(d2.quantity).toBe(12.5);
  });
});

describe("journal, versions et restauration", () => {
  it("trace création, modification, suppression, restauration — sans écraser l'historique", () => {
    let ws = emptyWorkspace();
    let rec;
    [ws, rec] = createRecord(ws, "plots", { name: "Les Hauts", areaHa: 4 }, ctx());
    ws = updateRecord(ws, "plots", rec.id, { areaHa: 4.2 }, ctx("2027-03-02T10:00:00.000Z"));
    ws = deleteRecord(ws, "plots", rec.id, ctx("2027-03-03T10:00:00.000Z"));
    expect(list(ws, "plots")).toHaveLength(0);
    ws = restoreRecord(ws, "plots", rec.id, ctx("2027-03-04T10:00:00.000Z"));
    expect(list(ws, "plots")[0].areaHa).toBe(4.2);
    const h = historyOf(ws, "plots", rec.id);
    expect(h.map((x) => x.action)).toEqual(["create", "update", "delete", "restore"]);
    expect(h[1].before?.areaHa).toBe(4);
    expect(h[1].after?.areaHa).toBe(4.2);
    expect(list(ws, "plots")[0].rev).toBe(4);
  });
  it("annule une modification en créant une nouvelle version", () => {
    let ws = emptyWorkspace();
    let rec;
    [ws, rec] = createRecord(ws, "plots", { name: "A", areaHa: 1, notes: "n" }, ctx());
    ws = updateRecord(ws, "plots", rec.id, { name: "B", notes: undefined }, ctx());
    const upd = ws.journal.at(-1)!;
    ws = revertChange(ws, upd.id, ctx());
    const p = list(ws, "plots")[0];
    expect(p.name).toBe("A");
    expect(p.notes).toBe("n");
    expect(ws.journal.find((j) => j.id === upd.id)?.revertedBy).toBeTruthy();
    expect(ws.journal.at(-1)?.origin).toBe("restauration");
    expect(() => revertChange(ws, upd.id)).toThrow(/déjà/);
  });
  it("la suppression définitive exige la corbeille et reste journalisée", () => {
    let ws = emptyWorkspace();
    let rec;
    [ws, rec] = createRecord(ws, "tasks", { title: "t", date: "2027-01-01", status: "a_faire" }, ctx());
    expect(() => purgeRecord(ws, "tasks", rec.id)).toThrow();
    ws = purgeRecord(deleteRecord(ws, "tasks", rec.id), "tasks", rec.id);
    expect(ws.data.tasks).toHaveLength(0);
    expect(ws.journal.at(-1)?.action).toBe("purge");
  });
  it("relit un fichier exporté et refuse un fichier altéré", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const back = parseWorkspace(JSON.parse(JSON.stringify(ws)));
    expect(list(back, "plots")).toHaveLength(3);
    const bad = JSON.parse(JSON.stringify(ws));
    bad.data.plots[0].areaHa = "beaucoup";
    expect(() => parseWorkspace(bad)).toThrow();
  });
});

describe("fusion entre appareils (synchronisation par fichier)", () => {
  const base = () => {
    let ws = emptyWorkspace();
    let p;
    [ws, p] = createRecord(ws, "plots", { name: "P", areaHa: 2 }, ctx("2027-03-01T00:00:00.000Z"));
    return { ws, id: p.id };
  };
  it("reprend les ajouts des deux côtés sans doublon", () => {
    const { ws } = base();
    const [a] = createRecord(ws, "tasks", { title: "téléphone", date: "2027-03-02", status: "a_faire" }, ctx("2027-03-02T00:00:00.000Z"));
    const [b] = createRecord(ws, "tasks", { title: "bureau", date: "2027-03-02", status: "a_faire" }, ctx("2027-03-02T01:00:00.000Z"));
    const r = mergeWorkspaces(a, b);
    expect(list(r.workspace, "tasks").map((t) => t.title).sort()).toEqual(["bureau", "téléphone"]);
    expect(r.conflicts).toHaveLength(0);
    const again = mergeWorkspaces(r.workspace, b);
    expect(list(again.workspace, "tasks")).toHaveLength(2);
    expect(again.workspace.journal.length).toBe(r.workspace.journal.length);
  });
  it("prend la version la plus récente quand une copie connaît l'autre", () => {
    const { ws, id } = base();
    const newer = updateRecord(ws, "plots", id, { areaHa: 3 }, ctx());
    expect(list(mergeWorkspaces(ws, newer).workspace, "plots")[0].areaHa).toBe(3);
    expect(list(mergeWorkspaces(newer, ws).workspace, "plots")[0].areaHa).toBe(3);
  });
  it("signale un conflit quand les deux copies ont modifié la même parcelle", () => {
    const { ws, id } = base();
    const a = updateRecord(ws, "plots", id, { areaHa: 3 }, ctx());
    const b = updateRecord(ws, "plots", id, { areaHa: 5 }, ctx());
    const r = mergeWorkspaces(a, b);
    expect(r.conflicts).toHaveLength(1);
    expect(list(r.workspace, "plots")[0].areaHa).toBe(3); // rien n'est choisi automatiquement
    const solved = resolveConflict(r.workspace, r.conflicts[0], "remote", "test", "2027-03-05T00:00:00.000Z", () => "x1");
    expect(list(solved, "plots")[0].areaHa).toBe(5);
    expect(solved.journal.at(-1)?.origin).toBe("fusion");
  });
  it("refuse de mélanger deux exploitations différentes", () => {
    expect(() => mergeWorkspaces(emptyWorkspace(), emptyWorkspace())).toThrow(MergeError);
  });
});

describe("permissions par rôle", () => {
  it("un salarié enregistre une intervention sans voir les finances", () => {
    expect(can("salarie", "ecrire", "interventions")).toBe(true);
    expect(can("salarie", "lire", "economie")).toBe(false);
    expect(can("comptable", "lire", "economie")).toBe(true);
    expect(can("comptable", "ecrire", "interventions")).toBe(false);
    expect(can("conseiller", "ecrire", "parcelles")).toBe(false);
  });
  it("seul le responsable gère ; l'écriture implique la lecture", () => {
    for (const [role, m] of Object.entries(ROLE_MATRIX)) {
      if (role !== "proprietaire") expect(m.gerer).toHaveLength(0);
      for (const c of m.ecrire) expect(m.lire).toContain(c);
    }
  });
});

describe("configuration selon le profil", () => {
  it("n'impose pas l'élevage à un maraîcher ni les cultures à un éleveur", () => {
    const mar = activeModules(["maraichage"]).map((m) => m.id);
    expect(mar).not.toContain("elevage");
    expect(mar).toContain("cultures");
    const elev = activeModules(["elevage"]).map((m) => m.id);
    expect(elev).toContain("elevage");
    expect(elev).not.toContain("cultures");
    expect(activeModules(["elevage"], { cultures: true }).map((m) => m.id)).toContain("cultures");
    expect(activeModules(["maraichage"], { stocks: false }).map((m) => m.id)).not.toContain("stocks");
  });
  it("adapte le tableau de bord", () => {
    expect(defaultWidgets(["elevage"])).toContain("elevage");
    expect(defaultWidgets(["elevage"])).not.toContain("cultures");
  });
});

describe("calculs", () => {
  it("surface d'un polygone (1 km × 1 km environ à l'équateur)", () => {
    const d = 1000 / 111319.49; // degrés pour 1 km à l'équateur
    expect(polygonAreaHa([[[0, 0], [d, 0], [d, d], [0, d], [0, 0]]])).toBeCloseTo(100, 0);
    const holed = polygonAreaHa([[[0, 0], [d, 0], [d, d], [0, d], [0, 0]], [[0.25 * d, 0.25 * d], [0.75 * d, 0.25 * d], [0.75 * d, 0.75 * d], [0.25 * d, 0.75 * d], [0.25 * d, 0.25 * d]]]);
    expect(holed).toBeCloseTo(75, 0);
  });
  it("outils agronomiques : semis, engrais, eau, annuité", () => {
    expect(seedingRateKgHa(250, 45)).toBeCloseTo(112.5);
    expect(seedingRateKgHa(250, 45, 0.9)).toBeCloseTo(125);
    expect(fertilizerProductKgHa(50, 27)).toBeCloseTo(185.19, 1);
    expect(mmToM3(25, 4)).toBe(1000);
    expect(m3ToMm(1000, 4)).toBe(25);
    expect(annuity(100000, 0, 10)).toBe(10000);
    expect(annuity(100000, 3, 10)).toBeCloseTo(11723.05, 1);
    expect(() => seedingRateKgHa(250, 0)).toThrow();
  });
  it("stocks : entrées, sorties, inventaire et seuil", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const lvl = stockLevels(ws)[0];
    expect(lvl.quantity).toBe(50);
    expect(lvl.low).toBe(true);
    const [ws2] = createRecord(ws, "movements", { itemId: lvl.item.id, date: TODAY, kind: "inventaire", quantity: 40 });
    expect(stockLevels(ws2)[0].quantity).toBe(40);
    expect(stockLevels(ws2)[0].countedAt).toBe(TODAY);
  });
  it("rendement : calculé seulement si la surface est connue, nature conservée", () => {
    let ws = emptyWorkspace();
    let p, h1, h2;
    [ws, p] = createRecord(ws, "plots", { name: "P" });
    [ws, h1] = createRecord(ws, "harvests", { date: TODAY, plotId: p.id, quantity: 30, unit: "t", nature: "mesure" });
    expect(harvestYield(ws, h1).missing).toBeTruthy();
    [ws, h2] = createRecord(ws, "harvests", { date: TODAY, plotId: p.id, quantity: 30, unit: "t", nature: "estime", areaHa: 4 });
    expect(harvestYield(ws, h2)).toMatchObject({ yieldPerHa: 7.5, unit: "t/ha", nature: "estime" });
    expect(productionBy(ws, () => "tout").tout).toEqual({ mesure: 30, estime: 30 });
  });
  it("économie : marge réelle séparée des estimations, coût à l'hectare", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const [e] = cropEconomics(ws).filter((x) => x.expenses.reel > 0);
    expect(e.expenses.reel).toBe(1000);
    expect(e.marginReal).toBe(-1000);
    expect(e.costPerHaReal).toBeGreaterThan(0);
    const t = campaignTotals(ws, ws.data.campaigns[1].id);
    expect(t.expenses).toEqual({ reel: 1000, estime: 0, prevision: 500 });
  });
  it("effectif : animaux enregistrés, sinon effectif déclaré", () => {
    let ws = buildDemo("elevage", TODAY);
    const g = ws.data.groups[0];
    expect(headCount(ws, g.id)).toEqual({ count: 30, source: "declare" });
    [ws] = createRecord(ws, "animals", { identifier: "FR001", groupId: g.id, status: "present" });
    [ws] = createRecord(ws, "animals", { identifier: "FR002", groupId: g.id, status: "sorti" });
    expect(headCount(ws, g.id)).toEqual({ count: 1, source: "animaux" });
  });
  it("irrigation : volume, compteur, lame × surface (signalée)", () => {
    let ws = emptyWorkspace();
    let p;
    [ws, p] = createRecord(ws, "plots", { name: "P", areaHa: 2 });
    [ws] = createRecord(ws, "irrigation", { date: TODAY, volumeM3: 100 });
    [ws] = createRecord(ws, "irrigation", { date: TODAY, meterStart: 10, meterEnd: 60 });
    [ws] = createRecord(ws, "irrigation", { date: TODAY, plotId: p.id, depthMm: 20 });
    [ws] = createRecord(ws, "irrigation", { date: TODAY, depthMm: 20 });
    expect(irrigationTotals(ws)).toEqual({ volumeM3: 550, estimatedFromDepth: 400, records: 4, missingArea: 1 });
  });
  it("rotation : retours, cultures consécutives, légumineuses", () => {
    const r = reviewRotation(["Blé tendre", "blé tendre", "Colza", "Pois", "Blé tendre"]);
    expect(r).toMatchObject({ years: 5, distinctCrops: 3, legumes: 1 });
    expect(r.consecutive).toEqual([{ crop: "blé tendre", from: 1 }]);
    expect(r.repeats[0]).toEqual({ crop: "blé tendre", years: [1, 2, 5] });
  });
  it("historique parcellaire par campagne", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const h = plotHistory(ws, ws.data.plots[0].id);
    expect(h.map((x) => x.crop.species)).toEqual(["colza", "blé tendre"]);
  });
});

describe("alertes", () => {
  it("tâches en retard, stock faible, maintenance proche — sans fausse alerte", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const kinds = computeProAlerts(ws, TODAY).map((a) => a.kind);
    expect(kinds).toContain("tache_retard");
    expect(kinds).toContain("stock_faible");
    expect(kinds).toContain("maintenance");
    expect(kinds).not.toContain("sauvegarde"); // démonstration
    expect(computeProAlerts(emptyWorkspace(), TODAY)).toEqual([]);
    expect(computeProAlerts(ws, TODAY, { disabled: ["stock_faible"] }).map((a) => a.kind)).not.toContain("stock_faible");
  });
  it("tâches récurrentes", () => {
    expect(nextOccurrence("2027-01-31", "mensuelle")).toBe("2027-03-03");
    expect(nextOccurrence("2027-01-01", "hebdo")).toBe("2027-01-08");
    expect(nextOccurrence("2027-01-01", "aucune")).toBeUndefined();
  });
});

describe("import et export", () => {
  it("CSV : export lisible puis réimport avec correspondance des colonnes", () => {
    const ws = buildDemo("maraichage", TODAY);
    const csv = toCsv(ws, "plots");
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv).toContain("Surface (ha)");
    const rows = parseCsv("Nom;Surface (ha);Type d'unité\nPlanche 9;0,05;Planche\n;1;Parcelle\n");
    const map = guessMapping("plots", rows[0]);
    const r = importCsv(emptyWorkspace(), "plots", rows, map);
    expect(r.imported).toBe(1);
    expect(r.errors[0].line).toBe(3);
    const p = list(r.workspace, "plots")[0];
    expect(p).toMatchObject({ name: "Planche 9", areaHa: 0.05, kind: "planche", origin: "import" });
  });
  it("CSV : guillemets et retours à la ligne", () => {
    expect(parseCsv('a,b\n"x, y","ligne 1\nligne 2"\n')).toEqual([["a", "b"], ["x, y", "ligne 1\nligne 2"]]);
  });
  it("GeoJSON : import avec surface calculée, refus des coordonnées projetées", () => {
    const fc = {
      type: "FeatureCollection",
      features: [
        { type: "Feature", properties: { nom: "Champ" }, geometry: { type: "Polygon", coordinates: [[[2, 46], [2.01, 46], [2.01, 46.01], [2, 46.01], [2, 46]]] } },
        { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[650000, 6860000], [650100, 6860000], [650100, 6860100], [650000, 6860000]]] } },
        { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [2, 46] } },
      ],
    };
    const r = importGeoJson(emptyWorkspace(), fc);
    expect(r.imported).toBe(1);
    expect(r.errors).toHaveLength(2);
    const p = list(r.workspace, "plots")[0];
    expect(p.name).toBe("Champ");
    expect(Number(p.areaHa)).toBeGreaterThan(80);
    expect(Number(p.areaHa)).toBeLessThan(90);
    const out = plotsToGeoJson(r.workspace);
    expect(out.features[0].properties.avertissement).toMatch(/juridique/);
  });
});

describe("scénarios représentatifs (démonstrations fictives)", () => {
  it.each(PROFILE_IDS)("%s : exploitation complète, marquée fictive", (profile) => {
    const ws = buildDemo(profile, TODAY);
    expect(ws.demo).toBe(profile);
    expect(ws.farm?.name).toMatch(/démonstration.*fictive/);
    for (const c of COLLECTION_IDS) for (const r of ws.data[c]) expect(r.origin).toBe("demo");
    expect(list(ws, "plots").length).toBeGreaterThan(0);
    expect(() => parseWorkspace(JSON.parse(JSON.stringify(ws)))).not.toThrow();
  });
  it("changement de campagne sans écraser la précédente", () => {
    let ws = buildDemo("viticulture", TODAY);
    const before = list(ws, "crops").length;
    [ws] = createRecord(ws, "campaigns", { name: "Campagne suivante", start: "2027-09-01", end: "2028-08-31" });
    expect(list(ws, "crops")).toHaveLength(before);
    expect(list(ws, "campaigns")).toHaveLength(3);
  });
  it("recherche dans les données de l'exploitation", () => {
    const ws = buildDemo("grandes_cultures", TODAY);
    const hits = searchFarm(ws, "colza");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.text.toLowerCase().includes("colza"))).toBe(true);
    expect(searchFarm(ws, "colza", { categories: ["economie"] })).toHaveLength(0);
  });
  it("fiche exploitation validée", () => {
    expect(() => updateFarm(emptyWorkspace(), { name: "", profiles: [], mode: "bio" })).toThrow();
  });
});

import { createWithLinks, updateWithLinks } from "@/lib/pro/links";
describe("liens entre modules (pas de double saisie)", () => {
  it("une intervention liée au stock crée la sortie, une récolte l'entrée", () => {
    let ws = emptyWorkspace();
    let item, p;
    [ws, item] = createRecord(ws, "inventory", { name: "Semence", category: "semence", unit: "kg" });
    [ws, p] = createRecord(ws, "plots", { name: "P", areaHa: 1 });
    [ws] = createRecord(ws, "movements", { itemId: item.id, date: "2027-01-01", kind: "entree", quantity: 300 });
    [ws] = createWithLinks(ws, "activities", { date: "2027-02-01", type: "semis", plotId: p.id, itemId: item.id, quantity: 120, unit: "kg" });
    expect(stockLevels(ws)[0].quantity).toBe(180);
    expect(list(ws, "movements").at(-1)?.origin).toBe("automatique");
    [ws] = createWithLinks(ws, "harvests", { date: "2027-07-01", plotId: p.id, quantity: 20, unit: "kg", nature: "mesure", itemId: item.id });
    expect(stockLevels(ws)[0].quantity).toBe(200);
  });
  it("une tâche récurrente faite crée la suivante, sans marquer la suivante comme faite", () => {
    let ws = emptyWorkspace();
    let t;
    [ws, t] = createRecord(ws, "tasks", { title: "Relevé compteur", date: "2027-03-01", status: "a_faire", recurrence: "mensuelle" });
    ws = updateWithLinks(ws, "tasks", t.id, { status: "faite", doneDate: "2027-03-02" });
    const tasks = list(ws, "tasks");
    expect(tasks).toHaveLength(2);
    expect(tasks[1]).toMatchObject({ date: "2027-04-01", status: "a_faire" });
    ws = updateWithLinks(ws, "tasks", t.id, { notes: "ok" });
    expect(list(ws, "tasks")).toHaveLength(2);
  });
});
