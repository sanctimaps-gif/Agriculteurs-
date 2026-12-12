# AgriTerre

> « Comprendre l'agriculture, apprendre de la terre, construire demain. »

Plateforme de référence consacrée à l'agriculture française, européenne et mondiale : encyclopédie, territoires, acteurs, statistiques sourcées, AgriBio, AgriOrientation, outils professionnels, cartographie, communauté et **un assistant IA spécialisé dans chaque rubrique**.

Documentation complète : voir `docs/` (architecture, sources, dictionnaire de données, assistants IA, sécurité, déploiement) — complétée lot par lot.

## Démarrage rapide

```bash
npm install
cp .env.example .env.local   # renseigner les clés (facultatif pour démarrer)
npm run dev                  # http://localhost:3000
```

Sans aucune clé, l'application fonctionne en **mode local** : contenus, recherche, calculateurs, favoris et données personnelles stockées sur l'appareil. Les assistants IA renvoient alors uniquement les passages documentaires (mode dégradé signalé).

## Tests

```bash
npm test            # tests unitaires (Vitest)
npm run test:db     # migrations + tests RLS sur PostgreSQL local (PGHOST/PGPORT/PGUSER)
npm run test:e2e    # tests de bout en bout (Playwright)
```

État détaillé des fonctionnalités : page `/statut` de l'application.
