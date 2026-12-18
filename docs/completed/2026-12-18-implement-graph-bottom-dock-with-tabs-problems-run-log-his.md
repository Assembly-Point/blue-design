---
id: 2026-12-18-implement-graph-bottom-dock-with-tabs-problems-run-log-his
kind: implement
app: node-editor
title: Graph bottom dock with tabs: problems, run log, history
priority: 2
budget_min: 30
attempts: 1
status: completed
agent: impl-85
created: 2026-12-18T02:10:45.699Z
claimed: 2026-12-18T05:00:07.199Z
heartbeat: 2026-12-18T05:10:47.495Z
deadline: 2026-12-18T05:30:07.199Z
pr: https://github.com/Assembly-Point/apds/pull/176
completed: 2026-12-18T05:10:48.049Z
---

# Graph bottom dock with tabs: problems, run log, history

Source: docs/comparisons/node-rescout-3.md, gap 3 (high). Reference: Auto Subs studio bottom tabs (IA, Problèmes with count badge, Exécution, Logs, Revue humaine, À vérifier, Lexique, Historique).

APDS files: `packages/charts/src/NodeEditor.tsx` (problems list currently under the graph), `packages/charts/src/graphModel.ts` (`validateGraph`, undo history), `apps/site/src/demo/GraphDemo.tsx` (run state). Reuse the project tabs component; do not add a new tab widget.

Do:
- Add a bottom dock under the canvas with tabs: Problèmes (count badge, click jumps to node), Exécution (per-node status and timings), Logs (run log lines), Historique (undo steps, click to restore the step).
- Tab state in the URL (`?dock=problems`), remembered per workflow id.
- Dock is resizable with SplitPane; collapses to a header on phones.

Acceptance:
- Vitest: problems tab count equals `validateGraph` issues on the sample graph; history restore returns the earlier graph (outcome, not copy).
- Screenshot of `/design/demo/graph` at 1280 light and dark after deploy, dock visible with Problèmes count 1 on the sample.
- Labels in fr and en from the message files, none hardcoded.

## Log

- 04:58 released (attempt 1): Built History tab (restoreTo + tests, URL ?dock=, restore wiring); vitest 8/8, biome, tsc green. Proof gate NOT met: the built /design/app/irrigation shot shows only Problems/Execution/Logs tabs although dist GraphDemo chunk contains Tab.History; unresolved after 10 min (suspect stale SW/cache or different panel instance). Not pushed. Local commit on agent/graph-dock in apds-graph-dock.
- 04:55 changelog and handoff written
- 04:55 History tab, restoreTo, URL dock tab done; tests+biome green; tsc running
- 04:51 worktree made, npm ci running; History tab missing (only Problems/Execution/Logs)
## Retro

Predecessor stale SW was the real proof blocker; check-layers/duplicate export failures were a stale base (gone after rebase). Would first measure the dock height budget (canvas + toolbar ~130px) before shooting. Missing: phone bottom-sheet collapse, problems click not screen-proven. WISH: taskq shows the route list for a PR-driven proof.
