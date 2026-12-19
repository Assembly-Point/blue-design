# Packages: build, version, size

- One version for all packages: the root `package.json`. Bump with `npm run version:packages -- x.y.z`, then `npm install`. Internal dependencies are `^x.y.z`, never `*`; `npm run check:packages` fails otherwise.
- In this repo (and in apps that use the submodule) packages export TypeScript source. `npm run build:packages` also writes `packages/<name>/dist` (ESM, `.d.ts`, css and `.mjs` assets, and a `package.json` whose `exports` point at them). Release with `npm pack packages/<name>/dist`. Source manifests stay `private` so nothing is published by accident.
- `npm run check:package-size` builds, checks that every exported file exists, and compares gzip size per package with `scripts/package-size-budget.json` (measured + 15%). Raise a budget only with the change that needs it (`node scripts/check-package-size.mjs --write` re-measures).
- `system-client` owns its Zod schemas (`@blue-design/system-client/schemas`). The Worker imports them from there, so every package builds on its own and `NOT_BUILDABLE` is empty.
