# Calendar chips: 12 px text, wrap instead of crop
## Asked
Task calendar-chips-11-px (parity loop, impl-118): continue agent/calendar-text (d5c618be). Chips must be 12 px, wrap (never crop), keep desktop density, grid fits 390.

## Plan
- [x] rebase on origin/main (already on 62a73e25, no conflicts)
- [x] check.mjs, check-layers.mjs, check-i18n.mjs, biome, tsc, vitest packages/data (307 pass)
- [x] build, static proof shots 1280/390 light/dark (kitchen, "Calendar: the season")
- [x] found: text-ap-xs never generated (site styles do not import tokens/tailwind.css), chip stayed 15 px; switched to text-xs (Tailwind default 0.75rem = 12 px)
- [x] found: span inherited white-space nowrap from the button, so long words overflowed the chip (cropped); added whitespace-normal
- [ ] phone density: at 390 the 7-column month gives chips 44 px wide (26 px text), titles read as "Picki ng..."; logged in OPEN.md

## Decisions
- text-xs instead of a text-ap token: the token is not loaded in the site, and text-xs is already 12 px here.
- Desktop cells grow with their chips; phones keep the month grid (no agenda view in this task).

## Files touched
- packages/data/src/Calendar.tsx (classes only)
- handoffs/2026-12-18-0855-claude-calendar-chips.md, handoffs/OPEN.md

## Changelog line
Already in CHANGELOG.md (predecessor): calendar chips 12 px, wrap to two lines, tooltip.

## Retro
- Verified: check chain, tsc, vitest packages/data, build, computed styles (fs 12px, sw==cw, no crop on desktop), PNGs viewed (1280 dark, 390 light).
- Could not: live "before" shot (live kitchen has no season calendar yet); French shot.
- Wasted time on: shot.mjs eval returning an empty DOM, solved with a direct playwright probe.
- Faster next time: check computed fontSize early; a token class that is not generated shows up only in the built CSS.
