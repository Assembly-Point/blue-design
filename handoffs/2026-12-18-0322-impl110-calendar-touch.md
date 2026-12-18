# Calendar chips: swipe scrolls the page again (touch-action)

## Asked
Task calendar-chips-touch-action (from ship-72 / PR #204): on phones, chips had touch-action none, so a swipe starting on a chip could not scroll the page.

## Plan
- [x] Chip uses touch-action pan-y; none only once the long press has armed the drag
- [x] Window touchmove listener (non-passive) prevents scroll only while the drag is armed
- [x] Vitest: move before long press = scroll, nothing moves; held 350 ms = drop on another day; touchmove not prevented before arm, prevented after
- [x] Checks, biome, CHANGELOG en+fr
- [ ] Proof at 390x800 (swipe scrolls, long press drops)

## Decisions
- Second task (11 px / truncate chips) left alone: needs a grid layout change over 30 lines, with a multi-size proof.

## Files touched
- packages/data/src/Calendar.tsx
- packages/data/src/Calendar.test.tsx
- CHANGELOG.md

## Changelog line
On phones, swiping on a calendar event scrolls the page again. A long press (about a third of a second) is still needed before an event can be dragged to another day.
  fr: Sur téléphone, glisser le doigt sur un événement du calendrier fait de nouveau défiler la page. Un appui prolongé (environ un tiers de seconde) reste nécessaire pour déplacer un événement vers un autre jour.

## Retro
Duration: ~15 min; Verified how: vitest, check scripts, tsc, proof pending; Wasted time on: reading the big task file; Faster next time: a jsdom touch test helper; Perfect? no; Follow-up: real-device touch check.
