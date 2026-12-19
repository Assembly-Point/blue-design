# Heatmap: log scale and a colour legend

## Asked

APDS swarm (Alex, 2026-12-19), backlog item C4: the Val-d'Or dashboard colours skewed counts on a log scale (interactive/app.js, `Math.log10` heat), and Blue Design's Heatmap had no legend, so colour alone carried the value.

## Plan

- [x] `normaliseGrid(grid, scale)` with `scale: 'linear' | 'log'` (log1p), tests
- [x] `Heatmap` `scale` prop and a legend: 0, gradient in the variant's colours, peak value with unit; "(log scale)" when log
- [x] Gallery prop row; screenshots at 1280 and 390, light and dark

## Decisions

- log1p, not log10: zero stays zero and needs no special case.
- Legend is aria-hidden: the chart's name, each cell's label and the table twin already give values to screen readers.
- V1 (skins reach control borders) skipped this round: applying `--ap-border-width` to fields would remove field edges in the Soft studio skin (0px) and undo the 3:1 contrast fix (PR 249). Logged in OPEN.md.

## Files touched

- packages/charts/src/Heatmap.tsx, Heatmap.test.tsx, catalog.ts, index.ts; apps/site/src/gallery/docs.charts.tsx; CHANGELOG.md; handoffs/OPEN.md

## Changelog line

Heatmaps show a colour legend from 0 to the busiest slot, and can use a log scale so one very busy hour no longer hides every other.
  fr: Les cartes de chaleur affichent une légende de couleur de 0 à la case la plus achalandée, et peuvent utiliser une échelle log pour qu’une heure très achalandée ne cache plus toutes les autres.

## Retro

Duration: 20 min; Verified how: charts vitest 186 passed (6 new), tsc, check.mjs, biome, built site screenshots; Wasted time on: screenshot scrolling on the lazy gallery; Faster next time: screenshot the chart element itself; Perfect? yes; Follow-up: V1 decision in OPEN.md.
