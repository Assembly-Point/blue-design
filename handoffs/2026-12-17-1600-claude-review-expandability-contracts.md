# Review: component contract so new apps and variants plug in cleanly

## Asked

Monitor review. Goal: every app uses Blue Design; several variants per component with veto; export valid HTML from the builder.

## Evidence

Variants exist in several places (`@blue-design/variants`, `commands/variants.ts`, `feedback/variants.ts`, `charts/variants.ts`, `tokens/variants.ts`) with no shared shape shown. Builder has its own `registry.ts`/`elements.ts` that may drift from real components. Wiki (Philosophy, Elements, Components, Systems) and the registry are separate lists.

## Plan

- [x] Define one `ComponentSpec` in `@blue-design/core` (id, layer, props Zod schema, variants[], states[], a11y notes, i18n keys, demo, wiki copy) (046a9e2: `packages/core/src/spec.ts`, 11 builder elements migrated into `packages/specs`)
- [x] Generate from the specs: builder palette, wiki pages, veto page, props tables, and a `/design/components.json`; no hand-maintained second list (046a9e2 f6ce5c6: builder palette, wiki catalogue (Elements page), Vetos variants, `/design/components.json` via `scripts/build.mjs`; Components page has no specs yet)
- [x] Add a "every component has all states" check (empty, loading, error, disabled) and a "no hardcoded user strings" check (046a9e2 74aad1f: `specIssues` + `packages/specs/src/specs.test.ts` (states, a11y, fr/en, i18n keys, no literal strings in `el`); runs in `npm test`)
- [x] Builder export tested: exported HTML for each spec parses and passes axe (f6ce5c6: `apps/builder/src/export-a11y.test.ts` (jsdom + axe, every spec and variant; colour contrast not checked, jsdom has no layout))
- [x] Headless split: logic hooks without styles, skins via tokens, so apps can restyle without forking (74aad1f: `headless()` / `specToHtml({headless:true})` drop inline style, skin only via `--ap-*` tokens (tested); hooks for stateful components come when those are specced)
- [x] Publish plan: decide private workspace now vs n (37821a0: `docs/PUBLISHING.md`, private workspace now)
## Status

Done for the 11 builder elements. Left: migrate the package components (`commands`, `feedback`, `charts`, `tokens` variants) to specs one by one.
