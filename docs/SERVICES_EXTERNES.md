# Services externes à configurer

Aucun de ces services n'est simulé : tant qu'il n'est pas configuré, la fonctionnalité correspondante affiche « à configurer » ou « indisponible ».

| Service | Variable(s) | Active | Statut actuel |
|---|---|---|---|
| Anthropic (Claude) | `ANTHROPIC_API_KEY`, `AGRITERRE_MODEL` | réponses des 25 assistants, orchestrateur, AgriVision, 9 assistants et lecture de documents de l'espace professionnel | à configurer (démonstration sans clé) |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | comptes, communauté, synchronisation des données d'exploitation, contributions | à configurer (migrations prêtes et testées) |
| Flux d'actualités | `NEWS_FEEDS` | En direct, actualités | à configurer |
| Open-Meteo | `OPEN_METEO_API_KEY` (usage commercial seulement) | météo, alertes, Lab | opérationnel en usage non commercial |
| Banque mondiale | — | chiffres, Observatoire, Comparateur | opérationnel |
| Prix de marché (FranceAgriMer, agridata) | — | En direct, marchés | non connecté (liens officiels seulement) |
| Agreste, Eurostat, FAOSTAT | — | séries régionales et européennes | non connectés |
| Embeddings (Voyage AI) | `VOYAGE_API_KEY` | recherche vectorielle | non implémenté |
| Tuiles cartographiques | — | OpenStreetMap (usage modéré) ; prévoir un fournisseur pour un trafic important | opérationnel |
| Connecteurs de l'espace professionnel (logiciels de gestion, comptabilité, capteurs, machines, déclarations) | — | import automatique de données d'exploitation | aucun actif : échanges par CSV / GeoJSON / JSON (voir INTEGRATIONS.md) |
| Météo-France | `METEO_FRANCE_API_KEY` | vigilance officielle | non intégré |
