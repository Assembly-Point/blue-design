# @blue-design/core

Le plomberie partagée de Blue Design : appels JSON, schémas Zod, moteur de synchronisation hors ligne, stockage local, partage, médias et spécifications de composants. Aucun composant React ici. English: [README.en.md](./README.en.md).

## Ce qu'on y trouve

- `api` : `createApiCall` et `ApiError`, un seul assistant `fetch` pour toutes les apps et le Worker.
- `schemas` et `validate` : les schémas Zod partagés et l'aide `validate` qui renvoie une erreur lisible.
- `sync` : `createSyncStore`, la file d'attente hors ligne avec reprise (`backoffDelay`, `watchOnline`).
- `items` : `createItemSync` et `itemsTransport`, la liste prête à l'emploi branchée sur le moteur de synchronisation.
- `storage` : l'adaptateur de stockage (IndexedDB, mémoire). Le code d'app n'appelle jamais `localStorage` directement.
- `share` : `rollup`, `pickTree` et les vues de partage.
- `media` : `openStream`, `listDevices` et `mediaSupported`.
- `spec` : `defineSpec`, `specToHtml` et `specManifest` pour décrire les variantes d'un composant.

## Utiliser

```ts
import { createApiCall, createItemSync } from '@blue-design/core';
```

Les apps importent depuis `@blue-design/core` (ou depuis un sous-chemin déclaré dans `exports` : `./schemas`, `./media`, `./api`, `./storage`, `./share`). Ne jamais importer un fichier de `src/` directement : la disposition peut changer.

## Versions et build

Une seule version pour tous les paquets (le `package.json` racine). Voir [docs/PACKAGES.md](../../docs/PACKAGES.md) pour `npm run build:packages`, `npm run version:packages` et le budget de taille.

## Tester

`npm test -- packages/core` lance les tests du paquet (synchronisation, schémas, partage, stockage).
