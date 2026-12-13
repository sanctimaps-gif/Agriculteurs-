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
  "verifieLe": "2026-12-13"
}
```

- `categorie` : une des catégories listées dans `src/lib/videos/catalog.ts`.
- `sourceUrl` : page de la vidéo sur YouTube, Vimeo, Dailymotion ou toute autre plateforme. Les trois premières sont lues avec leur lecteur intégré officiel (YouTube en mode « sans cookie »), chargé seulement quand le visiteur clique ; les autres sont proposées en lien.
- `verifieLe` : date à laquelle vous avez vérifié que la vidéo est toujours en ligne.
