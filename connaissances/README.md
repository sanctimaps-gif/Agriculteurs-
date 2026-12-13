# Sources fournies aux assistants

Les assistants d'AgriTerre ne sont **pas modifiables depuis le site**. Leurs documents sont choisis par le propriétaire du projet et versionnés ici.

## Ajouter des documents à un assistant

1. Déposer les fichiers dans `connaissances/<identifiant-assistant>/` (par exemple `connaissances/agribio/`). Formats : PDF avec texte, Word `.docx`, `.txt`, `.md`, `.csv`, `.html`.
2. Facultatif : un fichier `<nom-du-fichier>.meta.json` à côté du document pour préciser `{"titre": "...", "editeur": "...", "date": "AAAA-MM-JJ", "url": "https://..."}`.
3. Lancer `npm run connaissances` : le texte est extrait, découpé en passages et indexé dans `src/generated/connaissances/` (et `public/connaissances/` pour le mode hors ligne).
4. Committer le tout. Un test vérifie que l'index correspond exactement aux fichiers présents.

## Modes (fichier `assistants.json`)

- `documents_uniquement` : l'assistant répond **seulement** à partir des documents fournis (aucune recherche web, aucune autre base). S'il ne trouve pas, il le dit.
- `documents_en_priorite` : les documents fournis sont consultés en premier, puis la bibliothèque AgriTerre et les sources autorisées de la rubrique.

Une collection peut aussi définir un assistant documentaire indépendant : `{ "id": "mon-guide", "nom": "...", "description": "...", "consignes": "...", "mode": "documents_uniquement" }`.

Les PDF scannés sans couche texte ne sont pas lisibles (pas d'OCR).
