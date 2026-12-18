# Calendar chips: 12 px text, wrap instead of crop
## Asked
Task calendar-chips-11-px (parity loop, impl-115): chips use 11 px and `truncate`; titles get cropped. Text must be >= 12 px with the typography token, wrap to 2 lines on phones (line-clamp-2 + title tooltip), month grid still fits a 6-week month at 390.

## Plan
- [x] worktree agent/calendar-text from origin/main, npm ci
- [x] chip class: text-ap-xs (12 px token), no truncate, line-clamp-2 + break-words on the title, title tooltip
- [x] test: tooltip shows full title
- [x] changelog EN + fr
- [ ] checks (scripts, tsc, vitest packages/data), build, shots 390/1280 light/dark before/after

## Decisions
- text-ap-xs (0.75rem = 12 px) instead of text-[12px] (no arbitrary values).
- Month cells keep min-h-16 and grow with content (grid rows auto-size); no "+N more".

## Files touched
- packages/data/src/Calendar.tsx
- packages/data/src/Calendar.test.tsx
- CHANGELOG.md
- handoffs/2026-12-18-0828-haiku-calendar-text.md

## Changelog line
Calendar event chips use 12 px text (was 11 px) and wrap to two lines instead of cutting the title with an ellipsis; the full title shows in a tooltip. Month cells grow to fit.
  fr: Les événements du calendrier utilisent un texte de 12 px (au lieu de 11 px) et passent à deux lignes au lieu de couper le titre avec des points de suspension ; le titre complet s’affiche dans une info-bulle. Les cases du mois s’agrandissent pour les contenir.

## Retro
Duration: ~15 min so far; Verified how: vitest Calendar.test.tsx (12 pass), biome; Wasted time on: npm ci wait; Faster next time: start npm ci before reading; Perfect? no; Follow-up: visual proof pending.
