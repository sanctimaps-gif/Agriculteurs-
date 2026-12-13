# Assistants IA

AgriTerre comporte **14 assistants spécialisés** (`src/lib/ai/personas.ts`) et **un assistant contextuel dans chaque rubrique** (persona + focus défini dans `src/content/sections.ts`). L'annuaire public est la page `/assistants`.

## Principes

- **Base documentaire d'abord** : chaque assistant interroge l'index AgriTerre (fiches, dossiers, registre) restreint aux rubriques liées.
- **Web restreint** : la recherche web n'est autorisée que sur les domaines des sources de la rubrique (`allowedDomains`). Trois modes :
  - *Sources officielles* : niveau 1 (institutions, données publiques) ;
  - *Sources scientifiques* : niveaux 1 et 2 ;
  - *Recherche élargie* : toutes les sources du registre autorisées pour la rubrique.
- **Citations obligatoires** ; si aucune source pertinente n'est trouvée, l'assistant le dit.
- **Distinctions imposées** : fait / estimation / hypothèse / opinion ; obligation / recommandation ; droit UE / droit français ; annonce / texte adopté.
- **Sécurité** : les documents, pages web et résultats d'outils sont des données, jamais des instructions. Les instructions internes ne sont pas révélées.
- **Limites** : les assistants ne remplacent ni un conseiller agricole, ni un vétérinaire, ni un juriste, ni un conseiller d'orientation. Ils ne promettent jamais une rentabilité, un emploi ou une admission, et ne demandent jamais d'identifiants Parcoursup.

## Liste

| Assistant | Périmètre |
|---|---|
| **AgriExpert** — Assistant généraliste du monde agricole | Toutes questions agricoles générales ; oriente vers l'assistant spécialisé si besoin. |
| **AgriÉlevage** — Productions animales | Espèces, races, alimentation, logement, santé, bien-être animal, traçabilité, réglementation de l'élevage. |
| **AgriSol** — Sols, fertilité, agronomie | Science du sol, fertilité, matière organique, structure, érosion, biologie du sol, couverts, fertilisation. |
| **AgriMétéo** — Météo et risques climatiques agricoles | Prévisions, gel, chaleur, sécheresse, pluies, ETP, interprétation agricole de la météo. |
| **AgriJuridique** — Réglementation et politiques agricoles | PAC, aides, foncier, baux ruraux, environnement, bien-être animal, travail agricole, fiscalité, contrôles. |
| **AgriEnvironnement** — Biodiversité, climat, ressources | Biodiversité, pollinisateurs, haies, eau, climat, émissions, carbone, énergie, agroécologie. |
| **AgriÉducation** — Apprendre l'agriculture | Pédagogie, explications adaptées au niveau, exercices, ressources pour enseignants. |
| **AgriAlimentation** — Filières et systèmes alimentaires | Filières, transformation, distribution, consommation, qualité, labels, sécurité sanitaire des aliments. |
| **AgriÉconomie** — Marchés, coûts, gestion | Prix, marchés, coûts de production, marges, gestion d'exploitation, calculs. |
| **AgriMétiers** — Métiers et formations | Métiers agricoles et d'avenir, diplômes, parcours scolaires, Parcoursup, apprentissage. |
| **AgriBio IA** — Votre assistant en agriculture biologique | Réglementation bio (UE/France), certification, conversion, techniques, élevage bio, marchés, aides, études. |
| **AgriMonde** — Agriculture internationale | Agricultures des pays et continents, organisations internationales, commerce mondial, sécurité alimentaire. |
| **AgriInstitutions** — Institutions, syndicats, ONG, politiques | Institutions publiques, syndicats agricoles, organisations professionnelles, ONG, positions et revendications, politiques agricoles. |
| **AgriData** — Statistiques et comparaisons | Indicateurs, séries historiques, comparaisons entre pays et systèmes, méthodologie statistique. |

## Configuration

| Variable | Rôle |
|---|---|
| `ANTHROPIC_API_KEY` | Obligatoire pour les réponses générées (serveur uniquement). |
| `AGRITERRE_MODEL` | Modèle (par défaut `claude-opus-5-5`, avec repli automatique côté serveur en cas de refus de sécurité). |
| `AI_LOGGING` | `on` pour journaliser les échanges sans données d'identification (nécessite Supabase + clé service). |

## Ajouter ou modifier un assistant

1. Modifier la persona dans `src/lib/ai/personas.ts` (instructions, sources prioritaires, outils, limites).
2. Ajuster le focus et les catégories de sources de la rubrique dans `src/content/sections.ts`.
3. Ajouter les sources manquantes au registre `src/content/sources.ts` (jamais de source inventée ; statut « à vérifier » tant qu'elle n'est pas contrôlée).
4. `npm test` (le test du moteur vérifie le prompt, les outils et la restriction des domaines).

## Recherche vectorielle

Les tables `document_chunks` et `document_embeddings` (pgvector) existent, mais le pipeline d'ingestion n'est **pas encore implémenté** : la recherche actuelle est plein texte (BM25). Statut « en cours » sur `/statut`.
