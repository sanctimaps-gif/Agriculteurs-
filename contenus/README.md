# Contenus fournis par les responsables

Ces fichiers ne sont **pas modifiables depuis le site**. Ils sont relus, validés par les tests (`npm test`) puis publiés avec le site.

## `videotheque.json`

Une entrée par vidéo dans `videos`. Seules les vidéos dont la diffusion est autorisée (lecteur intégré officiel de la plateforme ou licence libre) peuvent être ajoutées ; AgriTerre n'héberge ni ne télécharge aucune vidéo.

```json
{
  "id": "sols-vivants-intro",
  "titre": "Titre exact de la vidéo",
  "description": "Description rédigée par vous (pas copiée).",
  "createur": "Nom de l'auteur ou de la chaîne",
  "organisme": "Organisme (facultatif)",
  "date": "2025-03-14",
  "dureeMinutes": 12,
  "langue": "fr",
  "sousTitres": ["fr"],
  "categorie": "Sols",
  "themes": ["vie du sol", "agronomie"],
  "territoire": "France",
  "sourceUrl": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  "licence": "Lecteur intégré YouTube (conditions de la plateforme)",
  "niveau": "decouverte",
  "chapitres": [{ "debutSecondes": 0, "titre": "Introduction" }],
  "resume": "Résumé rédigé par vous (facultatif).",
  "documents": [{ "titre": "Fiche associée", "url": "https://…" }],
  "parcours": ["sols-eau"],
  "verifieLe": "2026-12-13"
}
```

- `categorie` : une des catégories listées dans `src/lib/videos/catalog.ts`.
- `sourceUrl` : page de la vidéo sur YouTube, Vimeo, Dailymotion ou toute autre plateforme. Les trois premières sont lues avec leur lecteur intégré officiel (YouTube en mode « sans cookie »), chargé seulement quand le visiteur clique ; les autres sont proposées en lien.
- `verifieLe` : date à laquelle vous avez vérifié que la vidéo est toujours en ligne.

## `debats-positions.json`

Positions des acteurs dans les dossiers de débat (`/debats`). Une position n'est publiée que si elle renvoie à un **document original** de l'organisation.

```json
{
  "id": "ogm-organisation-2025",
  "dossier": "ogm-ngt",
  "organisation": "Nom exact de l'organisation",
  "typeActeur": "syndicat",
  "date": "2025-02-01",
  "documentTitre": "Titre du communiqué, rapport ou avis",
  "documentUrl": "https://site-officiel/…",
  "resume": "Résumé fidèle, rédigé par vous.",
  "arguments": ["Argument 1", "Argument 2"],
  "citationCourte": "Courte citation exacte entre guillemets (facultatif, si autorisée).",
  "reponses": ["id-d-une-autre-position"],
  "verifieLe": "2026-12-13"
}
```

`typeActeur` : `institution`, `syndicat`, `ong`, `chercheurs` ou `interprofession`. `dossier` : identifiant d'un dossier existant (voir `src/lib/debates/dossiers.ts`).

## `calendrier-echeances.json`

Échéances officielles affichées dans `/calendrier`. Une date n'est publiée qu'avec sa source officielle.

```json
{
  "id": "pac-declaration-2027",
  "titre": "Date limite de la déclaration PAC",
  "date": "2027-05-15",
  "dateFin": null,
  "territoire": "France",
  "anneeValidite": 2027,
  "sourceTitre": "Page officielle du ministère de l'Agriculture",
  "sourceUrl": "https://agriculture.gouv.fr/…",
  "verifieLe": "2026-12-13"
}
```

## `territoires-lieux.json`

Lieux affichés sur la carte de `/territoires`. Chaque lieu a une source et une date de vérification.

```json
{
  "id": "lycee-agricole-exemple",
  "nom": "Nom officiel",
  "type": "lycee",
  "presentation": "Présentation rédigée par vous ou par la structure.",
  "activites": ["formation", "exploitation du lycée"],
  "productions": ["bovins lait"],
  "commune": "Commune",
  "region": "bretagne",
  "lat": 48.11,
  "lon": -1.68,
  "positionExacte": false,
  "exploitationPrivee": false,
  "siteWeb": "https://…",
  "horaires": "facultatif",
  "source": "https://… (annuaire officiel ou site de la structure)",
  "verifieLe": "2026-12-13"
}
```

- `type` : voir `PLACE_TYPES` dans `src/lib/places/places.ts`.
- `region` : identifiant de région (voir la rubrique France).
- **Exploitations privées** : `exploitationPrivee: true`. Leur position n'est publiée au point près que si `positionExacte: true` **et** que l'exploitant l'a explicitement accepté ; sinon la carte n'affiche que le centre de la commune (coordonnées arrondies au centième, soit environ 1 km).
