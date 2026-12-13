# Dictionnaire de données

## 1. Base de données (Supabase / PostgreSQL)

Schéma complet dans `supabase/migrations/`. Toutes les tables ont la sécurité au niveau des lignes (RLS) activée ; les politiques sont testées par `npm run test:db`.

Conventions : clés primaires `uuid` (ou `text` pour les identifiants lisibles comme les sources), horodatages `created_at` / `updated_at` en `timestamptz`, références de source via `source_id` → `sources.id`. Les tables de données publiques sont lisibles par tous ; les tables privées (préfixes `farm_`, `plot_`, `user_`, `ai_conversations`…) ne sont accessibles qu'à leur propriétaire ou aux membres de l'exploitation.

### 0001_core.sql — Comptes, rôles, préférences, consentements

`roles`, `permissions`, `role_permissions`, `profiles`, `preferences`, `interests`, `notifications`, `notification_subscriptions`, `consents`, `user_favorites`

### 0002_farms.sql — Exploitations et parcelles (données privées)

`farms`, `farm_members`, `farm_locations`, `farm_documents`, `farm_equipment`, `farm_activities`, `farm_stocks`, `plots`, `plot_geometries`, `plot_soil_data`, `plot_history`, `plot_crops`, `plot_observations`, `plot_interventions`, `plot_harvests`

### 0003_knowledge_education.sql — Encyclopédie et apprentissage

`crops`, `crop_varieties`, `crop_cycles`, `crop_calendars`, `crop_requirements`, `crop_diseases`, `crop_pests`, `crop_rotations`, `livestock_species`, `livestock_breeds`, `livestock_systems`, `livestock_groups`, `livestock_records`, `animal_welfare_resources`, `equipment_catalog`, `learning_paths`, `courses`, `lessons`, `quizzes`, `questions`, `answers`, `exercises`, `user_progress`, `learning_certificates`

### 0004_documents_ai.sql — Sources, documents, index et IA

`sources`, `source_domains`, `documents`, `document_versions`, `document_chunks`, `document_embeddings`, `citations`, `indexing_jobs`, `ai_assistants`, `ai_instructions`, `ai_source_permissions`, `ai_conversations`, `ai_messages`, `ai_tool_calls`, `ai_usage`, `ai_feedback`, `ai_evaluations`, `ai_exchanges`

### 0005_weather_news_community.sql — Météo, actualités, communauté

`weather_sources`, `weather_locations`, `weather_observations`, `weather_forecasts`, `weather_alerts`, `news_sources`, `news_categories`, `news_articles`, `news_tags`, `groups`, `group_members`, `posts`, `comments`, `reactions`, `reports`, `moderation_actions`

### 0006_stats_regulation_actors.sql — Statistiques, réglementation, acteurs, revendications

`agricultural_indicators`, `market_prices`, `regulations`, `regulation_versions`, `agricultural_aids`, `aid_conditions`, `deadlines`, `institution_types`, `institutions`, `institution_missions`, `institution_publications`, `organization_types`, `agricultural_organizations`, `organization_sources`, `demand_topics`, `organization_statements`, `organization_positions`, `organization_campaigns`, `agricultural_demands`, `demand_organizations`, `demand_statements`, `public_responses`, `policy_measures`, `debate_sources`, `debate_timelines`

### 0007_world_bio_orientation_admin.sql — Monde, bio, orientation, administration

`continents`, `countries`, `agricultural_regions`, `country_agricultural_profiles`, `international_agricultural_organizations`, `international_trade_data`, `country_production_data`, `indicator_definitions`, `indicator_methodologies`, `indicator_sources`, `indicator_values`, `historical_series`, `statistical_datasets`, `comparison_presets`, `comparison_results`, `production_systems`, `agronomic_comparison_studies`, `production_system_comparisons`, `organic_topics`, `organic_regulations`, `organic_certifications`, `organic_certification_bodies`, `organic_production_guides`, `organic_farms_data`, `organic_market_data`, `organic_aids`, `organic_sources`, `organic_ai_knowledge`, `career_categories`, `careers`, `career_skills`, `career_tasks`, `career_outlooks`, `career_sources`, `qualifications`, `diplomas`, `educational_institutions`, `institution_locations`, `educational_programs`, `program_admissions`, `program_outcomes`, `program_careers`, `parcoursup_programs`, `parcoursup_links`, `orientation_questions`, `orientation_answers`, `orientation_profiles`, `user_saved_careers`, `user_saved_programs`, `user_orientation_projects`, `orientation_deadlines`, `audit_logs`, `system_settings`, `import_jobs`, `data_quality_checks`, `api_usage`, `error_logs`

### 0008_modules.sql — Modules d'extension

En direct (`market_price_sources`, `agricultural_events`, `agricultural_alerts`, `user_alert_preferences`, `indicator_updates`), Lab (`virtual_labs`, `lab_*`), Simulateur (`virtual_farms`, `virtual_farm_*`), Vision (`vision_categories`, `vision_model_versions`, `vision_retention_policies`, `vision_analyses`, `vision_images`, `vision_predictions`, `vision_prediction_sources`, `vision_feedback`), Observatoire (`datasets`, `dataset_versions`, `dataset_variables`, `geographic_entities`, `geographic_boundaries`, `statistical_comparisons`, `saved_dashboards`, `data_exports`), Vidéothèque (`video_*`, `videos`, `video_playlists`, `playlist_items`), Débats (`debate_*`), Calendrier (`calendar_regions`, `calendar_sources`, `agricultural_calendar_events`, `crop_calendar_events`, `livestock_calendar_events`, `administrative_deadlines`, `professional_events`, `user_calendar_entries`, `user_reminders`), Territoires (`agricultural_place_*`, `agricultural_places`, `place_*`), Parcours (`learning_*`, `user_learning_progress`, `user_saved_resources`, `user_learning_goals`, `user_certificates`), Comparateur (`comparison_*`), Orchestrateur (`ai_orchestration_rules`, `ai_orchestration_logs`, `ai_quotas`).

### 0009_farm_pro.sql — Espace professionnel

Rôles étendus (`farm_members.member_role` : proprietaire, associe, salarie, famille, stagiaire, conseiller, comptable, prestataire + rôles historiques ; `valid_until` pour un accès limité dans le temps), matrice `farm_role_permissions` (rôle × action lire/ecrire/exporter/gerer × catégorie) et fonction `farm_can(farm, action, catégorie)` utilisée par toutes les politiques. Les tables historiques (`plots`, `plot_*`, `farm_*`, `livestock_groups`) suivent désormais cette matrice.

Colonnes communes des nouvelles tables : `created_by`, `updated_by`, `origin`, `rev`, `deleted_at` (corbeille), `created_at`, `updated_at`. Nature des valeurs : `value_nature` (mesure, declare, estime, prevision, simule) ou `amount_nature` (reel, estime, prevision, simulation).

| Nom dans le cahier des charges | Table(s) | Collection locale (`src/lib/pro/model.ts`) |
|---|---|---|
| farms, farm_members, farm_sites, farm_settings, farm_preferences | `farms`, `farm_members`, `farm_sites`, `farm_settings`, `farm_preferences` | fiche, `members`, `sites`, réglages |
| plots, plot_geometries, plot_history, plot_photos | `plots`, `plot_geometries`, `plot_history`, `plot_photos` | `plots` (champ `geometry`) |
| crops, crop_campaigns, crop_planning, crop_rotations | `crop_campaigns`, `crop_planning`, `plot_crops` | `campaigns`, `crops`, `rotations` |
| activities, activity_types/templates/inputs/operators/documents | `farm_activities`, `activity_*` | `activities`, `templates` |
| soil_analyses | `plot_soil_data` | `soilAnalyses` |
| livestock_groups, animals, livestock_movements/events/health/feed/production | `livestock_groups`, `livestock_animals`, `livestock_*` | `groups`, `animals`, `livestockEvents` |
| equipment, equipment_maintenance/repairs/documents | `farm_equipment`, `equipment_*` | `equipment`, `maintenance` |
| inventory_items/movements/locations/lots, suppliers | `inventory_*`, `suppliers` | `inventory`, `movements` |
| harvests | `plot_harvests` | `harvests` |
| farm_expenses, farm_revenues, farm_invoices, financial_scenarios | mêmes noms | `expenses`, `revenues` |
| farm_documents, document_links, document_extractions | mêmes noms | `documents` |
| farm_tasks, task_assignments, farm_events, farm_deadlines | mêmes noms | `tasks` |
| irrigation_installations, irrigation_records | mêmes noms | `installations`, `irrigation` |
| farm_indicators, farm_reports, farm_scenarios, farm_simulations | mêmes noms | `simulations` (indicateurs calculés à l'affichage) |
| farm_ai_conversations/messages/permissions/actions | mêmes noms (privés à chaque utilisateur) | `settings.aiPermissions` |
| sync_jobs, sync_conflicts, export_jobs, external_integrations | mêmes noms | `sync` |
| farm_change_log, farm_audit_logs | mêmes noms (ajout seul) | `journal` |
| observations | `plot_observations` | `observations` |

## 2. Stockage local sur l'appareil (localStorage)

Utilisé tant qu'aucun compte n'est configuré. Rien n'est envoyé au serveur.

| Clé | Contenu |
|---|---|
| `agriterre:favorites` | pages mises en favori (titre, chemin, date) |
| `agriterre:history` | historique de consultation (désactivable dans les préférences) |
| `agriterre:prefs` | profils d'intérêt, niveau de lecture, historique activé |
| `agriterre:notifications` | abonnements locaux aux rubriques |
| `agriterre:orientation` | projet d'avenir : centres d'intérêt, métiers retenus, étapes, notes |
| `agriterre:farm` | exploitation : parcelles (nom, surface, culture, commune) et interventions |
| `agriterre:bio-conversion` | étapes cochées du suivi de conversion bio |
| `agriterre:meteo-lieu` | dernier lieu météo (nom, coordonnées arrondies à 0,01°) |
| `agriterre:lab-progres` | expériences du Lab terminées et score des quiz (fraction 0-1) |
| `agriterre:lab-ru` | réserve utile calculée dans le laboratoire des sols, reprise par le bilan hydrique |
| `agriterre:simulateur` | exploitation virtuelle (cultures, troupeaux, matériel, charges, scénarios) |
| `agriterre:vision-historique` | résultats d'analyse AgriVision (sans l'image) |
| `agriterre:alertes-seuils` | seuils personnels des alertes météo |
| `agriterre:actus-favoris` | actualités mises de côté |
| `agriterre:videos-favoris`, `-historique`, `-playlists` | vidéothèque |
| `agriterre:debats-carnet` | notes personnelles sur les débats |
| `agriterre:calendrier-cultures`, `-evenements` | cultures suivies et événements personnels |
| `agriterre:parcours-profil`, `-etapes`, `-visites` | profil d'apprentissage, étapes cochées, pages vues |
| `agriterre:carnet` | carnet de notes des parcours |
| `agriterre:pro` | espace professionnel complet (format « agriterre-exploitation » v1 : fiche, réglages, 25 collections, journal) |
| IndexedDB `agriterre-pro-fichiers` | photos et fichiers joints de l'espace professionnel (20 Mo max par fichier, images réduites sans EXIF) |
| `agriterre:ai:<rubrique>` | conversations avec l'assistant de la rubrique |

Chaque outil propose l'export (JSON ou CSV) et l'effacement complet de ses données.

## 3. Contenus versionnés (`src/content/`)

| Type | Fichier | Champs principaux |
|---|---|---|
| `Source` | `sources.ts` | id, name, organisation, url, domain, category, level (1-5), access, apiAvailable, licence, status, lastCheckedAt, sections, note |
| `SourceRef` | `lib/types.ts` | title, publisher, url, date, note — rattache toute affirmation à une source |
| `Section` | `sections.ts` | id, title, path, group, persona, aiFocus, sourceCategories, extraSourceIds, suggestions, related |
| `Fiche` / `Crop` | `encyclopedie/` | slug, name, catégorie, rubriques par niveau de lecture, sources, verifiedAt |
| `Article` | `articles/types.ts` | id, sectionId, title, url, intro, blocks (id, heading, body, nature : fait / juridique / débat / proposition), sources |
| `Feature` | `features.ts` | id, name, lot, status (opérationnel, en cours, à configurer…), detail, requires |

Bases documentaires des assistants (`src/generated/connaissances/`, générées depuis `connaissances/`) :

| Fichier | Contenu |
|---|---|
| `index.json` | par collection : id, nom, description, consignes, mode, documents (id = empreinte SHA-256 tronquée, fichier, titre, éditeur, date, URL, pages, taille), nombre de passages |
| `<id>.json` | passages : id, docId, titre, page, texte |
| `loaders.ts` | chargement à la demande côté serveur |

## 3 bis. Contenus fournis par les responsables (`contenus/`)

Fichiers JSON validés par zod au chargement : un fichier invalide fait échouer les tests et la compilation. Format détaillé dans `contenus/README.md`.

| Fichier | Type | Champs principaux |
|---|---|---|
| `videotheque.json` | `Video` | id, titre, plateforme (youtube / vimeo / dailymotion), identifiant, auteur, date, durée, catégories, niveau, parcours, licence, source |
| `debats-positions.json` | `Position` | dossier, acteur, type d'acteur, résumé, date, `documentUrl` https obligatoire, sections concernées |
| `calendrier-echeances.json` | `Deadline` | titre, date, territoire, nature (annonce / texte adopté…), source https |
| `territoires-lieux.json` | `PlaceInput` | nom, type, région (doit exister), coordonnées, `positionExacte`, source https |

## 4. Données externes

| Donnée | Origine | Fraîcheur |
|---|---|---|
| Indicateurs pays et zones | API Banque mondiale v2 | revalidation quotidienne côté serveur, appel direct dans le comparateur ; année de chaque valeur affichée |
| Prévisions météo | Open-Meteo | à la demande ; heure de mise à jour affichée |
| Actualités | flux déclarés dans `NEWS_FEEDS` | revalidation horaire |
| Contours des régions | `public/data/regions-france.geojson` (IGN Admin Express, Licence Ouverte) | statique |
