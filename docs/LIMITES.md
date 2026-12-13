# Limites fonctionnelles et réglementaires de l'espace professionnel

AgriTerre Exploitation aide à organiser et à tenir des données. **Il ne remplace ni un conseiller, ni un vétérinaire, ni un comptable, ni l'administration.**

## Réglementation

- L'application ne déclare jamais une exploitation, une parcelle, une intervention ou un produit « conforme ».
- Un produit enregistré en stock ou dans une intervention n'est jamais présumé autorisé : vérifier l'autorisation (par exemple sur le catalogue officiel des produits phytopharmaceutiques) et les conditions d'emploi.
- Le carnet d'interventions aide à tenir un registre ; sa conformité au format exigé (registre phytosanitaire, cahier d'épandage, registre d'élevage…) relève de l'utilisateur.
- Un calcul d'irrigation est une estimation, pas une autorisation de prélèvement.
- AgriRéglementation renvoie aux textes officiels et signale les points à vérifier ; il n'interprète pas un cas individuel avec certitude.

## Agronomie, élevage, diagnostic

- Les calculateurs affichent formule, unités, hypothèses et limites ; ils ne remplacent pas un plan de fumure, un bilan réglementaire ou un conseil.
- Les périodes de culture sont indicatives et varient selon la région, la variété et l'année.
- Aucun diagnostic vétérinaire ou phytosanitaire n'est posé comme certain, notamment sur la seule base d'une photo. En cas de doute sanitaire : vétérinaire, conseiller, laboratoire.

## Données et calculs

- Mesuré, déclaré, estimé, prévisionnel et simulé sont toujours séparés ; un rendement ou une marge indique les données utilisées et ce qui manque.
- Une prévision météo n'est pas une observation ; les 7 jours « passés » sont des valeurs de modèle (Open-Meteo), pas des relevés de station.
- Les simulations donnent des ordres de grandeur selon vos hypothèses ; elles ne garantissent aucun résultat.
- Gaz à effet de serre, stockage de carbone et biodiversité ne sont pas calculés tant qu'une méthode reconnue n'est pas intégrée.
- Un contour dessiné sur la carte n'a aucune valeur cadastrale ou juridique ; la surface calculée est approximative (projection sphérique).

## Économie

- Ce n'est pas un logiciel de comptabilité certifié ; les montants ne valent pas pièce comptable.
- Réel, estimé, prévision et simulation sont séparés ; la marge « réelle » n'utilise que des montants réels.

## Technique

- Sans compte configuré, les données ne sont que sur l'appareil : sauvegarder régulièrement (export JSON). Effacer les données du navigateur efface l'espace.
- Les photos et fichiers joints restent sur l'appareil et ne sont pas inclus dans l'export JSON.
- Les rôles (salarié, comptable…) ne sont appliqués entre utilisateurs qu'avec la base de données (Supabase, politiques RLS) ; sur un appareil seul, ils servent à prévisualiser.
- Sans réseau : la saisie fonctionne ; le fond de carte, la météo, les assistants IA et la lecture de documents sont indisponibles.
- La dictée vocale dépend du navigateur ; certains navigateurs transmettent l'audio à leur propre service de reconnaissance.
- Aucun connecteur externe n'est actif (voir [INTEGRATIONS.md](INTEGRATIONS.md)).
