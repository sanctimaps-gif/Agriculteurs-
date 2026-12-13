# Architecture d'AgriTerre

## Vue d'ensemble

| Couche | Technologie | Rôle |
|---|---|---|
| Interface | Next.js 16 (App Router), React 19, Tailwind CSS 4 | Pages, composants, PWA installable |
| Contenus | Modules TypeScript versionnés (`src/content/`) | Fiches, dossiers, registre des sources, métiers, régions |
| Recherche | Moteur BM25 français en mémoire (`src/lib/search/`) | Recherche globale et outil documentaire des assistants |
| IA | SDK Anthropic, côté serveur uniquement (`src/lib/ai/`) | 25 personas, un assistant contextuel par rubrique, orchestrateur, AgriVision |
| Données ouvertes | API Banque mondiale v2, Open-Meteo | Chiffres et météo en direct, datés |
| Base de données | Supabase (PostgreSQL 16, PostGIS, pgvector, RLS) | Comptes, communauté, données synchronisées (à configurer) |
| Cartographie | Leaflet + OpenStreetMap, GeoJSON IGN Admin Express | Carte des régions et institutions |
| Tests | Vitest (unitaires), Playwright (bout en bout), SQL (RLS) | Voir « Tests » plus bas |

## Arborescence

```
src/
  app/                 pages (une route par rubrique) + API (/api/assistant, /api/search)
  components/          layout, ui, article, encyclopedie, data, tools, map, community, library, ai
  content/
    sections.ts        42 rubriques, persona, focus IA, catégories de sources, suggestions
    sources.ts         registre central des sources (statut, niveau, licence, API)
    encyclopedie/      cultures, élevage, matériel (schéma Fiche, 4 niveaux de lecture)
    articles/          dossiers thématiques (blocs typés : fait, juridique, débat, proposition)
    providers.ts       fournisseurs de documents pour l'index de recherche
  lib/
    ai/                moteur, personas, configuration par rubrique, journalisation
    search/            corpus, BM25, découpage en passages
    data/              connecteurs Banque mondiale
    news/              lecteur de flux RSS/Atom
    calc.ts            formules des calculateurs (testées)
    local-store.ts     stockage local sur l'appareil (favoris, projet d'orientation, exploitation)
    supabase/          clients navigateur et serveur
    lab/ simulator/ alerts/ observatory/ videos/ debates/ calendar/ places/ learning/
                       logique des 12 modules d'extension (fonctions pures testées)
    pro/               espace professionnel : modèle, journal, fusion, calculs, alertes, CSV/GeoJSON, droits, IA
contenus/              contenus fournis par les responsables (JSON validés par zod à la compilation)
supabase/migrations/   0001 à 0009 : schéma complet (environ 340 tables) avec RLS
tests/unit, tests/e2e  tests
scripts/               vérification des sources
```

## Flux d'une question à l'IA

1. Le composant `SectionAssistant` (présent sur chaque page via `PageShell`) envoie la question, la rubrique et le mode de recherche à `POST /api/assistant`.
2. La route valide l'entrée (zod), applique une limite de débit (20 requêtes / 10 min / client) et ouvre un flux SSE.
3. `runAssistant` construit le prompt système : règles communes + persona + focus de la rubrique + liste des sources autorisées.
4. Le modèle dispose de l'outil `recherche_agriterre` (index local filtré par rubriques liées) et de la recherche web **restreinte aux domaines autorisés** (`allowed_domains`) selon le mode : sources officielles, scientifiques ou élargies.
5. Les résultats d'outils sont encadrés comme DONNÉES (protection contre l'injection d'instructions).
6. Le texte et les citations (passages AgriTerre et pages web) sont renvoyés en continu.
7. Sans clé API, la route renvoie uniquement les passages documentaires, avec un message explicite.

## Deux modes de déploiement

- **Serveur** (Vercel ou Node) : toutes les fonctions, dont l'IA et les API.
- **Démonstration statique** (GitHub Pages) : `NEXT_PUBLIC_STATIC_EXPORT=1`, pas de routes API ; la recherche s'exécute dans le navigateur, l'IA est remplacée par la recherche documentaire locale (signalé à l'écran). Voir `GUIDE_DEPLOIEMENT.md`.

## Espace professionnel

`/pro` (voir `FARM_MANAGEMENT.md`) : application locale d'abord. L'état complet est un objet `Workspace` (`src/lib/pro/store.ts`) modifié uniquement par des fonctions pures qui inscrivent chaque changement au journal ; `useWorkspace` le persiste dans `localStorage`. La fusion entre appareils passe par un fichier (`merge.ts`). Les routes `/api/pro/assistant` et `/api/pro/extraction` ne reçoivent que ce que l'utilisateur a autorisé.

## Données privées

Les données personnelles et d'exploitation restent **sur l'appareil** (localStorage) tant que les comptes Supabase ne sont pas configurés. Une fois configurés, les tables privées sont protégées par RLS (seul le propriétaire ou les membres de l'exploitation y accèdent). Les données publiques (statistiques, fiches) et privées ne sont jamais mélangées.

## Tests

| Commande | Contenu |
|---|---|
| `npm test` | calculs, recherche, encyclopédie, flux RSS, moteur IA contre une API simulée, etc. |
| `npm run test:e2e` | toutes les rubriques sur ordinateur et mobile, recherche, outils, registre, orientation (prérequis : `npm run build`) |
| `npm run test:db` | migrations et politiques RLS sur PostgreSQL local |
| `npm run sources:check` | disponibilité des URL du registre (rapport `reports/sources-check.json`) |
