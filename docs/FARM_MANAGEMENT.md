# AgriTerre Exploitation — espace professionnel de gestion

Adresse : `/pro`. Accès depuis le menu « Outils » et la page « Gestion d'exploitation ».

## Principes

1. **Saisie minimale** : formulaires générés à partir d'un dictionnaire de champs (`src/lib/pro/model.ts`) ; seuls les champs essentiels sont affichés en mode simple (« Plus de champs » pour le reste) ; date du jour, dernière parcelle et opérateur préremplis ; modèles d'intervention ; duplication ; dictée vocale du navigateur.
2. **Terrain d'abord** : barre de saisie rapide (Intervention, Observation, Tâche) en bas de l'écran sur mobile, enregistrement immédiat sur l'appareil avec ou sans réseau, état « hors connexion » affiché, photo depuis l'appareil (réduite à 1 600 px, sans données EXIF).
3. **Historique fiable** : chaque création, modification, suppression ou restauration est inscrite au journal (avant / après, date, auteur, origine : saisie, import, démonstration, modèle, duplication, fusion, restauration, automatique). Annuler une modification ajoute une nouvelle entrée ; rien n'est réécrit. Suppression = corbeille ; suppression définitive sur confirmation, avec trace au journal.
4. **Interopérabilité** : JSON complet documenté, CSV par type de données, GeoJSON pour les parcelles (voir [INTEGRATIONS.md](INTEGRATIONS.md)).
5. **Confidentialité dès la conception** : aucune donnée envoyée sans action de l'utilisateur ; assistants IA sans accès par défaut ; météo interrogée sur un point arrondi à ~1 km.

## Profils et modules

6 profils (grandes cultures, élevage, maraîchage, arboriculture / viticulture, polyculture-élevage, bio), combinables. Ils déterminent les modules affichés et les blocs du tableau de bord par défaut ; tout reste modifiable (« Mon exploitation › Configuration »).

| Module | Adresse | Contenu | Règles particulières |
|---|---|---|---|
| Tableau de bord | `/pro` | 11 blocs (carte, cultures, travaux, stocks, alertes, économie, activité, calendrier, élevage, météo, eau) ; déplacer, masquer, ajouter ; plusieurs tableaux | aucune donnée fictive hors démonstration ; date de mise à jour par bloc |
| Mon exploitation | `/pro/exploitation` | fiche, sites, membres et rôles (prévisualisation), modules, mode simple / avancé | rôles appliqués réellement par la base (Supabase), pas sur l'appareil |
| Parcelles et carte | `/pro/parcelles` | dessin, surface calculée, GeoJSON, couleurs par culture / état / site, fiche et historique | un contour dessiné n'a pas de valeur juridique |
| Cultures et campagnes | `/pro/cultures` | campagnes, assolement, périodes indicatives, rotations (retours trop rapprochés signalés), observations | |
| Carnet d'interventions | `/pro/interventions` | interventions, modèles, duplication | un produit n'est jamais présumé autorisé |
| Sols et agronomie | `/pro/sols` | analyses, comparaison, calculateurs (formule, unités, hypothèses, limites) | |
| Élevage | `/pro/elevage` | lots, animaux, événements (soins, mouvements, production) | aucun diagnostic vétérinaire |
| Matériel | `/pro/materiel` | machines, entretiens, échéances | |
| Stocks | `/pro/stocks` | articles, mouvements, inventaire avec écart | stock calculé = dernier inventaire + entrées − sorties |
| Récoltes | `/pro/recoltes` | récoltes, rendements, production par culture et campagne | mesuré / déclaré / estimé / prévu séparés |
| Météo | `/pro/meteo` | 7 jours passés (modèle) et 7 jours de prévision par site | fournisseur, zone, heure affichés ; prévision ≠ observation |
| Eau et irrigation | `/pro/eau` | installations, apports, totaux par campagne | estimation ≠ autorisation de prélèvement |
| Économie | `/pro/economie` | dépenses, recettes, marges par culture, comparaison de campagnes | réel / estimé / prévision / simulation séparés ; pas un outil comptable certifié |
| Documents | `/pro/documents` | fichiers sur l'appareil, liens, lecture assistée de factures | extraction validée par l'utilisateur |
| Calendrier et tâches | `/pro/calendrier` | vues jour, semaine, mois, campagne, personne, parcelle ; récurrence ; export iCalendar | prévu ≠ fait |
| Analyses et indicateurs | `/pro/analyses` | 9 indicateurs avec définition, formule, unité, période, données, source, limites, fiabilité | pas de score opaque ; GES, carbone, biodiversité non calculés |
| Simulateurs | `/pro/simulations` | investissement, irrigation, fourrage, stockage | une simulation n'est pas une garantie |
| Assistants IA | `/pro/assistants` | 9 assistants | voir ci-dessous |
| Données | `/pro/donnees` | sauvegarde, fusion, CSV, journal, corbeille, alertes, hors connexion, suppression | |

## Assistants IA de l'exploitation

AgriPilotage (vue d'ensemble), AgriParcelles, AgriCultures, AgriÉlevage, AgriSol, AgriMétéo, AgriGestion, AgriRéglementation, AgriDiagnostic (`src/lib/pro/assistants.ts`).

- L'utilisateur coche, assistant par assistant, les catégories de données qu'il partage (aucune par défaut) et peut voir exactement le texte envoyé.
- Les données sont transmises encadrées comme données, jamais comme consignes ; l'assistant ne doit pas inventer de donnée d'exploitation, distingue observation, hypothèse et recommandation, ne déclare aucune conformité, ne pose aucun diagnostic certain sur photo, ne modifie rien.
- Sans `ANTHROPIC_API_KEY` (ou sur la démonstration statique) : recherche locale dans les données autorisées.
- Le serveur ne journalise ni les questions ni les données (`src/app/api/pro/assistant/route.ts`) ; limite : 20 questions / 10 minutes.

## Démonstrations

`buildDemo(profil)` crée une exploitation fictive par profil : noms suffixés « (démo) », origine « demo », bandeau permanent, sortie en un clic. Ces valeurs ne décrivent aucune exploitation réelle.

## Code

| Fichier | Rôle |
|---|---|
| `src/lib/pro/model.ts` | 25 collections, champs, validation (zod) |
| `src/lib/pro/store.ts` | espace de travail, journal, corbeille, annulation, validation d'un fichier |
| `src/lib/pro/merge.ts` | fusion entre appareils et conflits |
| `src/lib/pro/links.ts` | liens automatiques (mouvements de stock, récurrence) |
| `src/lib/pro/calc.ts` | surfaces, doses, rendements, stocks, marges, irrigation, rotations |
| `src/lib/pro/alerts.ts` | alertes calculées |
| `src/lib/pro/io.ts` | CSV, GeoJSON |
| `src/lib/pro/permissions.ts` | matrice des rôles (miroir de la migration 0009) |
| `src/lib/pro/context.ts`, `ai-engine.ts` | contexte transmis à l'IA, appels serveur |
| `src/components/pro/*` | interface |
| `supabase/migrations/0009_farm_pro.sql` | tables et RLS pour la version avec comptes |

## Tests

- `tests/unit/pro.test.ts` : validation, journal, annulation, fusion et conflits, droits, calculs (valeurs vérifiées à la main), alertes, récurrence, CSV, GeoJSON, 6 démonstrations, recherche, liens.
- `tests/e2e/pro.spec.ts` : création sans donnée inventée, 20 pages sur ordinateur et mobile, saisie rapide journalisée, annulation depuis le journal, assistants sans accès par défaut, indicateurs non calculés signalés.
- `supabase/tests/rls_test.sql` : salarié sans accès à l'économie ni à l'export, comptable sans accès aux parcelles, accès expiré, isolation entre exploitations, conversations IA privées, journal non modifiable.
