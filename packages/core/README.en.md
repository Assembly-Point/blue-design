# @blue-design/core

The shared plumbing of Blue Design: JSON calls, Zod schemas, the offline sync engine, local storage, sharing, media and component specifications. No React components here. Français : [README.md](./README.md).

## What is in it

- `api`: `createApiCall` and `ApiError`, one `fetch` helper for every app and the Worker.
- `schemas` and `validate`: the shared Zod schemas and the `validate` helper, which returns a readable error.
- `sync`: `createSyncStore`, the offline queue with retry (`backoffDelay`, `watchOnline`).
- `items`: `createItemSync` and `itemsTransport`, a ready-made list wired to the sync engine.
- `storage`: the storage adapter (IndexedDB, memory). App code never calls `localStorage` directly.
- `share`: `rollup`, `pickTree` and the share views.
- `media`: `openStream`, `listDevices` and `mediaSupported`.
- `spec`: `defineSpec`, `specToHtml` and `specManifest` to describe a component's variants.

## Use it

```ts
import { createApiCall, createItemSync } from '@blue-design/core';
```

Apps import from `@blue-design/core`, or from a subpath declared in `exports` (`./schemas`, `./media`, `./api`, `./storage`, `./share`). Never import a file under `src/` directly: the layout can change.

## Versions and build

One version for all packages (the root `package.json`). See [docs/PACKAGES.md](../../docs/PACKAGES.md) for `npm run build:packages`, `npm run version:packages` and the size budget.

## Test

`npm test -- packages/core` runs the package tests (sync, schemas, sharing, storage).
