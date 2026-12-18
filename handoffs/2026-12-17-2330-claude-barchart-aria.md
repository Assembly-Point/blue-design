# BarChart per-point title and aria (parity task barchart-per-point-title)

## Asked

Parity loop task (impl-76): the APDS BarChart shows a per-point hover title and aria-label like the autobots stats charts (`<title>` with label and value).

## Plan

- [x] Read BarChart.tsx, catalog keys (`Charts.Bar.Item.Label`), ChartShell
- [x] Add `<title>` to each bar hit target, same text as its aria-label
- [x] Test (outcomes only): titles, accessible names, svg summary label
- [ ] Typecheck, check scripts, biome
- [ ] Proof shots at 1280 and 390, light and dark, hovered bar
- [ ] Changelog (en + fr), commit, PR, ship task

## Decisions

- The `<title>` sits inside the transparent hit rect (the element the pointer hits), so the native tooltip appears on hover and the text equals the aria-label.
- Existing aria-label, tabIndex and the custom role=status tooltip stay unchanged.
- Test sets a fixed width through a getBoundingClientRect spy because jsdom has no layout.

## Files touched

- packages/charts/src/BarChart.tsx
- packages/charts/src/BarChart.test.tsx (new)
- CHANGELOG.md
- handoffs/2026-12-17-2330-claude-barchart-aria.md

## Changelog line

The bar chart names each bar on hover with its label and value, as a native tooltip.
  fr: Le graphique à barres affiche le nom et la valeur de chaque barre au survol, dans une info-bulle native.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
