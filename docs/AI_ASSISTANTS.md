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

## Bases documentaires fournies par les responsables

Les assistants ne sont **pas modifiables depuis le site**. Les responsables d'AgriTerre choisissent les documents de chaque assistant ; ils sont versionnés dans `connaissances/<identifiant>/` (voir `connaissances/README.md`) et indexés par `npm run connaissances`.

| Mode (`connaissances/assistants.json`) | Comportement |
|---|---|
| `documents_uniquement` | Base documentaire fermée : aucun outil, aucune recherche web, aucune autre base. Seuls la question, l'historique et au plus 8 passages sélectionnés **côté serveur** sont transmis au modèle, comme documents citables (citations natives avec page). |
| `documents_en_priorite` | L'outil `documents_fournis` est proposé en premier ; la bibliothèque AgriTerre et les sources autorisées de la rubrique restent disponibles, et la réponse signale ce qui vient d'ailleurs. |

Fonctionnement :

1. **Indexation à la compilation** (`scripts/build-knowledge.mjs`) : extraction du texte (pdf.js page par page, mammoth pour Word, texte, HTML nettoyé), métadonnées facultatives (`<fichier>.meta.json` : titre, éditeur, date, URL), découpage en passages d'environ 1 200 caractères sans franchir les pages. Sorties : `src/generated/connaissances/` (serveur) et `public/connaissances/` (mode hors ligne). Un test vérifie que l'index correspond exactement aux fichiers (empreinte SHA-256).
2. **Recherche** (`src/lib/knowledge/retrieve.ts`) : BM25 en mémoire, côté serveur pour les réponses rédigées, dans le navigateur pour le mode hors ligne.
3. **Rédaction** (`src/lib/ai/documents-engine.ts`) : prompt imposant de ne rien ajouter qui ne soit dans les documents et de dire quand ils ne permettent pas de répondre ; consignes propres à l'assistant placées après les règles.
4. **Consultation** : page `/assistants/documents` (liste des documents de chaque assistant, questions en mode hors ligne ou rédigé) et assistant de chaque rubrique.

Limites : recherche lexicale (les mots de la question doivent apparaître dans le texte) ; PDF scannés sans texte non pris en charge (pas d'OCR).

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
