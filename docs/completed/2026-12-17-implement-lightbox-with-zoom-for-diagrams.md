---
id: 2026-12-17-implement-lightbox-with-zoom-for-diagrams
kind: implement
app: ui
title: Lightbox with zoom for diagrams
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-33
created: 2026-12-17T23:23:52.597Z
claimed: 2026-12-18T01:05:18.782Z
heartbeat: 2026-12-18T01:09:45.740Z
deadline: 2026-12-18T01:35:18.782Z
pr: https://github.com/Assembly-Point/apds/pull/80
completed: 2026-12-18T01:15:55.836Z
---

Gap: no diagram lightbox. Hexalt opens rules diagrams full-screen with pinch zoom and Escape to close. Reference: Hexalt-1 src\components\print\RulesDiagrams.tsx and src\app\rules\rules-diagram-lightbox.css.

Blue Design to change: new packages/ui/src/Lightbox.tsx built on the existing Dialog (packages/ui/src/Dialog.tsx), with its footer prop for the close action (close button far from the right edge, primary action last). Backdrop uses the useBackdrop slider.

Steps:
1. Zoom model with tests first (packages/ui/src/zoom-model.ts): clamp 0.25 to 5, step, reset on double-click.
2. Lightbox component: Escape closes, arrow keys do not change the page underneath, focus returns to the trigger.
3. Wire into the catalog.

Acceptance: zoom-model tests pass. Screenshot of the open lightbox at 390 px and 1280 px, light and dark, under tmp/.

## Log

## Retro

Would check hydration before clicking in shot.mjs (SSR text shows before handlers attach); WISH: shot.mjs --wait-hydrated flag or a post-hydration selector wait
