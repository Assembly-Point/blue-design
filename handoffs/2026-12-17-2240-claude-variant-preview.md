# Variant preview route (continued by impl-66)

## Asked
Every catalog variant viewable on a built route (/design/demo/variants/ and /design/demo/variant/<id>/), so proof screenshots can be taken. Predecessor left the prod build showing "Something went wrong".

## Plan
- [x] Read predecessor diff, run Vite dev, reproduce
- [x] Root cause: on Windows (case-insensitive FS) `import('./VariantPreview')` resolved to `variantPreview.ts` (helper) because Vite tries `.ts` before `.tsx`. Export undefined, React #130.
- [x] Rename helper to `variantPreviewModel.ts` (+ test) so the names differ by more than case
- [x] Per-variant error boundary and "could not be rendered" note (already present, verified wired)
- [x] vitest, biome, scripts/check.mjs, check-layers, tsc, build
- [x] Proof PNGs (index, inspector-docked, job-queue-panel, shell-frame; 1280 and 390; light and dark)
- [ ] Commit, push, PR, ship task

## Decisions
- Helper renamed rather than the page, so `./VariantPreview` resolves to the .tsx on every OS.
- WIDTH_LABELS typed `as const satisfies` to fix the tsc key error on `t()`.

## Files touched
apps/site/src/demo/VariantPreview.tsx, apps/site/src/demo/variantPreviewModel.ts (renamed), apps/site/src/demo/variantPreviewModel.test.tsx (renamed), apps/site/src/demo/routes.tsx, apps/site/src/i18n.ts, apps/site/package.json, package-lock.json, packages/variants/src/registry.ts, apps/builder/src/registry.ts, scripts/build.mjs, scripts/routes.mjs, CHANGELOG.md

## Changelog line
Every catalog variant has its own preview page (/design/demo/variant/<id>/); the index at /design/demo/variants/ lists them by package with a search.

## Retro
- Duration: about 75 min across two agents.
- Verified how: vitest (touched files), biome, check.mjs, check-layers, tsc, full build, shot.mjs proof at 1280 and 390, light and dark, PNGs read.
- Wasted time on: a dev-only probe chasing an empty `<main>` for 20 min; the real cause was the file-name clash visible in the browser network log.
- Faster next time: on Windows, check `import` of a name against sibling files that differ only by case.
- Perfect? no.
- Follow-up: the frame's light/dark toggle reads `?mode=` from the URL, not the site theme, so a `--dark` shot shows the site dark while the toggle stays on light. Fix: derive the initial mode from the site theme or add `?mode=dark` to the proof links. Also the 4 console errors in each page are API 502s from the worker not running locally.
