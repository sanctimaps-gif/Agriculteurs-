# Modules d'extension

Douze modules complètent les rubriques d'AgriTerre. Le tableau suit les statuts du cahier des charges ; il est repris sur la page `/statut` (lot 12). Un module n'est marqué « opérationnelle » que s'il fonctionne réellement et est couvert par des tests.

| # | Module | Page | Statut | Ce qui manque |
|---|---|---|---|---|
| 1 | En direct | `/en-direct` | partiellement opérationnelle | prix de marché : aucune source connectée (aucun prix affiché) ; actualités : flux à déclarer dans `NEWS_FEEDS` |
| 2 | Lab | `/lab`, `/lab/[slug]` | opérationnelle | météo réelle : archive Open-Meteo, partiellement opérationnelle |
| 3 | Simulateur | `/simulateur` | opérationnelle | — (données saisies par l'utilisateur, aucune valeur par défaut) |
| 4 | Vision | `/vision` | en attente config externe | `ANTHROPIC_API_KEY` sur un déploiement serveur |
| 5 | Observatoire | `/observatoire`, `/observatoire/[slug]` | partiellement opérationnelle | Banque mondiale connectée ; Agreste, Eurostat, FAOSTAT non connectés |
| 6 | Vidéothèque | `/videotheque` | partiellement opérationnelle | catalogue vide : vidéos à fournir dans `contenus/videotheque.json` |
| 7 | Débats | `/debats`, `/debats/[slug]` | partiellement opérationnelle | 2 dossiers en 18 parties ; positions à fournir (documents vérifiables) dans `contenus/debats-positions.json` |
| 8 | Calendrier | `/calendrier` | opérationnelle | échéances administratives à fournir dans `contenus/calendrier-echeances.json` |
| 9 | Territoires | `/territoires` | partiellement opérationnelle | lieux à fournir dans `contenus/territoires-lieux.json` ; contributions : en attente config externe (Supabase + modération) |
| 10 | Parcours | `/parcours` | opérationnelle | certificats : non délivrés (aucun organisme habilité) |
| 11 | Comparateur universel | `/comparateurs` | partiellement opérationnelle | pays, exploitations, systèmes, dossiers ; séries régionales non connectées |
| 12 | AgriTerre Assistant | `/assistant` | en attente config externe | `ANTHROPIC_API_KEY` ; sans clé, routage et passages documentaires seulement |
| T | Passerelles | — | opérationnelle | — |

## Éléments communs

Chaque module dispose d'une page principale, d'une navigation secondaire, d'une recherche ou de filtres, de pages de détail quand le contenu s'y prête, d'un assistant spécialisé (persona dédiée), de favoris ou d'un historique local et d'une aide contextuelle. Les données personnelles restent sur l'appareil (voir `DATA_DICTIONARY.md`).

## Passerelles entre modules

- Lab → bilan hydrique : la réserve utile calculée sur les sols est reprise.
- Lab, vidéos, fiches → Parcours : les étapes se valident par les visites, les quiz et les vidéos rattachées.
- Vision → Encyclopédie : les hypothèses renvoient vers les fiches cultures et élevage correspondantes.
- Exploitation → Calendrier : les interventions du registre local peuvent être ajoutées à l'export iCalendar.
- Observatoire ↔ Comparateur : chaque indicateur a sa page, comparable entre pays.
- Assistant → toutes les rubriques : l'orchestrateur mobilise les assistants concernés.

## Tests

| Module | Unitaires (`tests/unit/`) | Bout en bout (`tests/e2e/parcours.spec.ts`) |
|---|---|---|
| En direct | `alerts.test.ts` | page chargée |
| Lab | `lab.test.ts` | réserve utile reprise dans le bilan hydrique |
| Simulateur | `simulator.test.ts` | saisie et calcul de marge |
| Vision | `vision.test.ts` | indisponibilité signalée sans clé |
| Observatoire | `observatory.test.ts` | pages indicateurs |
| Vidéothèque | `videos.test.ts` | catalogue vide signalé |
| Débats | `debates.test.ts` | 18 parties, « À documenter » |
| Calendrier | `calendar.test.ts` | ajout d'événement |
| Territoires | `places.test.ts` | page chargée |
| Parcours | `learning.test.ts` | progression après visite |
| Comparateur | (données Banque mondiale) | page chargée |
| Assistant | `orchestrator.test.ts` | domaines identifiés |
