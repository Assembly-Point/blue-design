# Graph dock proof and merge (PR #196)

Agent: ship-66 (claude). Task: 2026-12-18-ship-merge-graph-dock-fix.

## Asked
Prove the graph dock fix (PR #196) on the live build, fix what is broken, merge.

## Plan
- [x] Rebase check: branch already on origin/main (0 behind)
- [x] scripts/check.mjs, check-layers, check-i18n, tsc, vitest, biome, build
- [x] Desktop 1280x900 light and dark: dock body 160 px, bottom 835 <= footer top 843
- [x] Delete a node, History shows the entry with restore button
- [x] Problem click selects the node and centres it
- [x] 1280x720: strip above footer, tab opens sheet inside the frame
- [x] 390x800 light sheet and dark
- [x] Fix: sheet clipped by graph frame on phone (maxPx now split.total - STRIP_PX)
- [x] Fix: dock body was content-height (44 px); min-h-40 keeps 160 px

## Decisions
- Sheet cap uses split.total - STRIP_PX for every sheet mode; the old canvas-height cap was 104 px on phones (split floor), too short.

## Files touched
- packages/charts/src/NodeEditorPanel.tsx (min-h-40 on docked body, maxPx comment)
- apps/site/src/demo/GraphDemo.tsx (sheet maxPx on phones)

## Changelog line
Already present (en + fr) from the author's commit.

## Retro
- Duration: about 20 min.
- Verified how: check.mjs, layers, i18n, tsc, vitest (packages/charts, demo), biome, build, shot.mjs at 1280x900 light/dark, 1280x720, 390x800 light/dark.
- Wasted time on: shot.mjs runs --eval before --wait; use --wait-text for layout reads.
- Perfect? no. Follow-up: none.
