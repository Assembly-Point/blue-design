# Open follow-ups (one line each, with the exact command or decision that finishes it). Add at the bottom.

- Check the Comparisons page in light mode and on a phone, and verify the competitor ratings against current docs (handoffs/2026-12-17-2025-claude-comparisons-page.md).
- 2026-12-17 claude: swarm left 25 partial roadmap slices (Documents component, palette AI mode, site i18n pages).
- [ ] Wire a FileDropZone demo (page + area, link/import toggle) into apps/demo and check drag overlay in a browser; image converters (OffscreenCanvas) are untested in tests
- [ ] packages/feedback ErrorBlock.tsx: switch to useCopy from @apds/ui (add the dependency first)
- 2026-12-17 claude: swarm left 25 partial roadmap slices (ThemePicker not mounted in shell Settings, Documents component, palette AI mode, site i18n pages); packages/tokens first-paint test fails (apps/*/index.html script differs from FIRST_PAINT_SCRIPT); ui Particles.tsx vs particles.ts casing clash.
- [ ] Wire a FileDropZone demo (page + area, link/import toggle) into apps/demo and check drag overlay in a browser; image converters (OffscreenCanvas) are untested in tests
- 2026-12-17 specs: migrate `commands`, `feedback`, `charts`, `tokens` variants into `packages/specs` (one `defineSpec` each, then delete their `variants.ts`); test: `npx vitest run packages/specs`.
- [x] FileDropZone demo wired in apps/demo Showcase (FilesDemo.tsx), checked in browser; image converters run (webp). Still untested: real OS drag, folder drops
- 2026-12-17: Vetos removed; still to do: pick one winner per component in each variants file and delete the rest. Drop the D1 table with migration DROP TABLE vetos once Alex agrees.
- 2026-12-17 claude: /tests console panel and test report are done; still missing: Server log tail (worker log capture) and Playwright report (see handoffs/2026-12-17-1615-claude-tests-and-console.md). Visual check of /tests on phone and desktop not done.
- 2026-12-17: delete unused MaterialDemo and QualityCompareDemo in packages/three/src/componentDemos.tsx
- 2026-12-17 claude: a11y e2e (e2e/a11y.spec.ts) is green for serious/critical on all 30 routes x light/dark x phone/desktop. Open: (1) packages/shell/src/Nav.tsx overflow "More" button sits inside role=tablist, so axe reports aria-required-children on some widths: move it out of the tablist or give it a valid pattern; (2) /design/comparisons has color-contrast switched off on purpose (it copies other libraries' own button and tab colors); (3) moderate and minor axe findings are not listed yet: run `E2E_BASE_URL=http://localhost:8796 npx playwright test e2e/a11y.spec.ts` after temporarily widening the impact filter.
- 2026-12-17 claude: packages/data DataTable: DataTable sort header goes neutral, ascending, then toggles ascending/descending (it never returns to neutral by click); decide if a third click should clear the sort.
- 2026-12-17 claude: Playwright axe run needs a local server: `npx wrangler dev --port 8796` after `npm run build`, then `$env:E2E_BASE_URL = 'http://localhost:8796'; npx playwright test e2e/a11y.spec.ts`.
- 2026-12-17 claude: apps/site/src/pages.tsx text is English only; add fr strings to the Components gallery and roadmap page.
