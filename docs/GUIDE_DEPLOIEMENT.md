# Guide de déploiement

AgriTerre peut être déployé de deux façons :

| | Démonstration statique (GitHub Pages) | Déploiement complet (serveur) |
|---|---|---|
| Contenus, recherche, calculateurs, météo, carte, comparateur | ✅ | ✅ |
| Assistants IA (réponses générées) | ❌ passages documentaires uniquement | ✅ avec `ANTHROPIC_API_KEY` |
| Comptes, communauté, synchronisation | ❌ | ✅ avec Supabase |
| Actualités RSS | figées au moment de la compilation | ✅ mises à jour toutes les heures |
| Coût | gratuit | selon l'hébergeur et l'usage de l'API |

## 1. Démonstration GitHub Pages (déjà en place)

Le workflow `.github/workflows/pages.yml` compile et publie le site à chaque envoi sur la branche principale.

1. Sur GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions** (sinon l'ancien déploiement Jekyll publie le README à la place de l'application).
2. Envoyer un commit, ou lancer le workflow à la main (onglet **Actions → Démo GitHub Pages → Run workflow**).
3. Le site est publié sur `https://<compte>.github.io/<dépôt>/`.

Pour tester l'export en local :

```bash
mv src/app/api /tmp/api-backup
NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Agriculteurs- npx next build
mv /tmp/api-backup src/app/api
npx serve out   # puis ouvrir http://localhost:3000/Agriculteurs-/ (adapter selon l'outil)
```

## 2. Déploiement complet sur Vercel (recommandé)

1. Créer un compte sur vercel.com et importer le dépôt GitHub (framework détecté : Next.js).
2. Renseigner les variables d'environnement (voir `.env.example`) :
   - `ANTHROPIC_API_KEY` : clé créée sur console.anthropic.com (**obligatoire pour l'IA**) ;
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (facultatif : comptes et communauté) ;
   - `NEWS_FEEDS` (facultatif : flux d'actualités) ;
   - `OPEN_METEO_API_KEY` uniquement en cas d'usage commercial.
3. Déployer. Ne **pas** définir `NEXT_PUBLIC_STATIC_EXPORT` sur ce déploiement.

Tout hébergeur Node.js convient aussi : `npm ci && npm run build && npm start` (port 3000 par défaut).

## 3. Supabase (comptes, communauté, données synchronisées)

1. Créer un projet sur supabase.com.
2. Appliquer les migrations dans l'ordre (`supabase/migrations/0001` à `0009`), par l'éditeur SQL ou la CLI : `supabase db push`.
3. Vérifier les extensions `postgis` et `vector` (activées par les migrations).
4. Copier l'URL du projet et la clé `anon` dans les variables `NEXT_PUBLIC_SUPABASE_*`, la clé `service_role` dans `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement).
5. Dans **Authentication → URL configuration**, ajouter l'URL du site.
6. Donner le rôle administrateur au premier compte (`update profiles set role = 'admin' where id = …`) depuis l'éditeur SQL.

Tests locaux des migrations et des politiques RLS : `PGHOST=… PGPORT=… PGUSER=postgres npm run test:db`.

## 4. Flux d'actualités

`NEWS_FEEDS` contient une entrée par flux, séparées par des virgules ou des retours à la ligne :

```
id|Nom affiché|https://exemple.org/flux.xml|categorie|territoire
```

Ne déclarer que des flux publics dont les conditions d'utilisation autorisent la reprise des titres. Seuls le titre, la date, un extrait court et le lien sont affichés.

## 5. Contenus fournis par les responsables

Ajouter vidéos, positions documentées, échéances et lieux dans les fichiers de `contenus/` (format dans `contenus/README.md`), documents des assistants dans `connaissances/`, puis `npm test` et `npm run build`. Un fichier invalide bloque la compilation : rien d'erroné n'est publié.

La liste complète des services externes est dans [SERVICES_EXTERNES.md](SERVICES_EXTERNES.md).

## 6. Après chaque déploiement

- Ouvrir `/statut` : chaque fonctionnalité indique si elle est opérationnelle ou à configurer.
- Lancer `npm run sources:check` depuis un poste connecté et relire le rapport avant de mettre à jour les statuts du registre.
- Lancer les tests de bout en bout contre le site : `E2E_BASE_URL=https://… npm run test:e2e`.
