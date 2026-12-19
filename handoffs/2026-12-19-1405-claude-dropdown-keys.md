# Dropdown keyboard and focus model (swarm iteration 1)

## Asked

APDS swarm audit (agents 06 and 07): Dropdown never moved DOM focus into the menu, misused aria-current, fired the first item on Enter after a mouse open, and dropped focus to body on close (WCAG 2.1.1, 2.4.3, 4.1.2).

## Plan

- [x] APG menu button pattern with roving tabindex (packages/ui/src/Dropdown.tsx)
- [x] Home/End, typeahead, Escape and choose return focus to the trigger, Tab closes, outside click closes without moving focus
- [x] Optional DropdownItem.disabled (aria-disabled, skipped by keys)
- [x] Tests: Dropdown.test.tsx (13), menuKeys.test.ts (5)

## Decisions

- Key logic is reimplemented in packages/ui/src/menuKeys.ts (not re-exported) because ui must not import packages/commands, where MenuList has the same model. Merging the two menus is a later backlog item.

## Files touched

- packages/ui/src/Dropdown.tsx, Dropdown.test.tsx, menuKeys.ts, menuKeys.test.ts, CHANGELOG.md

## Changelog line

See CHANGELOG.md.

## Retro

Duration: 20 min (Sonnet worker plus review); Verified how: vitest (ui 230 tests), tsc, biome, scripts/check.mjs; Wasted time on: nothing; Faster next time: same split; Perfect? no; Follow-up: no real-browser pass of Tab-out and Space, and the menu is still not a portal (can clip inside overflow containers).
