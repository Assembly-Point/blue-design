# Review: component contract so new apps and variants plug in cleanly
## Asked
Monitor review. Goal: every app uses APDS; several variants per component with veto; export valid HTML from the builder.
## Evidence
Variants exist in several places (`@apds/variants`, `commands/variants.ts`, `feedback/variants.ts`, `charts/variants.ts`, `tokens/variants.ts`) with no shared shape shown. Builder has its own `registry.ts`/`elements.ts` that may drift from real components. Wiki (Philosophy, Elements, Components, Systems) and the registry are separate lists.
## Plan
- [ ] Define one `ComponentSpec` in `@apds/core` (id, layer, props Zod schema, variants[], states[], a11y notes, i18n keys, demo, wiki copy)
- [ ] Generate from the specs: builder palette, wiki pages, veto page, props tables, and a `/design/components.json`; no hand-maintained second list
- [ ] Add a "every component has all states" check (empty, loading, error, disabled) and a "no hardcoded user strings" check
- [ ] Builder export tested: exported HTML for each spec parses and passes axe
- [ ] Headless split: logic hooks without styles, skins via tokens, so apps can restyle without forking
- [ ] Publish plan: decide private workspace now vs n
