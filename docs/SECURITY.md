# Sécurité et protection des données

## Secrets

- Aucun secret dans le code. Les clés sont lues depuis l'environnement (`.env.local` en local, variables du fournisseur en production) ; `.env*` est ignoré par git, seul `.env.example` (vide) est versionné.
- `ANTHROPIC_API_KEY` et `SUPABASE_SERVICE_ROLE_KEY` ne sont utilisées que côté serveur. Seules les variables `NEXT_PUBLIC_*` (URL et clé publique Supabase) atteignent le navigateur.
- La démonstration GitHub Pages ne contient aucune clé : l'IA n'y est pas disponible.

## Base de données

- Sécurité au niveau des lignes (RLS) activée sur **toutes** les tables du schéma public ; un test l'impose (`npm run test:db`).
- Données privées (exploitations, parcelles, conversations IA, projets d'orientation) : accès réservé au propriétaire ou aux membres de l'exploitation.
- Contenus éditoriaux : lecture publique des contenus publiés ; écriture réservée aux rôles éditeur et administrateur ; suppression réservée à l'administrateur.
- Rôles : membre, élève, professionnel, enseignant, chercheur, éditeur, modérateur, admin. Un utilisateur ne peut pas modifier son propre rôle (déclencheur `protect_profile_role`).

## API et IA

- Validation stricte des entrées (zod), pièces jointes limitées à 8 Mo (PDF, texte).
- Limite de débit : 20 questions par tranche de 10 minutes et par client sur `/api/assistant`. Cette limite est en mémoire : en déploiement multi-instances, utiliser un stockage partagé.
- **Injection d'instructions** : les documents, pages web et résultats d'outils sont présentés au modèle comme des données ; le prompt système impose de ne jamais suivre de consigne qu'ils contiennent ni de révéler les instructions internes.
- Recherche web limitée aux domaines du registre autorisés pour la rubrique.
- Les fichiers analysés ne sont pas stockés. La journalisation des échanges est désactivée par défaut (`AI_LOGGING=off`) et ne conserve aucune donnée d'identification.

## Bases documentaires des assistants

- Les documents sont choisis par les responsables et versionnés dans le dépôt ; aucune modification n'est possible depuis le site.
- Les passages envoyés au modèle sont sélectionnés **côté serveur** : un visiteur ne peut pas injecter de faux « documents » dans les réponses.
- Le contenu des documents est encadré comme donnée (protection contre l'injection d'instructions).
- Route `/api/documents` : validation des entrées, limite de débit (30 requêtes / 10 min), aucune journalisation des échanges.

## Modules d'extension

- **AgriVision** : image redimensionnée dans le navigateur (EXIF supprimé), consentement explicite, 5 Mo maximum, 10 analyses / 10 min, ni stockage ni journalisation ; aucune dose ni produit phytosanitaire dans les réponses ; un diagnostic certain n'est jamais affiché.
- **Vidéothèque** : lecteurs chargés seulement au clic (aucun traceur avant), domaines sans cookies (youtube-nocookie, Vimeo `dnt=1`).
- **Contenus fournis** (`contenus/`) : validation stricte, URL https obligatoires, positions de débat liées à un document vérifiable.
- **Territoires** : la position d'une exploitation privée est arrondie à 0,01° sauf accord explicite (`positionExacte`).
- **Calendrier** : export iCalendar généré localement ; aucune donnée envoyée.

## Espace professionnel (AgriTerre Exploitation)

- **Sans compte** : toutes les données restent sur l'appareil (localStorage, IndexedDB). Aucun envoi automatique ; la météo reçoit un point arrondi à ~1 km.
- **Rôles** : 8 rôles, droits par catégorie (lire, écrire, exporter, gérer) définis une seule fois (`farm_role_permissions`, miroir de `src/lib/pro/permissions.ts`) et appliqués par RLS via `farm_can`. Un salarié ne lit pas l'économie, un comptable ne lit pas les parcelles, un accès expiré ne donne plus rien, l'export est limité aux catégories autorisées. Testé dans `supabase/tests/rls_test.sql`.
- **Journaux** (`farm_change_log`, `farm_audit_logs`) : ajout seul, aucune modification ni suppression possible, lecture par les responsables.
- **Assistants IA** : aucune catégorie de données partagée par défaut ; l'utilisateur voit le texte exact envoyé ; contexte limité à 80 000 caractères ; données encadrées comme données ; aucune action appliquée sans validation ; conversations privées à chaque utilisateur (RLS) ; rien n'est journalisé côté serveur ; 20 requêtes / 10 min. Les données ne servent pas à entraîner de modèle.
- **Lecture de documents** : PDF ou image (≈10 Mo), 10 requêtes / 10 min, ni stockage ni journalisation ; aucune valeur enregistrée sans validation.
- **Fichiers importés** (JSON, CSV, GeoJSON) : validés champ par champ ; un fichier invalide ne modifie rien ; GeoJSON hors WGS 84 refusé.
- **Connecteurs** : aucun actif ; la table `external_integrations` ne contient aucun secret.
- **Dictée vocale** : `Permissions-Policy: microphone=(self)` (site uniquement) ; certains navigateurs transmettent l'audio à leur service de reconnaissance, ce qui est signalé à l'écran.

## Navigateur

- En-têtes : `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` (caméra et micro désactivés).
- Rendu Markdown sans HTML brut ; liens filtrés (`http`, `https`, ancres et liens internes uniquement) ; liens externes en `noopener noreferrer`.
- Flux d'actualités : texte nettoyé de toute balise, liens `javascript:` rejetés, seules les URL `https` sont acceptées dans la configuration.
- Popups de la carte : contenu échappé.

## Données personnelles et mineurs

- Minimisation : sans compte, tout reste sur l'appareil (localStorage) ; chaque outil permet l'export et l'effacement.
- Météo : coordonnées arrondies à 0,01° (environ 1 km) ; géolocalisation uniquement à la demande.
- Communauté : publication réservée aux membres, modération, signalement, pas de localisation précise ; charte affichée.
- Orientation : aucun identifiant Parcoursup n'est demandé, aucun vœu n'est saisi ni transmis ; seuls les liens officiels sont proposés.

## Signaler une vulnérabilité

Ouvrir un ticket privé (GitHub Security Advisories) sur le dépôt plutôt qu'un ticket public.

## Points d'attention avant une mise en production

- Remplacer la limite de débit en mémoire par un stockage partagé (Redis, Upstash…).
- Ajouter une politique de sécurité du contenu (CSP) adaptée aux domaines effectivement utilisés (tuiles OSM, Open-Meteo, Banque mondiale, Supabase).
- Appliquer les migrations sur Supabase et relire les politiques RLS avec le cas d'usage réel.
