# Phone polish: queue wrap, job stat grid, pinned table column

## Asked
Queue titles crop at 390, JobQueue stat tiles must stay compact, DataTable at 390 shows 2 of 4 columns. Proof with shot.mjs at 390 and 1280, light and dark.

## Plan
- [x] Queue rows wrap (flex-wrap, break-words)
- [x] JobQueue stat grid auto-fit minmax(7rem)
- [x] DataTable min width plus pinned first column (sticky th and td)
- [x] Fix: sticky th lost to inline position relative (found in proof)
- [x] Vitest outcome tests (pinned column, min width)
- [x] Before/after PNGs at 390 and 1280, light and dark, plus horizontal scroll proof
- [x] CHANGELOG en + fr
- [ ] biome, check, check-layers, tsc, PR, ship task

## Decisions
- Table keeps horizontal scroll (no card layout): first column pinned, min width 120px per visible column.

## Files touched
- packages/data/src/Queue.tsx
- packages/data/src/JobQueue.tsx
- packages/data/src/DataTable.tsx
- packages/data/src/table-parts.tsx
- packages/data/src/DataTable.test.tsx
- CHANGELOG.md

## Changelog line
Sur téléphone, les titres de la file d’attente passent à la ligne, les stats des tâches restent en grille compacte, et le tableau regroupé défile avec sa première colonne fixée.

## Retro
- Duration: about 25 min on this task.
- Verified how: vitest (DataTable, JobQueue), shot.mjs before (live) and after (local build), 390 and 1280, light and dark, horizontal scroll proof.
- Wasted time on: scroll-to inside nested containers worked but --eval output is not printed; the sticky th bug only showed in the screenshot.
- Faster next time: prefer a shot flag that prints eval results.
