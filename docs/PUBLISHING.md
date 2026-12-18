# Publish plan: private workspace now, npm later

Decision (2026-12-17): keep every `@blue-design/*` package private in this npm workspace for now. Apps
inside the repo import them by name and get the TypeScript source directly (`exports` point at
`src/*.ts`), so there is no build step and no version to bump.

## Why not publish yet
- Only our own apps use the packages. A published API is a promise; the specs and variants are
  still moving (see `handoffs/`).
- Publishing needs a build to JavaScript plus declaration files for each package. Today none has one.
- Outside apps (Folding, Hexalt, Storage, Blue List, Chess, Autobots, vvd-*) can already read the
  catalogue without code: `https://alderoberge.com/design/components.json`, generated from the specs.

## What triggers publishing
Publish when a repo outside this workspace needs to import the code and a git dependency is no
longer enough (more than two outside consumers, or a CI that cannot reach this repo).

## Order and steps when that day comes
1. `@blue-design/tokens` and `@blue-design/core` first (no UI dependencies), then `@blue-design/specs`, `@blue-design/ui`, the rest.
2. Add a `tsup` or `vite build` step per package, `dist/` plus `.d.ts`, and point `exports` at it.
3. Scope `@blue-design` on npm (or GitHub Packages, private) and use Changesets for versions.
4. Keep `private: true` on apps, the worker and anything holding secrets or project data.
5. CI: publish from `main` only after `npm run check` passes.

Until then: add new components as specs in `packages/specs`, never as a second list.
