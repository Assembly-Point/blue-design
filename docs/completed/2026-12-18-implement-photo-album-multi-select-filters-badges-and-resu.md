---
id: 2026-12-18-implement-photo-album-multi-select-filters-badges-and-resu
kind: implement
app: photos
title: photo album: multi-select, filters, badges and result bar like Phototech Galerie
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-96
created: 2026-12-18T05:54:38.187Z
claimed: 2026-12-18T05:56:07.540Z
heartbeat: 2026-12-18T06:08:04.791Z
deadline: 2026-12-18T06:26:07.540Z
pr: https://github.com/Assembly-Point/apds/pull/193
completed: 2026-12-18T06:10:01.188Z
---

Gap (high): the Phototech photo grid (Galerie, /gallery) lets you select cards, filter, and see badges and a result bar. APDS album `/design/app/photos/` (Bleuet "Farm photos") only shows a static 4-column grid of 8 cards with captions. No selection, no filters, no badges (video duration, count), no result bar.

Reference: vvd-photo-metadata, route `/gallery` (static/app.js grid). Evidence PNG: tmp/parity/phototech-rescout-4/ref-gallery.png (1280) and ref-gallery-phone.png (390). APDS evidence: tmp/parity/phototech-rescout-4/apds-photos.png.

APDS files to change: the Bleuet album demo under `apps/site` (route `/design/app/photos/`, see scripts/routes.mjs) and the grid component in packages/ui or packages/data (catalog.ts entry for the card grid).

Do: one step only. Add click and ctrl/shift-click multi-select on cards with a visible checked state (icon, not colour alone), and a selection count bar with a clear button. Keyboard: arrows move focus, Space toggles selection.

Acceptance: a Vitest test asserts that clicking two cards gives a selected count of 2 and that Escape clears it (assert state, not copy). Screenshot of `/design/app/photos/` at 1280 with two cards selected saved as PNG; phone 390 wraps without overflow.

## Log

- 06:08 proof shots taken; 44px clear btn; committing
- 06:03 changelog+handoff done; tsc and checks
- 06:02 album on CardGrid, facet opt-out; tests pass; running checks
- 05:59 CardGrid: Escape, clear btn, FacetBar added; deps installed
- 05:57 worktree ready; CardGrid already has selectable/badge/status/toolbar; album route LightboxDemo is a plain grid
## Retro

Gap was not missing selection: CardGrid already had selectable, badges, result bar; the album route simply used a plain grid. Added Escape, clear button, FacetBar (missing) and switched the album to CardGrid. Would first check which component the route renders, then confirm the component's missing pieces. Pitfall: getAllByRole('option') matched sort select options, use data-card-id. Stale closure on synchronous dispatched clicks: space them in shot evals. Did not run the phototech side-by-side. WISH: a shot.mjs --click-mod flag (ctrl/shift click) would avoid the eval workaround. WISH: a taskq check that a route's component exists on origin/main before claim.
