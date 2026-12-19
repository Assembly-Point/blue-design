# @blue-design/data

Les vues de données de Blue Design : tableaux, grilles de cartes, feuilles, kanban, calendrier, gantt, carte mentale, arbre et inspecteur, tous branchés sur un même magasin d'entités. English: [README.en.md](./README.en.md).

## Ce qu'on y trouve

- Vues : `DataTable`, `CardGrid`, `SheetTable`, `Kanban`, `Calendar`, `Gantt`, `MindMap`, `Tree` et `Hierarchy`, avec `ViewTabs` pour passer de l'une à l'autre.
- Documents et fichiers : `Documents`, `ImageViewer`, `WatchedFolder`, `ShareList`.
- Files de travail : `Queue`, `JobQueue`, `JobPipeline`, `TriageList`.
- Magasin d'entités : `defineEntity`, `createWorld`, `useQuery`, `runQuery`, et `persistWorld` / `restoreWorld` pour la sauvegarde locale.
- Champs : `fieldsFromSchema` décrit un schéma pour l'inspecteur, et `coerceField` convertit une saisie.
- Modèles purs (sans React) : `ganttBars`, `moveBar`, `resizeBar`, `readDocument`, `sanitizeHtml`.

## Utiliser

```ts
import { createWorld, defineEntity, DataTable, useQuery } from '@blue-design/data';
```

Chaque symbole public doit être réexporté par `src/index.ts`, sinon aucune app ne peut l'importer. Le sous-chemin `./variants` expose les variantes des vues.

## Dépendances

`@blue-design/core`, `@blue-design/commands`, `@blue-design/i18n` et `@blue-design/ui`. React 19 est une peer dependency.

## Versions et build

Une seule version pour tous les paquets (le `package.json` racine). Voir [docs/PACKAGES.md](../../docs/PACKAGES.md).

## Tester

`npm test -- packages/data` lance les tests des vues et du magasin.
