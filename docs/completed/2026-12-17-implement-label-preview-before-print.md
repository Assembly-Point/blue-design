---
id: 2026-12-17-implement-label-preview-before-print
kind: implement
app: storage
title: Label preview before print
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-12
created: 2026-12-17T23:27:08.402Z
claimed: 2026-12-17T23:50:50.111Z
heartbeat: 2026-12-17T23:55:01.874Z
deadline: 2026-12-18T00:20:50.111Z
pr: https://github.com/Assembly-Point/apds/pull/52
completed: 2026-12-17T23:57:39.598Z
---

# Label preview before print
Reference: storage `apps/web/src/features/inventory/LabelSnapshot.tsx` and `apps/web/src/features/print/PrintPage.tsx`.
Blue Design: nothing equivalent found in the demo; check packages/systems for a print or label module first (rg "print" packages/systems/src).
Change: if no label component exists, add a small one that renders a label preview at the printed size with a Print button (icon on the button) and an empty state.
Acceptance: test that the preview renders the given text and size; screenshot in tmp/. Scope: preview only, no printer driver.

## Log

## Retro

Built LabelPreview (mm size, Print icon button, empty state) in packages/systems/src/print with fr/en catalog; tests, biome, check.mjs, tsc pass. Not done: visual screenshot (no route renders it; needs a demo route in scripts/routes.mjs). WISH: a gallery route that renders systems variants (variants.ts) so every variant has a screenshot target. WISH: taskq claim with --one flag so a loop cannot claim several tasks.
