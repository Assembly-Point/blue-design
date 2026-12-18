# Gantt demo dates relative to today
## Asked
From ship-57 (PR #183): the kitchen schedule demo used fixed July 2026 dates, so the today line and past shading never showed on the live page with the real clock. Make them relative to today, deterministic in tests via an injectable now.

## Plan
- [x] claim, worktree, npm ci
- [x] seasonModel: dates as offsets from `now` (default clock), same shape and stage durations
- [x] vitest: bracket-today and Saturday market tests
- [ ] changelog, biome, tsc, check scripts, build, shots 1280/390 light/dark
- [ ] PR, ship task, taskq done

## Decisions
- Season calendar (flowering, harvest, market, frost) also moved to the clock, so it matches the schedule.
- Market = next three Saturdays from today. Calendar opens on today by default (dropped `initial`).
- BAKE_TODAY in pieModel (bake log) untouched.

## Files touched
- apps/site/src/demo/seasonModel.ts, seasonModel.test.ts, FarmBoards.tsx, CHANGELOG.md

## Changelog line
The farm schedule on the kitchen page is planned around today: the Gantt today line and the shaded past days show with the real clock, and the harvest, bake, market and calendar dates move with it.
  fr: Le calendrier de la ferme sur la page cuisine se planifie autour d’aujourd’hui : la ligne du jour et les jours passés en gris s’affichent avec l’heure réelle, et les dates de récolte, de cuisson, de marché et du calendrier suivent.

## Retro
Duration: ~15 min; Verified how: vitest seasonModel (9 pass); Wasted time on: reading the folded cat output; Faster next time: grep for the fixed date literals first; Perfect? no; Follow-up: visual proof pending.
