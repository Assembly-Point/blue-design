---
id: 2026-12-18-implement-graph-stress-sample-100-nodes-measured-pan-and-z
kind: implement
app: node-editor
title: Graph stress sample: 100 nodes, measured pan and zoom
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-56
created: 2026-12-18T02:10:45.993Z
claimed: 2026-12-18T02:43:59.652Z
heartbeat: 2026-12-18T02:51:20.353Z
deadline: 2026-12-18T03:13:59.652Z
pr: https://github.com/Assembly-Point/apds/pull/122
completed: 2026-12-18T02:51:39.595Z
---

# Graph stress sample: 100 nodes, measured pan and zoom

Source: docs/comparisons/node-rescout-3.md, gap 5 (unknown, must measure). The live demo has only a 12-node sample (`apps/site/src/demo/graphSample.ts`) and no stress option, so nobody has measured 100 nodes.

APDS files: `apps/site/src/demo/graphSample.ts` (add a generated sample key), `apps/site/src/demo/GraphDemo.tsx` (sample picker), `packages/charts/src/NodeEditor.tsx`.

Do:
- Add a sample "100 nodes" generated deterministically (fixed seed, 100 nodes, about 130 links, no randomness per render) and select it from the existing sample picker.
- Measure: time to first paint of the canvas, frame time while panning (requestAnimationFrame average over 2 s, printed to the debug log, not a UI number).
- If pan is over 33 ms per frame, render only nodes inside the viewport (cull) and say which in the PR.

Acceptance:
- Vitest: generator returns exactly 100 nodes and the same links for the same seed.
- Screenshot after deploy: `node scripts/shot.mjs https://alderoberge.com/design/demo/graph <out.png> --w 1280 --h 800 --wait 1500` with the 100-node sample selected, nodes readable.
- PR body states the measured frame time before and after.

## Log

- 02:51 committed+pushed agent/stress-sample; opening PR
- 02:49 measured: pan at 100 and 500 nodes holds 16.7ms rAF mean (no culling needed); running checks
- 02:48 baseline probe tmp/perf.mjs run (before culling)
- 02:46 select+readout+i18n wired; next baseline measure with playwright
- 02:45 wrote stressGraph.ts + test; next select + readout + i18n
- 02:44 reading graph types; plan: pure generator + select + rAF readout, culling if time
- 02:44 worktree agent/stress-sample created, npm ci running
## Retro

Duration 30 min. PR 122: 100/500 stress sample, generator + tests, readout, i18n, changelog. Pan at 100 and 500 nodes held 16.67 ms rAF mean (120 frames/2 s), so no culling, NodeEditor.tsx untouched. Verified: vitest demo 25 pass, check, check-layers, tsc, biome, 4 PNGs. Wasted time on: tokenade folding output of Read/cat, and shot.mjs --eval (Illegal invocation) before writing a Playwright script. Faster next time: a shared perf probe script that seeds onboarding and selects a sample. Perfect? no: rAF is vsync-capped at 60 Hz, so a real script-cost measure (long-animation-frame or timed pointermove) is still missing. WISH: a tmp/shot-with-action script (select, drag, measure) in scripts/ so implementers do not rewrite Playwright glue.
