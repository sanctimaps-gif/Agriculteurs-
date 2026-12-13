# Audit de correspondance — fonctionnalités affichées / code réel

**Objet** : les 69 fonctionnalités affichées sur la page « Statut des fonctionnalités » (`/statut`, source `src/content/features.ts`).
**Version auditée** : commit `56e9cdd` (branche `claude/modest-ritchie-1iip3d`), le 13 décembre 2026.
**Règle appliquée** : une fonction n'est jamais classée opérationnelle parce que son interface ou son code existe. Il faut un fonctionnement réel, vérifié par un test ou une exécution.
**Aucune modification du code n'a été faite pendant cet audit.**

---

## 1. Synthèse

| Statut réel (audit) | Nombre | Affiché aujourd'hui |
|---|---|---|
| Opérationnelle et testée | 26 | « Opérationnel » : 45 |
| Opérationnelle avec limites | 21 | (comptées dans les 45 « Opérationnel », sauf 2 « partiel ») |
| Code développé, service externe à connecter | 9 | « À configurer » : 10 |
| Partiellement développée | 8 | « Partiel » : 8 |
| En cours de développement | 0 | « En cours » : 3 |
| Non développée | 4 | « Indisponible » : 2 |
| Démonstration uniquement | 1 | « Démonstration » : 1 |

### Les 7 constats principaux

1. **Le site en production est une démonstration statique** (GitHub Pages). Aucune route API n'y existe (`rm -rf src/app/api` dans `.github/workflows/pages.yml`). Aucune réponse rédigée par l'IA, aucune analyse d'image, aucune lecture de facture et aucun compte ne fonctionnent en production. Il n'existe aucun déploiement serveur (Vercel ou Node).
2. **Plusieurs fonctions sont affichées « à configurer », alors qu'il n'existe que les tables SQL et aucun code dans l'application.** Configurer Supabase ne les activerait pas :
   - commentaires des débats ;
   - contributions aux Territoires ;
   - certificats des parcours ;
   - alertes par compte ;
   - synchronisation des favoris ;
   - synchronisation, invitations et rôles de l'espace pro ;
   - modération et édition depuis l'administration.
3. **Tous les contenus fournis par les responsables sont vides** : 0 document d'assistant, 0 vidéo, 0 position de débat, 0 échéance, 0 lieu. Les fonctions correspondantes tournent à vide.
4. **Certaines données dites « en direct » sont figées en production.** Les tableaux Banque mondiale (accueil des chiffres, profils pays, En direct) sont calculés au moment de la construction du site. Le site n'est reconstruit qu'à chaque envoi de code, et aucune tâche planifiée ne le fait.
5. **La vérification des sources n'a jamais réussi.** Le seul rapport (`reports/sources-check.json`) contient 121 échecs sur 121 (`ENOTFOUND`, exécution sans réseau). 119 sources sur 121 sont « à vérifier ».
6. **Une faille de sécurité dans la communauté** (dormante tant que Supabase n'est pas branché) : l'auteur d'une publication masquée par un modérateur peut la republier lui-même. Détails en §8.
7. **Des incohérences de chiffres et de liens** :
   - « 25 indicateurs » affichés, 24 dans le code ;
   - `OPEN_METEO_API_KEY` présentée comme activant l'usage commercial, mais jamais lue par le code ;
   - le calendrier ne montre pas les interventions saisies dans l'espace pro ;
   - deux outils de gestion d'exploitation coexistent sans lien entre eux.

---

## 2. Méthode et limites de l'audit

- **Vérifications faites dans le code** :
  - présence des pages et composants ;
  - logique ;
  - tables SQL (`supabase/migrations/0001` à `0009`) ;
  - routes API (`src/app/api/**`) ;
  - variables d'environnement réellement lues (`process.env.*`) ;
  - tests ;
  - flux de déploiement ;
  - contenus (`contenus/`, `connaissances/`).
- **Exécutions** (le 13 décembre 2026, sur le commit `56e9cdd`) :
  - 140 tests unitaires, tous réussis ;
  - 136 tests de bout en bout, sur la version serveur construite localement, tous réussis ;
  - tests des migrations et des règles d'accès (RLS) sur PostgreSQL 16 avec une simulation minimale de Supabase, tous réussis ;
  - démonstration statique servie sous `/Agriculteurs-` et contrôlée à la main, hors connexion compris.
- **Limites de l'audit** :
  - le site public `sanctimaps-gif.github.io` n'est pas joignable depuis l'environnement d'audit. La mise en ligne est attestée par la réussite des processus « Démo GitHub Pages » et « pages build and deployment » pour `56e9cdd`, pas par une visite ;
  - aucune clé Anthropic et aucun projet Supabase n'étaient disponibles. Aucune fonction d'IA ou de compte n'a donc été testée contre le vrai service.

---

## 3. Ce qui tourne réellement en production

| Élément | État |
|---|---|
| Hébergement | GitHub Pages, export statique (`NEXT_PUBLIC_STATIC_EXPORT=1`) |
| Routes API (`/api/assistant`, `/api/search`, `/api/vision`, `/api/documents`, `/api/pro/assistant`, `/api/pro/extraction`) | **Absentes** (supprimées avant la construction) |
| IA | Recherche documentaire locale uniquement (`STATIC_DEMO`) |
| Supabase | Non configuré (aucune variable `NEXT_PUBLIC_SUPABASE_*` à la construction) |
| Flux d'actualités | Aucun (`NEWS_FEEDS` absent) |
| Banque mondiale | Appelée depuis le navigateur pour le comparateur et l'observatoire ; **figée à la date de construction** pour les blocs calculés côté serveur |
| Open-Meteo, tuiles OSM | Appelés depuis le navigateur (en direct) |
| Service hors ligne | Actif sur la démonstration depuis `56e9cdd` seulement (désactivé auparavant) |
| Intégration continue | Seulement `npm test` (unitaires) avant la construction ; **ni lint, ni tests de bout en bout, ni tests de base de données** |

---

## 4. État réel de chaque fonctionnalité

Légende :

| Code | Statut |
|---|---|
| **A** | Opérationnelle et testée |
| **B** | Opérationnelle avec limites |
| **C** | Code développé, service externe à connecter |
| **D** | Partiellement développée |
| **E** | En cours de développement |
| **F** | Non développée |
| **G** | Démonstration uniquement |

« E2E » désigne `tests/e2e/parcours.spec.ts` ou `pro.spec.ts` ; « U » désigne un test unitaire (`tests/unit/…`).

### Lot 1 — Socle

| Fonctionnalité | Affiché | Réel | Preuves (fichiers, tests) | Écart et correction |
|---|---|---|---|---|
| Navigation, rubriques, fil d'Ariane | Opérationnel | **A** | `src/components/layout/Header.tsx`, `PageShell.tsx` ; E2E : 51 pages × 2 appareils | — |
| Identité visuelle et responsive | Opérationnel | **A** | `globals.css`, palette Tailwind ; E2E ordinateur et Pixel 7 | — |
| Application installable (PWA) | Opérationnel | **B** | `src/app/manifest.ts`, `public/sw.js`, `ServiceWorker.tsx` | Le service hors ligne était désactivé sur la démonstration jusqu'à `56e9cdd`. Hors connexion vérifié à la main seulement ; aucun test automatisé. → ajouter un test hors ligne. |
| Recherche globale | Opérationnel | **A** | `src/lib/search/*`, `SearchResults.tsx` (index dans le navigateur en statique) ; U `search.test.ts` (6) ; E2E « la recherche globale trouve une fiche » | — |
| Favoris, historique, préférences | Opérationnel | **B** | `src/lib/local-store.ts`, `/mon-espace` | Aucun test automatisé. « Synchronisation de compte : à configurer » est faux : **aucun code de synchronisation** (F). → corriger le texte. |
| IA spécialisée dans chaque rubrique | À configurer | **C** | `src/lib/ai/engine.ts`, `/api/assistant`, `SectionAssistant.tsx` ; U `engine.test.ts` (API simulée) | Jamais testée contre l'API réelle. Absente en production (statique) : recherche locale seule. Nécessite `ANTHROPIC_API_KEY` **et un déploiement serveur**. |
| Comptes et rôles | À configurer | **C** | `AccountPanel.tsx` (inscription et connexion par mot de passe), `0001_core.sql` (rôles, `protect_profile_role`) | Le **lien magique annoncé n'existe pas**. Aucune interface de gestion des rôles. Redirection de confirmation sans le sous-chemin du site (`location.origin + /compte`). Jamais testé avec Supabase. |
| Base de données (Supabase, PostGIS, pgvector) | À configurer | **C** | 9 migrations, 326 tables, RLS partout ; `npm run test:db` réussi | Validée sur PostgreSQL avec une simulation de Supabase, **jamais appliquée à un vrai projet Supabase**. Les buckets de stockage ne sont créés que si le schéma `storage` existe. |

### Lot 2 — Encyclopédie

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Cultures | Opérationnel | **A** | `src/content/encyclopedie/cultures.ts` : 18 fiches détaillées + 10 de synthèse « en rédaction » ; U `encyclopedie.test.ts` | Statut exact. Le **README** dit « 28 cultures » sans préciser : à corriger. |
| Élevage | Opérationnel | **A** | `elevage.ts` : 9 espèces ; U + E2E | — |
| Matériel | Opérationnel | **A** | `materiel.ts` : 14 fiches ; U + E2E | — |
| Fiches indexées pour l'IA | Opérationnel | **A** | `src/content/providers.ts`, `src/lib/search/corpus.ts` ; U `search.test.ts` | — |
| Édition des fiches depuis la base | En cours | **F** | Tables `crops`, `livestock_*`, `equipment_catalog` (`0003`) ; aucun écran, aucune lecture depuis la base | Le texte annonce l'édition « au lot 10 », livré sans elle. Aucun travail en cours. → « Non développée ». |

### Lot 3 — Territoires et acteurs

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Agriculture française | Opérationnel | **A** | `src/content/articles/france.ts` ; E2E | — |
| Agriculture européenne et PAC | Opérationnel | **A** | `europe-monde.ts` ; E2E | — |
| Agriculture mondiale et profils pays | Opérationnel | **B** | `src/app/monde/[iso3]` (22 pays), `WbCountryPanel.tsx` (composant serveur, `fetchSeries`) | « 10 indicateurs en direct » : en production, valeurs **figées au dernier déploiement**. → préciser, ou passer ces blocs côté navigateur. |
| Institutions | Opérationnel | **A** | Contenus + E2E | — |
| Syndicats, organisations, ONG | Opérationnel | **A** | Contenus + E2E | — |
| Base des revendications sourcées | En cours | **D** | Page `/revendications` (règles, structure) ; tables `organization_statements`, `agricultural_demands` (`0006`) | Aucune donnée, aucun écran de saisie, aucun code qui lit ces tables. → « Partiellement développée : structure seule, base vide ». |

### Lot 4 — Chiffres et comparateurs

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Tableau de bord des chiffres | Opérationnel | **B** | `WbDashboard.tsx` (serveur) ; U `worldbank.test.ts` (lecture des réponses) | Figé au déploiement en production ; aucune reconstruction planifiée. |
| Comparateur de pays | Opérationnel | **B** | `Comparator.tsx` (navigateur, en direct), `src/lib/data/worldbank.ts` | **24 indicateurs, pas 25.** Dépend de la disponibilité de l'API de la Banque mondiale (testée sur réponses simulées). → corriger le chiffre. |
| Comparatif OGM / NGT | Opérationnel | **A** | `comparatifs.ts` ; E2E | — |
| Comparatif bio / conventionnel | Opérationnel | **A** | `comparatifs.ts` ; E2E | — |

### Lots 5 à 7

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| AgriBio et AgriBio IA | Opérationnel | **B** | Contenus `/bio` + assistant de rubrique | La partie contenus est **A**. La partie « AgriBio IA » est **C** (clé et serveur). → séparer, ou préciser. |
| AgriOrientation | Opérationnel | **A** | `src/content/orientation*` ; E2E | — |
| Mon projet d'avenir | Opérationnel | **A** | E2E « le projet d'orientation reste sur l'appareil » | — |
| Moteur IA testé de bout en bout | Opérationnel | **A** | U `engine.test.ts` contre un serveur simulé | Exact, mais testé **contre une simulation uniquement**. → le dire. |
| Vérification automatique des sources | Opérationnel | **C** | `scripts/check-sources.mjs` ; `reports/sources-check.json` | **Jamais exécutée avec succès** (121/121 `ENOTFOUND`). Aucune exécution planifiée ; 119 sources sur 121 à vérifier. → exécuter depuis un environnement connecté et planifier. |
| Recherche vectorielle | En cours | **F** | `document_embeddings vector(1024)` + index HNSW (`0004`) ; aucun code de calcul ni d'interrogation ; `VOYAGE_API_KEY` jamais lue | Aucun travail en cours. → « Non développée (schéma seul) ». |

### Lots 8 à 10 — Outils, carte, communauté, savoirs

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Calculateurs professionnels | Opérationnel | **A** | `src/lib/calc.ts` ; U `calc.test.ts` (9) ; E2E conversion | — |
| Météo agricole | Opérationnel | **B** | `Weather.tsx` (Open-Meteo depuis le navigateur) ; U `alerts.test.ts` | Gratuit en usage non commercial seulement. `OPEN_METEO_API_KEY` **n'est lue nulle part** : l'usage commercial demande du code. Aucun test d'appel. |
| Gestion d'exploitation (`/exploitation`) | Opérationnel | **B** | `FarmManager.tsx`, clé `agriterre:farm` | Aucun test dédié. **Doublon de `/pro`** : données séparées, sans passerelle. → migrer vers `/pro` ou relier. |
| Cartographie | Opérationnel | **B** | `AgriMap.tsx` (Leaflet + OSM) | Testée au seul affichage. Usage des tuiles OSM limité à un trafic modéré. |
| Communauté modérée | À configurer | **D** | `Community.tsx` (lecture, publication, signalement), tables `posts`, `reports` (`0005`) | **Aucune interface de modération.** Faille RLS (§8). Jamais testée avec Supabase. → corriger la faille, développer la modération. |
| Sols, eau, environnement, sciences, alimentation, réglementation | Opérationnel | **A** | `savoirs.ts` ; E2E | — |
| Actualités (RSS/Atom) | À configurer | **C** | `src/lib/news/rss.ts` ; U `rss.test.ts` (3) | Nécessite `NEWS_FEEDS`. En statique, les flux ne sont lus qu'à la construction ; aucune reconstruction planifiée. |
| Annuaire des assistants | Opérationnel | **A** | `/assistants` ; E2E | — |
| Bibliothèque et registre des sources | Opérationnel | **A** | `src/content/sources.ts` (121) ; E2E « le registre des sources se filtre » | Le registre est affiché ; 119 sources ne sont pas vérifiées (affiché honnêtement). |
| Tableau de bord qualité | Opérationnel | **B** | `src/app/admin/page.tsx` (lecture seule) | « Édition et modération : rôle administrateur Supabase requis » laisse croire qu'elles existent : **elles n'existent pas (F)**. → corriger le texte. |
| Tests de bout en bout | Opérationnel | **B** | `tests/e2e/*` : 136 tests réussis localement | **Pas exécutés dans l'intégration continue.** Pages non couvertes : `/compte`, `/mon-espace`, `/hors-ligne`, `/a-propos`, `/accessibilite`, `/confidentialite`. |

### Lot 11

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Bases documentaires des assistants | Opérationnel | **B** | `scripts/build-knowledge.mjs`, `src/lib/knowledge`, `/api/documents`, `DocumentChat.tsx` ; U `knowledge.test.ts`, `engine-documents.test.ts` | Mécanique testée, mais **0 document fourni** : aucune base réelle. La réponse rédigée exige une clé et un serveur. |

### Lot 12 — Modules d'extension

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| 1 — En direct | Partiel | **D** | `/en-direct`, `src/lib/alerts` | Tableau Banque mondiale **B** (figé). Alertes météo **A/B**. Actualités **C**. Prix de marché **F**. Les « alertes par compte, à configurer » sont **F** : aucun code. |
| 2 — Lab | Opérationnel | **A** | `src/lib/lab/*` (5 expériences) ; U `lab.test.ts` (7) ; E2E réserve utile → bilan hydrique | — |
| Lab — météo passée automatique | Partiel | **B** | `weather-archive.ts` (testé sur réponses simulées) | Statut acceptable. |
| 3 — Simulateur d'exploitation | Opérationnel | **A** | `src/lib/simulator` ; U (5) ; E2E | — |
| 4 — AgriVision | À configurer | **C** | `/api/vision`, `Vision.tsx` ; U `vision.test.ts` (modèle simulé) ; E2E « indisponible sans clé » | Clé et serveur nécessaires ; jamais testée contre le vrai modèle. |
| 5 — Observatoire | Partiel | **B** | `src/lib/observatory`, `IndicatorSeries.tsx` (en direct dans le navigateur) | **24 fiches, pas 25.** Agreste, Eurostat, FAOSTAT : **F**. |
| 6 — Vidéothèque | Partiel | **B** | `src/lib/videos` ; U (4) | Code opérationnel, **catalogue vide (0 vidéo)**. |
| 7 — Débats | Partiel | **D** | `src/lib/debates/dossiers.ts` (2 dossiers, parties « à documenter ») | 0 position. Commentaires : **F** (aucun code client ; seule la table `debate_comments` existe). |
| 8 — Calendrier | Opérationnel | **B** | `src/lib/calendar` (20 cultures) ; U + E2E | 0 échéance. **N'affiche pas les tâches et interventions de `/pro`** (lit seulement `agriterre:farm`). |
| 9 — Territoires | Partiel | **D** | `TerritoriesMap.tsx`, `src/lib/places` | 0 lieu dans `contenus/` (seulement les institutions). Contributions : **F** (aucun code). |
| 10 — Parcours | Opérationnel | **B** | `src/lib/learning/paths.ts` (10 parcours) ; U + E2E | Certificats : **F** (aucun code serveur). |
| 11 — Comparateur universel | Partiel | **D** | Comparateurs existants regroupés | Statut cohérent. |
| 12 — AgriTerre Assistant | À configurer | **C** | `src/lib/ai/orchestrator*` ; U `orchestrator.test.ts` (5) ; E2E | Clé et serveur nécessaires. |
| Passerelles entre modules | Opérationnel | **B** | Liens entre pages | « Carnet d'exploitation → Calendrier » ne vaut que pour l'ancien outil, pas pour `/pro`. |

### Lot 13 — Espace professionnel

| Fonctionnalité | Affiché | Réel | Preuves | Écart et correction |
|---|---|---|---|---|
| Socle et configuration | Opérationnel | **A** | `src/lib/pro/*` ; U `pro.test.ts` ; E2E `pro.spec.ts` (création, 20 pages, saisie rapide, journal) | — |
| Tableau de bord | Opérationnel | **A** | `Dashboard.tsx` ; E2E | — |
| Parcelles et carte | Opérationnel | **B** | `Plots.tsx`, `PlotMap.tsx` ; U GeoJSON et surfaces | Le dessin sur la carte n'a pas de test automatisé (vérifié à la main). |
| Cultures, carnet, sols, élevage… | Opérationnel | **A** | U (calculs, liens stocks, récurrence) ; E2E pages | — |
| Indicateurs et simulateurs | Partiel | **D** | `ModulesC.tsx` | Statut cohérent (gaz à effet de serre, carbone et biodiversité non calculés). |
| Météo de l'exploitation | Opérationnel | **B** | `FarmWeather.tsx` | Aucun test d'appel ; mêmes limites Open-Meteo. |
| Données : sauvegarde, fusion, CSV, GeoJSON | Opérationnel | **A** | U fusion, conflits, CSV, GeoJSON ; E2E annulation | Les écrans d'import CSV et de fusion ne sont pas couverts par un test de bout en bout. |
| Usage terrain et hors connexion | Opérationnel | **B** | `public/sw.js`, `DataPage.tsx` | Vérifié à la main sur la version statique ; pas de test automatisé ; non vérifié sur le site public. |
| 9 assistants IA | À configurer | **C** | `/api/pro/assistant` ; U `pro-ai.test.ts` (API simulée) | Clé et serveur nécessaires. |
| Lecture de factures | À configurer | **C** | `/api/pro/extraction` ; U | Clé et serveur nécessaires. |
| Comptes, synchronisation, invitations, rôles | À configurer | **D** | `0009_farm_pro.sql` + RLS testée | **Aucun code client** de synchronisation ou d'invitation : configurer Supabase ne suffit pas. |
| Connecteurs | Indisponible | **F** | Table `external_integrations` seulement | Cohérent. |
| Conformité réglementaire | Indisponible | **F** | — | Non développée par choix : à afficher « hors périmètre ». |
| Démonstrations | Démonstration | **G** | `src/lib/pro/demo.ts` ; U 6 profils | Cohérent. |

---

## 5. Fonctions affichées « à configurer » ou « Supabase requis » sans code client

Brancher Supabase **n'activera pas** ces fonctions : il faut écrire le code.

| Fonction | Où c'est annoncé | Ce qui existe | Ce qui manque |
|---|---|---|---|
| Synchronisation des favoris et préférences | features « favorites » | — | Synchronisation avec les tables de profil |
| Lien magique | features « auth » | — | `signInWithOtp` et l'écran associé |
| Gestion des rôles | features « auth » | Trigger de protection | Interface d'administration des rôles |
| Modération de la communauté | « communaute », « admin » | Statuts et politiques | Écran modérateur (signalements, masquage) |
| Édition des fiches | « encyclo-db », « admin » | Tables | Écran d'édition et lecture depuis la base |
| Commentaires des débats | « m7 », page débat | Table `debate_comments` | Interface, publication, modération |
| Contributions Territoires | « m9 », page Territoires | Tables `agricultural_place_*` | Formulaire, circuit de vérification |
| Certificats des parcours | « m10 », Parcours | Table `user_certificates` | Fonction serveur de délivrance |
| Alertes par compte | « m1 » | Table `user_alert_preferences` | Préférences synchronisées, envoi planifié |
| Synchronisation, invitations, rôles pro | « pro-comptes » | Migration 0009 + RLS testée | Client de synchronisation, invitation par courriel, acceptation |
| Journal qualité de l'IA | `AI_LOGGING` | Écriture dans `ai_exchanges` | Écran de consultation dans l'administration |

Les textes des pages concernées (« en attente de configuration externe ») sont à corriger de la même façon.

---

## 6. Variables d'environnement

| Variable | Lue par le code | Rôle | État |
|---|---|---|---|
| `ANTHROPIC_API_KEY` (ou `ANTHROPIC_AUTH_TOKEN`) | Oui (`src/lib/ai/engine.ts`) | Toutes les fonctions IA | Non fournie |
| `AGRITERRE_MODEL` | Oui | Choix du modèle | Valeur par défaut |
| `AI_LOGGING` | Oui (`logging.ts`) | Journal qualité (nécessite la clé service) | `off` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Oui | Comptes, communauté | Non fournies |
| `SUPABASE_SERVICE_ROLE_KEY` | Oui (serveur) | Journal IA | Non fournie |
| `NEWS_FEEDS` | Oui | Actualités, En direct | Non fournie |
| `NEXT_PUBLIC_STATIC_EXPORT`, `NEXT_PUBLIC_BASE_PATH` | Oui | Démonstration statique | Définies par le processus de mise en ligne |
| `OPEN_METEO_API_KEY` | **Non** | — | Déclarée mais inutilisée : à brancher (domaine `customer-api.open-meteo.com`) ou à retirer |
| `VOYAGE_API_KEY` | **Non** | — | Inutilisée (recherche vectorielle non développée) |
| `METEO_FRANCE_API_KEY` | **Non** | — | Inutilisée (Météo-France non intégré) |

---

## 7. Migrations, API, tâches planifiées

**Migrations SQL**
- Aucune migration manquante : toutes les tables utilisées par le code existent (0001 à 0009, 326 tables, RLS imposée par un test).
- Elles n'ont **jamais été appliquées à un projet Supabase réel** (tests sur PostgreSQL avec une simulation de Supabase).
- Migration à ajouter : corriger la politique `posts_update_own` (§8).

**Routes API** (aucune n'est en production)

| Route | Fonction | Protection |
|---|---|---|
| `POST /api/assistant` | IA des rubriques | Validation zod, 20 requêtes / 10 min, sans authentification |
| `GET /api/search` | Recherche (mode serveur) | Validation |
| `POST /api/documents` | Bases documentaires | 30 / 10 min |
| `POST /api/vision` | AgriVision | 10 / 10 min, 5 Mo |
| `POST /api/pro/assistant` | 9 assistants pro | 20 / 10 min, 80 000 caractères |
| `POST /api/pro/extraction` | Lecture de factures | 10 / 10 min |

**Tâches planifiées : aucune n'existe.** Il manque :
- reconstruction régulière de la démonstration (données Banque mondiale, flux d'actualités) ;
- vérification périodique des sources (`sources:check`) ;
- envoi des alertes par compte ;
- purge selon `vision_retention_policies` et expiration des `export_jobs` ;
- exécution des tests de bout en bout et de base de données dans l'intégration continue.

---

## 8. Sécurité

| # | Gravité | Constat | Preuve | Correction |
|---|---|---|---|---|
| S1 | **Élevée** (dès que Supabase sera branché) | L'auteur d'une publication masquée peut la republier : `posts_update_own` autorise l'auteur sans contrôle de `status` | `0005_weather_news_community.sql` l. 231 | Politique ou trigger : seul un modérateur modifie `status` |
| S2 | Moyenne | Routes IA sans authentification. Limite de débit en mémoire, contournable en falsifiant `X-Forwarded-For` (première valeur retenue) et remise à zéro au-delà de 10 000 clés | `src/lib/rate-limit.ts` | Limite partagée (Redis ou Postgres), adresse fournie par l'hébergeur, quota par compte, plafond de dépense |
| S3 | Moyenne | Pas de politique de sécurité du contenu (CSP) ; les en-têtes de sécurité ne s'appliquent pas sur GitHub Pages | `next.config.ts` | Ajouter une CSP (mode serveur) ; hébergeur acceptant des en-têtes |
| S4 | Faible | Un gestionnaire peut ajouter un membre avec le rôle `proprietaire`. Un responsable peut ajouter n'importe quel compte sans son accord | `0002_farms.sql` l. 234 | Restreindre les rôles attribuables ; invitation avec acceptation |
| S5 | Faible | Lien de confirmation par courriel sans le sous-chemin du site | `AccountPanel.tsx` l. 57 | Utiliser `withBase("/compte")` |
| S6 | Information | `AI_LOGGING=on` conserve le texte des questions, qui peut contenir des données personnelles | `logging.ts` | Mention dans la politique de confidentialité, durée de conservation |

Points vérifiés sans problème :
- aucun secret dans le code ;
- aucun `dangerouslySetInnerHTML` ;
- RLS sur toutes les tables ;
- isolation entre exploitations testée ;
- journaux de l'espace pro en ajout seul.

---

## 9. Corrections nécessaires, par priorité

**P0 — Honnêteté de l'affichage** (sans développement)
1. Mettre à jour `src/content/features.ts` selon le §10 et la page `/statut` selon les 7 statuts demandés.
2. Corriger les textes « en attente de configuration externe » des pages débats, territoires, parcours, administration, favoris et espace pro (§5).
3. Corriger les chiffres : 24 indicateurs ; README « 18 cultures détaillées + 10 en rédaction ».
4. Retirer `OPEN_METEO_API_KEY` de la ligne « à activer » du README, ou la brancher.

**P1 — Sécurité et mise en production réelle**
5. Corriger S1 (migration 0010).
6. Déployer une version serveur (Vercel ou Node), avec clé Anthropic et projet Supabase ; appliquer les migrations ; tester les fonctions IA contre l'API réelle.
7. Limite de débit partagée et quota (S2), CSP (S3).
8. Intégration continue : lint, tests de bout en bout, tests de base de données.

**P2 — Développements manquants** (liste complète au §11)
9. Modération de la communauté ; gestion des rôles.
10. Client de synchronisation et invitations de l'espace pro.
11. Relier `/pro` au calendrier ; fusionner ou retirer l'ancien `/exploitation`.
12. Commentaires des débats, contributions Territoires, certificats, alertes par compte.
13. Tâches planifiées (§7).

**P3 — Contenus et évolutions**
14. Fournir les documents des assistants, vidéos, positions, échéances et lieux.
15. Exécuter `sources:check` depuis un environnement connecté et relire les statuts.
16. Recherche vectorielle, Agreste, Eurostat, FAOSTAT, prix de marché, Météo-France, édition des fiches.

---

## 10. Proposition de mise à jour de la page « Fonctionnalités »

### Nouvelle légende (7 statuts)

| Clé proposée | Libellé visiteur |
|---|---|
| `operationnel_teste` | Opérationnelle et testée |
| `operationnel_limites` | Opérationnelle avec limites |
| `service_a_connecter` | Code développé, service externe à connecter |
| `partiel` | Partiellement développée |
| `en_cours` | En cours de développement |
| `non_developpe` | Non développée |
| `demonstration` | Démonstration uniquement |

Ajouter en tête de page un encadré : « Cette version est une démonstration statique : les réponses rédigées par l'IA, l'analyse d'images, la lecture de documents et les comptes n'y sont pas disponibles. »

### Changements de statut et de texte proposés

Les fonctionnalités absentes de cette liste gardent leur texte. Leur statut devient `operationnel_teste`, sauf les « partiel » cohérents et `pro-demo`.

| id | Statut proposé | Texte proposé (à remplacer ou compléter) |
|---|---|---|
| `pwa` | Avec limites | « … Hors connexion vérifié manuellement ; pas encore de test automatisé. » |
| `favorites` | Avec limites | « Stockés sur l'appareil. Synchronisation entre appareils : non développée. » |
| `ai-section` | Service à connecter | « Moteur testé contre une API simulée. Nécessite une clé et un déploiement serveur ; sur la démonstration, recherche documentaire seule. » |
| `auth` | Service à connecter | « Inscription et connexion par e-mail et mot de passe ; lien magique et gestion des rôles : non développés. » |
| `db` | Service à connecter | « 9 migrations (326 tables, RLS) testées sur PostgreSQL ; jamais appliquées à un projet Supabase. » |
| `encyclo-db` | Non développée | « Tables prêtes ; aucun écran d'édition. Les fiches sont dans le code. » |
| `monde` | Avec limites | « … valeurs Banque mondiale mises à jour à chaque déploiement de la démonstration. » |
| `revendications` | Partiel | « Règles et tables en place ; aucune déclaration saisie, aucun écran de saisie. » |
| `chiffres` | Avec limites | « … valeurs mises à jour à chaque déploiement. » |
| `comparateur` | Avec limites | « 24 indicateurs… » |
| `bio` | Avec limites | « Contenus opérationnels ; réponses de l'assistant AgriBio : clé et serveur nécessaires. » |
| `ai-engine-test` | Testée | « Testé contre un serveur simulant l'API (pas contre l'API réelle). » |
| `sources-check` | Service à connecter | « Script prêt ; aucune exécution réussie à ce jour, aucune exécution planifiée. 119 sources sur 121 à vérifier. » |
| `vector-search` | Non développée | « Schéma pgvector prêt ; calcul et interrogation des vecteurs non développés. Recherche actuelle : plein texte. » |
| `meteo` | Avec limites | « Open-Meteo, usage non commercial. L'usage commercial (clé payante) n'est pas encore pris en charge. » |
| `exploitation` | Avec limites | « Ancien carnet simple ; voir l'espace professionnel AgriTerre Exploitation (données distinctes). » |
| `carte` | Avec limites | « Fond OpenStreetMap (usage modéré). » |
| `communaute` | Partiel | « Lecture, publication et signalement développés ; écran de modération non développé ; nécessite Supabase. » |
| `admin` | Avec limites | « Lecture seule. Édition des fiches, modération et gestion des comptes : non développées. » |
| `e2e` | Avec limites | « 136 tests réussis en local ; pas encore exécutés automatiquement à chaque mise en ligne. » |
| `bases-documentaires` | Avec limites | « Mécanique testée ; aucun document fourni à ce jour. » |
| `m1-en-direct` | Partiel | « Opérationnel : chiffres Banque mondiale (mis à jour au déploiement), alertes météo. À connecter : actualités (NEWS_FEEDS). Non développés : prix de marché, alertes par compte. » |
| `m5-observatoire` | Avec limites | « 24 fiches indicateurs Banque mondiale… Non connectés : Agreste, Eurostat, FAOSTAT. » |
| `m6-videotheque` | Avec limites | « Lecteur et catalogue opérationnels ; aucune vidéo fournie à ce jour. » |
| `m7-debats` | Partiel | « … 0 position documentée. Commentaires : non développés. » |
| `m8-calendrier` | Avec limites | « … interventions de l'ancien carnet seulement (pas encore celles de l'espace professionnel). Aucune échéance fournie. » |
| `m9-territoires` | Partiel | « … aucun lieu fourni à ce jour. Contributions : non développées. » |
| `m10-parcours` | Avec limites | « … Certificats : non développés. » |
| `passerelles` | Avec limites | « … la passerelle carnet → calendrier ne concerne pas encore l'espace professionnel. » |
| `pro-parcelles`, `pro-meteo`, `pro-hors-ligne` | Avec limites | Ajouter « vérifié manuellement ; test automatisé à ajouter » (dessin, appel météo, hors connexion). |
| `pro-comptes` | Partiel | « Base et règles d'accès prêtes et testées ; synchronisation, invitations et attribution des rôles dans l'application : non développées. » |
| `pro-conformite` | Non développée | « Hors périmètre volontaire : l'application ne déclare jamais une conformité. » |

---

## 11. Liste précise de ce qui manque

### Configuration et services externes
1. Un **déploiement serveur** (Vercel ou Node) : sans lui, aucune fonction IA ni aucune route API n'existe en production.
2. `ANTHROPIC_API_KEY` sur ce serveur, puis un **test réel** des 25 assistants, de l'orchestrateur, d'AgriVision, des 9 assistants pro et de la lecture de factures.
3. Un **projet Supabase**, les variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY`, et l'**application des migrations 0001 à 0009** (plus une 0010 de correction).
4. `NEWS_FEEDS` : liste de flux vérifiés.
5. Branchement d'`OPEN_METEO_API_KEY` si usage commercial (ou retrait de la variable).

### Code à développer
6. Modération de la communauté (écran, file des signalements, masquage) et correction de la faille S1.
7. Gestion des rôles des comptes ; lien magique (ou retrait de la mention).
8. Synchronisation des favoris et préférences.
9. Espace pro : client de synchronisation, invitations par courriel avec acceptation, attribution des rôles, envoi des photos et documents vers le stockage.
10. Lien entre `/pro` et `/calendrier` ; migration ou retrait de l'ancien `/exploitation`.
11. Commentaires des débats (avec modération).
12. Contributions Territoires (proposition, vérification, modération).
13. Certificats des parcours (vérification côté serveur).
14. Alertes par compte (préférences et envoi planifié).
15. Édition des fiches encyclopédiques depuis l'administration.
16. Écran de consultation du journal qualité de l'IA.
17. Recherche vectorielle (calcul des vecteurs, interrogation).
18. Connecteurs Agreste, Eurostat, FAOSTAT, prix de marché, Météo-France.
19. Saisie et affichage des revendications sourcées.

### Tâches planifiées absentes
20. Reconstruction quotidienne de la démonstration (données Banque mondiale, actualités).
21. Vérification hebdomadaire des sources.
22. Envoi des alertes.
23. Purges (images Vision, exports expirés).

### Sécurité et qualité
24. Limite de débit partagée, quotas et plafond de dépense IA ; CSP.
25. Restriction des rôles attribuables dans `farm_members`.
26. Intégration continue : lint, tests de bout en bout (ordinateur et mobile), tests de base de données.
27. Tests automatisés manquants :
    - mode hors connexion ;
    - dessin de parcelle ;
    - appels météo ;
    - imports CSV et fusion dans l'interface ;
    - pages `/compte`, `/mon-espace`, `/hors-ligne`, `/a-propos`, `/accessibilite`, `/confidentialite`.

### Contenus à fournir par les responsables
28. Documents de chaque assistant (`connaissances/`) : 0 aujourd'hui.
29. Vidéos (`contenus/videotheque.json`) : 0.
30. Positions documentées pour les débats (`contenus/debats-positions.json`) : 0.
31. Échéances administratives sourcées (`contenus/calendrier-echeances.json`) : 0.
32. Lieux (`contenus/territoires-lieux.json`) : 0.
33. Rédaction des 10 fiches cultures de synthèse et des parties de débats « à documenter ».
34. Relecture humaine des 119 sources « à vérifier » après une exécution réussie de `sources:check`.

### Corrections d'affichage (sans développement)
35. Statuts et textes de `/statut` (§10), « 25 » → « 24 », « 28 cultures » → « 18 détaillées + 10 en rédaction », mentions « en attente de configuration externe » (§5).
