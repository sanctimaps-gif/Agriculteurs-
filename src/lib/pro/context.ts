import { COLLECTION_IDS, collection, type Category } from "./model";
import { list, type Workspace } from "./store";
import { recordText } from "./search";

/**
 * Extrait de données envoyé à un assistant : uniquement les catégories autorisées, sous forme
 * lisible, avec la date de dernière modification de chaque ligne. L'utilisateur voit cet extrait
 * exact avant l'envoi. Taille plafonnée : les lignes les plus récentes sont gardées.
 */
export function buildFarmContext(ws: Workspace, categories: Category[], maxChars = 60000): { text: string; truncated: boolean; rows: number } {
  const lines: string[] = [];
  if (categories.includes("exploitation") && ws.farm) {
    lines.push(`# Exploitation\n${ws.farm.name} · productions : ${ws.farm.profiles.join(", ")} · mode : ${ws.farm.mode}${ws.farm.sauHa ? ` · SAU déclarée ${ws.farm.sauHa} ha` : ""}${ws.demo ? " · DÉMONSTRATION, DONNÉES FICTIVES" : ""}`);
  }
  let rows = 0;
  for (const c of COLLECTION_IDS) {
    if (!categories.includes(collection(c).category)) continue;
    const rs = list(ws, c).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    if (!rs.length) continue;
    lines.push(`\n# ${collection(c).label} (${rs.length})`);
    for (const r of rs) {
      lines.push(`- ${recordText(ws, c, r)} · modifié le ${r.updatedAt.slice(0, 10)}${r.origin !== "saisie" ? ` · origine ${r.origin}` : ""}`);
      rows++;
    }
  }
  let text = lines.join("\n");
  let truncated = false;
  if (text.length > maxChars) { text = text.slice(0, maxChars) + "\n[… extrait tronqué : les données les plus anciennes ne sont pas incluses]"; truncated = true; }
  return { text, truncated, rows };
}
