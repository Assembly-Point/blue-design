# @blue-design/data

The data views of Blue Design: tables, card grids, sheets, kanban, calendar, gantt, mind map, tree and inspector, all built on one entity store. Français : [README.md](./README.md).

## What is in it

- Views: `DataTable`, `CardGrid`, `SheetTable`, `Kanban`, `Calendar`, `Gantt`, `MindMap`, `Tree` and `Hierarchy`, with `ViewTabs` to switch between them.
- Documents and files: `Documents`, `ImageViewer`, `WatchedFolder`, `ShareList`.
- Work queues: `Queue`, `JobQueue`, `JobPipeline`, `TriageList`.
- Entity store: `defineEntity`, `createWorld`, `useQuery`, `runQuery`, and `persistWorld` / `restoreWorld` for local saving.
- Fields: `fieldsFromSchema` describes a schema for the Inspector, and `coerceField` converts input.
- Pure models (no React): `ganttBars`, `moveBar`, `resizeBar`, `readDocument`, `sanitizeHtml`.

## Use it

```ts
import { createWorld, defineEntity, DataTable, useQuery } from '@blue-design/data';
```

Every public symbol must be re-exported from `src/index.ts`, or no app can import it. The `./variants` subpath exposes the view variants.

## Dependencies

`@blue-design/core`, `@blue-design/commands`, `@blue-design/i18n` and `@blue-design/ui`. React 19 is a peer dependency.

## Versions and build

One version for all packages (the root `package.json`). See [docs/PACKAGES.md](../../docs/PACKAGES.md).

## Test

`npm test -- packages/data` runs the view and store tests.
