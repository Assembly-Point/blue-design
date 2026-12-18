---
id: 2026-12-18-implement-generic-variant-preview-route-so-every-catalog-v
kind: implement
app: variant-preview
title: Generic variant preview route so every catalog variant can be seen and screenshotted
priority: 1
budget_min: 35
attempts: 1
status: completed
agent: impl-66
created: 2026-12-18T03:14:31.565Z
claimed: 2026-12-18T03:24:21.957Z
heartbeat: 2026-12-18T03:29:44.690Z
deadline: 2026-12-18T03:59:21.957Z
pr: https://github.com/Assembly-Point/apds/pull/148
completed: 2026-12-18T03:32:36.414Z
---

Recurring blocker: components registered as catalog variants (packages/*/src/catalog.ts, the 'variant' ids like inspector-docked, job-queue-panel, DemoShell 'Cadre complet') are not mounted on any built route, so authors cannot take proof screenshots (the builder canvas drew JobQueue as an empty box; inspector-docked and DemoShell never rendered). Build /design/demo/variant/<id>/ (or /design/demo/variants/?id=<id>) that renders ANY catalog variant with its sample props in a clean frame, with controls for light/dark and width (390 / 768 / 1280 presets), the variant id list on the index page /design/demo/variants/ (grouped by package, searchable) linking to each. Look at how the builder palette instantiates variants (apps/site/src/Builder*.tsx, packages/*/src/catalog.ts, the empty-box bug in the builder canvas: find why a variant with required props renders nothing and give every variant default sample props or a 'needs props' message instead of an empty box) and reuse that mechanism. Routes: add to scripts/routes.mjs (a dynamic id needs a query param or a generated folder per id: generate one static folder per variant id at build time from the catalog, see scripts/build.mjs and scripts/routes.mjs). Update docs/roles/implementer.md in C:\Users\demersa\Documents\GitHub\apds-parity with a line 'Every variant is previewable at /design/demo/variant/<id>/' (that file is outside git here: edit it directly with the Edit tool, no PR). Acceptance: shot.mjs PNGs at 1280x900 and 390x800 light and dark of three variants that were previously invisible (inspector-docked, job-queue-panel, DemoShell cadre complet) all rendering real UI, and a Vitest test that every catalog variant has a renderable preview entry (no empty box).

## Log

- 03:29 vitest+biome green; running prod build
- 03:29 root cause: Windows case-insensitive FS, import ./VariantPreview hit variantPreview.ts (helper); renamed helper to variantPreviewModel.ts
- 03:24 impl-66 resumed; reading diff
- 03:23 released (attempt 1): Proof gate not met. Built: /demo/variants index and /demo/variant/<id> (routes.tsx, VariantPreview.tsx, variantPreview.ts), build.mjs writes one folder per variant id (122 ids, clash-safe previewId), builder variantToDef throws on empty render so Canvas shows its error note, vitest variantPreview.test.tsx passes (4). Blocker: in the prod build both pages show 'Something went wrong' with React error #130 (element type undefined), reproduced for the index too, so the bug is in the shared page code or a catalog import, not the variant render. Not found in 10 min. Worktree C:/Users/demersa/Documents/GitHub/apds-variant-preview on agent/variant-preview, uncommitted. Next: run the dev server (vite) to get the component stack for #130. WISH: a dev-mode build script (scripts/build.mjs --dev) so React errors show the component name.
- 03:23 preview page crashes in prod build (React #130), failing
- 03:20 clash-safe slugs; running tests, build
- 03:19 code written (routes, page, builder fallback, build folders, test); installing+testing
- 03:15 claimed; studying catalog + routes
## Retro

Root cause was a case-only file clash (VariantPreview.tsx vs variantPreview.ts) on Windows; check sibling names first. Proof at 1280/390 light/dark done. Frame light/dark toggle follows ?mode= not the site theme (follow-up in handoff). WISH: a check script that fails when two files in one folder differ only by case; a shot.mjs flag to set ?mode=dark on the URL.
