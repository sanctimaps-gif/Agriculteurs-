# Interopérabilité et intégrations de l'espace professionnel

**Aucun connecteur vers un logiciel, une machine, un capteur, une banque ou un service administratif n'est actif.** Les échanges se font par fichiers dans des formats ouverts. Cette page est mise à jour dès qu'un connecteur devient réellement opérationnel.

## Formats disponibles

| Format | Sens | Contenu | Où |
|---|---|---|---|
| JSON « agriterre-exploitation » v1 | export / import / fusion | tout l'espace : fiche, réglages, 25 collections, journal | `/pro/donnees` |
| CSV (UTF-8 avec BOM, séparateur `;`) | export / import | une collection ; colonnes nommées en clair + provenance (créé le, modifié le, auteur, origine) | `/pro/donnees`, chaque module |
| GeoJSON (RFC 7946, WGS 84) | export / import | contours des parcelles (Polygon, MultiPolygon) | `/pro/parcelles` |
| iCalendar (.ics) | export | tâches | `/pro/calendrier` |
| Impression / PDF | export | toute page via l'impression du navigateur | navigateur |

Non intégrés à ce jour : Excel natif (.xlsx — le CSV s'ouvre dans les tableurs), shapefile (convertir en GeoJSON, par exemple avec QGIS ou mapshaper), génération PDF côté serveur, ISOBUS / ISO-XML, EDI.

## JSON « agriterre-exploitation » v1

```json
{
  "format": "agriterre-exploitation",
  "version": 1,
  "workspaceId": "…",          // identifiant de l'exploitation (sert à refuser une fusion entre exploitations différentes)
  "farm": { "name": "…", "profiles": ["grandes_cultures"], "mode": "conventionnel", "...": "…" },
  "settings": { "uiMode": "simple", "modules": {}, "dashboards": [], "aiPermissions": {}, "alerts": {}, "reminderDays": 7 },
  "data": { "plots": [ { "id": "…", "name": "…", "createdAt": "…", "updatedAt": "…", "author": "…", "origin": "saisie", "rev": 1, "deletedAt": null } ], "...": [] },
  "journal": [ { "id": "…", "at": "…", "author": "…", "origin": "…", "action": "update", "collection": "plots", "recordId": "…", "before": {}, "after": {} } ],
  "sync": { "lastExportAt": "…", "lastMergeAt": "…", "lastChangeAt": "…", "device": "…" },
  "demo": "grandes_cultures"   // présent uniquement pour une démonstration
}
```

À l'import, chaque enregistrement est validé contre le schéma de sa collection ; un fichier invalide n'est pas chargé et rien n'est modifié. Les fichiers joints et photos (IndexedDB) ne sont pas inclus.

## Fusion entre appareils

`src/lib/pro/merge.ts` :

1. Fichiers de deux exploitations différentes : refus.
2. Enregistrement présent d'un seul côté : ajouté.
3. Présent des deux côtés et identique : inchangé.
4. Modifié d'un seul côté depuis la dernière version commune (repérée par le journal) : la version modifiée est retenue.
5. Modifié des deux côtés : **conflit**. Les deux versions et les champs qui diffèrent sont présentés ; l'utilisateur choisit. Aucun choix automatique.
6. Journaux réunis, dans l'ordre chronologique.

## Import CSV depuis un autre logiciel

1. Exporter un CSV depuis le logiciel d'origine.
2. `/pro/donnees` › choisir le type de données › Importer.
3. Les colonnes sont associées automatiquement par nom quand c'est possible ; vérifier et corriger.
4. Les lignes invalides sont listées avec leur motif et ignorées ; les lignes importées portent l'origine « import ».

## Synchronisation par compte (à configurer)

Les tables et politiques sont prêtes (`supabase/migrations/0009_farm_pro.sql` : `sync_jobs`, `sync_conflicts`, `export_jobs`, `farm_change_log`). Le client de synchronisation n'est pas activé tant qu'aucun projet Supabase n'est configuré.

## Connecteurs futurs

La table `external_integrations` enregistre fournisseur, statut (`operationnel`, `a_configurer`, `en_developpement`, `indisponible`), périmètre et consentement. Aucun secret n'y est stocké. Pistes, sans engagement : logiciels de gestion parcellaire et comptables (imports de fichiers), stations météo connectées, télédétection, déclarations PAC (pas d'API publique d'écriture connue). Chaque connecteur exigera un consentement explicite et révocable ; aucun partage automatique avec des tiers.
