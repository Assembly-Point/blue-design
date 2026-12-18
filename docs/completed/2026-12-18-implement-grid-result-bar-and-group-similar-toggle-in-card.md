---
id: 2026-12-18-implement-grid-result-bar-and-group-similar-toggle-in-card
kind: implement
app: phototech-grid
title: Grid result bar and group-similar toggle in CardGrid
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-45
created: 2026-12-18T01:50:09.618Z
claimed: 2026-12-18T01:50:51.175Z
heartbeat: 2026-12-18T02:03:30.928Z
deadline: 2026-12-18T02:20:51.175Z
pr: https://github.com/Assembly-Point/apds/pull/99
completed: 2026-12-18T02:07:21.228Z
---

# Implement: grid result bar and "group similar" in CardGrid

Gap (high): reference Recherche shows "Résultats : 34 872 photos · 5 158 vidéos", a Trier select, a Grouper par select, a "Grouper les similaires" toggle, and cards with "2 photos similaires" plus a count badge on the thumbnail. Evidence: `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/ref-search.png`.

Files to change (APDS):
- `packages/data/src/CardGrid.tsx` (226 lines): add an optional result bar above the grid (count line from props, sort and group-by selects as slots, not hardcoded).
- `packages/data/src/CardGrid.tsx` badge prop already exists: use it for the similar count.
- Strings: `packages/data/src/catalog.ts` (fr first, en second). Québec French, no em dash.

Reference to port from: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` (search "similaires", "Grouper les similaires").

Do:
1. Props `resultLabel?: string` and `toolbar?: ReactNode` on CardGrid; render them in a row above the grid. Do not hardcode French.
2. Optional `groupSimilar?: { active: boolean; onToggle: () => void }` shows a toggle button with an icon (every button has an icon).
3. Per-card `similarCount` through the existing `badge` prop (no new prop).

Acceptance:
- Vitest in `packages/data/src/CardGrid.test.tsx`: given 3 rows, the result label text is rendered, and clicking the toggle calls onToggle once. Assert outcomes, not copy.
- Screenshot at https://alderoberge.com/design/demo/data (after deploy) at 1280 and 390, light and dark, in `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/`.
- `npx biome check --write` on changed files.

## Log

## Retro

Would have: checked shot.mjs eval scroll first (inner scroll container, eval silently did nothing), used a Playwright probe with onboarding localStorage seed sooner. Verified: vitest, tsc, biome, check.mjs, check-layers, build, 5 PNGs. Not done: sort/group-by select in toolbar not wired in demo; ungrouped cards have no header. WISH: shot.mjs --scroll-container css flag to scroll inner panels; a shot.mjs --seed default already covers onboarding but eval scroll is silent on failure. WISH: CLAUDE.md global says Haiku 5.5 for co-author, implementer role says 4.5; pick one.
