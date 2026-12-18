---
id: 2026-12-18-implement-button-crops-its-label-pause-shows-as-pau-in-the
kind: implement
app: button-fit
title: Button crops its label (Pause shows as Pau...) in the progress demo
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-52
created: 2026-12-18T02:15:42.874Z
claimed: 2026-12-18T02:15:56.395Z
heartbeat: 2026-12-18T02:18:22.174Z
deadline: 2026-12-18T02:45:56.395Z
pr: https://github.com/Assembly-Point/apds/pull/109
completed: 2026-12-18T02:25:55.571Z
---

impl-49 (PR #102, /design/demo/progress) saw the Pause button label truncated to 'Pau...'. Project rule: text wraps, never crops; hover/press/selection never change size. A recent change 'Keep button size when its label changes' (git log -S'label' on packages/ui/src/Button.tsx, search the commit message) probably fixes the button width to the widest label measured too early or from the wrong font, so a later label is clipped with ellipsis. Reproduce: build the site, open /design/demo/progress (once PR #102 is merged, otherwise any Button whose label toggles, e.g. play/pause in demos), screenshot at 1280 and 390, light and dark. Fix the root cause in the Button (measure both labels with the real font after fonts load, use min-width not width, allow wrapping on phones, no text-overflow ellipsis on labels). Add a test that renders a Button with two labels of different length and asserts neither is truncated (jsdom cannot measure: assert the CSS contract, no truncate/ellipsis classes and min-w instead of w). Check other places that copy this fit logic (grep -r 'truncate' packages/ui/src/Button*.tsx). Acceptance: shot.mjs PNGs of two toggled labels show the full text both ways.

## Log

## Retro

Root cause was the width lock taking the first label only, then fitScale + truncate. Would grep for truncate in packages/ui first. WISH: a demo route with a toggling label on main (PR 102 still open), and shot.mjs eval output printed.
