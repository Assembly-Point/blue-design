---
id: 2026-12-18-ship-merge-graph-dock-pr-176-phone-sheet-fix-80c92f78
kind: ship
app: node-editor
title: merge graph-dock PR 176 (phone sheet fix, 80c92f78 + test fix)
priority: 1
budget_min: 30
attempts: 2
status: completed
agent: orch
created: 2026-12-18T05:58:13.256Z
claimed: 2026-12-18T06:13:34.019Z
heartbeat: 2026-12-18T06:13:34.019Z
deadline: 2026-12-18T06:43:34.019Z
pr: 176
completed: 2026-12-18T06:13:34.379Z
---



PR https://github.com/Assembly-Point/apds/pull/176, branch agent/graph-dock, head 80c92f78 (CI green: check pass, run 50235874892). Worktree C:UsersdemersaDocumentsGitHubapds-graph-dock. Real route /design/app/irrigation/. Fix: NodeEditorPanel phone sheet is 50vh over the canvas and scrolls its strip into view on open; the probe shows the body opens on real clicks (the old failure was a missed click on a label that does not exist: Problemes), second tap collapses, close button works. Centring at 1280 and 390 within 24 px of canvas centre. Proof PNGs: tmp/after-390-light.png, tmp/after-390-dark.png, tmp/after-1280-light.png (gitignored, not sent).

## Log

- 06:13 released (attempt 2): PR 176 was already squash-merged (43c9e269, 05:59Z) before claim; main has the dock fixes but the dock sits in a 3-px-short split at 1280x720 (body 137 px < 160, canvas 43%). Fix pushed on agent/graph-dock-fix (commit in apds-graph-dock-fix), dock visible above footer at 1280x900 and 1440x900 (body ~168 px). NOT done: edit/History/problem-click screenshots, dark and 390 proof, CI, PR. Next: open PR from agent/graph-dock-fix, prove the three checks, decide 720 height with Alex.
- 06:12 main lacks footer-safe dock; fixed in apds-graph-dock-fix (agent/graph-dock-fix): dock visible at 1280x900; verifying sizes + edit/History/problem
- 06:05 PR 176 already MERGED 05:59 (squash 43c9e269); 3 fix commits unmerged on branch; rebasing to ship as new PR
- 06:03 released (attempt 1): not merged: desktop 1280x900 dock body sits under the fixed footer (status bar covers Problems/History content, dock section 89px tall); phone sheet OK (open, second tap collapses, Close panel works). Rebased on origin/main (d8e4dd7d, force-with-lease); checks green locally. Needs layout fix before merge.
## Retro

PR 176 was already merged (43c9e269); follow-up implement task filed for the footer overlap fix on agent/graph-dock-fix
