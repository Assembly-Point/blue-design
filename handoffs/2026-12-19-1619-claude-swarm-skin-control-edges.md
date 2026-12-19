# Skins reach control borders and shadows (swarm V1)

## Asked

Swarm backlog V1: skins set `--ap-border-width` and `--ap-control-shadow`, but Button and the fields used Tailwind `border` (1px) and no shadow, so Retro bevel, Candy and Soft studio never reached controls. Decision (coordinator for Alex): go ahead, but fields keep a 3:1 edge under Soft studio's 0px.

## Plan

- [x] `packages/ui/src/controlEdge.ts`: `BUTTON_BORDER`, `FIELD_BORDER` (`max(1px, var(--ap-border-width))`), `CONTROL_SHADOW`
- [x] Input, Textarea, Select, Combobox: field border plus control shadow
- [x] Checkbox, radio dot, radio card: field border only (small marks, no lift)
- [x] Button: filled and ghost follow the skin width; secondary keeps the 1px floor; shadow on all but ghost and pearl
- [x] Changelog en + fr, OPEN.md V1 line removed

## Decisions

- Fields never go under 1px (WCAG 1.4.11 boundary). Soft studio fields: 1px plus shadow.
- Secondary buttons also keep 1px: in economy mode `data-perf-shadows="off"` removes the shadow, and an outlined button on `bg-bg` would have no edge at all.
- Default skin is pixel-identical (1px, shadow `none`).

## Files touched

packages/ui/src/{controlEdge.ts, Button.tsx, Input.tsx, Textarea.tsx, Select.tsx, Combobox.tsx, Checkbox.tsx, RadioGroup.tsx}, CHANGELOG.md, handoffs/OPEN.md

## Changelog line

Buttons and fields now follow the chosen skin: thicker edges in Retro bevel and Candy, a soft lift in Soft studio. Fields always keep a visible edge.

## Retro

- Duration: 25 min.
- Verified how: vitest packages/ui 329 passed, tsc, check-theme-classes, biome. Built the site; computed widths on /design/ for default, Soft, Retro, Candy, light and dark, 1280 and 390 px: fields 1/1/2/2 px, secondary button 1/1/2/2 px, Soft and Retro buttons carry the skin shadow. Screenshots looked right.
- Wasted time on: headless Chrome lands in economy mode, which hides shadows; delete `data-perf-shadows` before measuring.
- Perfect? yes.
