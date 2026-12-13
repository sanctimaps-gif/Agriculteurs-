# AgriTerre

> « Comprendre l'agriculture, apprendre de la terre, construire demain. »

Plateforme consacrée à l'agriculture française, européenne et mondiale : encyclopédie, territoires, acteurs, statistiques sourcées, AgriBio, AgriOrientation, outils professionnels, météo, cartographie, communauté, et **un assistant IA spécialisé dans chaque rubrique**.

**Démonstration** : https://sanctimaps-gif.github.io/Agriculteurs-/ (version statique : l'IA y répond uniquement par la recherche documentaire ; voir le guide de déploiement pour la version complète).

## Ce que contient la plateforme

- **42 rubriques** en 8 groupes (Découvrir, Territoires, Acteurs, Données, Savoirs, Avenir, Outils, Communauté).
- **Encyclopédie** : 28 cultures, 9 espèces d'élevage, 14 matériels, en 4 niveaux de lecture.
- **Données en direct** : Banque mondiale (chiffres, 22 profils pays, comparateur jusqu'à 8 pays avec export CSV) et Open-Meteo (prévisions 7 jours, alertes indicatives). L'année ou l'heure de chaque valeur est affichée.
- **Dossiers sourcés** : France, Europe et PAC, monde, institutions, organisations, OGM/NGT, bio et conventionnel, sols, eau, environnement, sciences, alimentation, réglementation. Chaque partie est étiquetée fait, règle juridique, débat ou proposition.
- **Outils** : 8 calculateurs, gestion d'exploitation locale (registre CSV), suivi de conversion bio, projet d'orientation.
- **25 assistants IA**, avec recherche limitée aux sources autorisées et citations, et un orchestrateur (AgriTerre Assistant) qui mobilise les assistants spécialisés.
- **AgriTerre Exploitation** (`/pro`) : espace professionnel de gestion d'exploitation — 6 profils, 19 modules (parcelles et carte, carnet, cultures, sols, élevage, matériel, stocks, récoltes, météo, eau, économie, documents, calendrier, indicateurs, simulateurs), 9 assistants IA à accès choisi, saisie terrain et hors connexion, journal avec annulation, formats ouverts (voir [docs/FARM_MANAGEMENT.md](docs/FARM_MANAGEMENT.md)).
- **12 modules d'extension** : En direct, Lab, Simulateur, Vision, Observatoire, Vidéothèque, Débats, Calendrier, Territoires, Parcours, Comparateur universel, AgriTerre Assistant, reliés par des passerelles (voir [docs/MODULES.md](docs/MODULES.md)).
- **Contenus fournis par les responsables** (`contenus/`) : vidéos, positions documentées dans les débats, échéances administratives, lieux. Fichiers JSON validés à la compilation, non modifiables depuis le site.
- **Bases documentaires** : les responsables du site fournissent les documents de chaque assistant (`connaissances/`) ; l'assistant les consulte en priorité ou répond uniquement à partir d'eux, avec un mode hors ligne.
- **Registre de 121 sources** avec statut de vérification honnête.

## Démarrage rapide

```bash
npm install
cp .env.example .env.local   # renseigner les clés (facultatif pour démarrer)
npm run dev                  # http://localhost:3000
```

Sans aucune clé, l'application fonctionne en **mode local** : contenus, recherche, calculateurs, météo, carte, données personnelles stockées sur l'appareil. Les assistants renvoient alors uniquement les passages documentaires (mode dégradé signalé).

| Pour activer | Il faut |
|---|---|
| Réponses des assistants IA, AgriVision, assistants et lecture de documents de l'espace pro | `ANTHROPIC_API_KEY` (déploiement serveur) |
| Comptes, communauté, synchronisation, rôles et invitations de l'espace pro | un projet Supabase et ses variables |
| Actualités | `NEWS_FEEDS` |
| Météo en usage commercial | `OPEN_METEO_API_KEY` |

## Tests

```bash
npm test            # tests unitaires (Vitest)
npm run build && npm run test:e2e   # bout en bout (Playwright, ordinateur et mobile)
npm run test:db     # migrations et RLS sur PostgreSQL local
npm run sources:check               # disponibilité des sources
```

## Documentation

| Document | Contenu |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Organisation du code, flux de l'IA, modes de déploiement |
| [docs/AI_ASSISTANTS.md](docs/AI_ASSISTANTS.md) | Les 25 assistants, orchestrateur, Vision, règles, configuration |
| [docs/FARM_MANAGEMENT.md](docs/FARM_MANAGEMENT.md) | Espace professionnel AgriTerre Exploitation : modules, principes, tests |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Formats d'échange, fusion entre appareils, connecteurs (aucun actif) |
| [docs/LIMITES.md](docs/LIMITES.md) | Limites fonctionnelles et réglementaires de l'espace professionnel |
| [docs/MODULES.md](docs/MODULES.md) | Les 12 modules d'extension : statut, tests, passerelles |
| [docs/SERVICES_EXTERNES.md](docs/SERVICES_EXTERNES.md) | Services externes à configurer |
| [docs/SOURCES.md](docs/SOURCES.md) | Registre des sources, vérification, licences |
| [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) | Tables, stockage local, types de contenus |
| [docs/SECURITY.md](docs/SECURITY.md) | Secrets, RLS, injection, données personnelles |
| [docs/GUIDE_DEPLOIEMENT.md](docs/GUIDE_DEPLOIEMENT.md) | GitHub Pages, Vercel, Supabase, flux |

L'état détaillé de chaque fonctionnalité est sur la page `/statut` de l'application.

## Principes

AgriTerre n'invente ni statistique, ni source, ni citation, ni lien Parcoursup. Les annonces ne sont pas présentées comme des lois, les estimations ne sont pas mélangées aux mesures, aucune position n'est attribuée à une organisation sans preuve, et les limites des sources sont affichées.
