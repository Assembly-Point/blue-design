# Photo grid cards: thumbnails, multi-select

## Asked

Parity task `2026-12-17-implement-photo-grid-cards-thumbnails-multi-select` (phototech-live): CardGrid shows a thumbnail, title, caption line, duration or count badge, status dot, and multi-select (click, Ctrl/Shift, Ctrl+A) with a selection count. Reference: `apds-parity/tmp/parity/.../ref-galerie.png`.

## Plan

- [x] Worktree `blue-design-photo-grid-cards` on `agent/photo-grid-cards`, npm ci
- [x] CardGrid: `media`, `badge`, `status` props (selection already existed)
- [x] Demo section on /design/demo/data with four sample photos
- [x] Tailwind `@source` for packages/data (classes were never generated)
- [x] Tests (existing grid-selection.test.ts covers select, range, toggle), tsc, biome
- [x] Screenshots 1280 and 390, light and dark (tmp/, not committed)
- [x] Changelog line, PR, ship task, taskq done

## Decisions

- Did not add `card-selection.ts`: `grid-selection.ts` already holds the pure select/range/toggle rules and its tests.
- Thumbnail sits above the title, not overlaid. Reference overlays the caption on the image; left for a later pass.
- Demo thumbnails reuse the site's `og/*-poster.png` files.

## Files touched

- packages/data/src/CardGrid.tsx
- apps/site/src/demo/DataDemo.tsx
- apps/site/src/demo/catalog.demos.ts
- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line

Photo gallery cards show a thumbnail, a duration or count badge in its corner and a status dot before the title; a card can be selected with click, Ctrl or Shift, and Ctrl+A selects all.
fr: Les cartes de galerie affichent une miniature, un badge de durée ou de nombre dans un coin et un point d’état devant le titre; une carte se sélectionne au clic, avec Ctrl ou Maj, et Ctrl+A sélectionne tout.

## Retro

Duration: ~25 min; Verified how: tsc, vitest grid-selection, biome, check.mjs, build, DOM probe of badge geometry, 4 screenshots; Wasted time on: badge invisible until Tailwind @source fix, and a duplicated demo section from a half-applied edit; Faster next time: check `@source` coverage for new packages before styling; grep for duplicate blocks after a failed edit; Perfect? no; Follow-up: caption overlay on thumbnail like the reference.
WISH: a check that every package with .tsx is listed in apps/site/src/styles.css @source.
