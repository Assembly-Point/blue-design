---
id: 2026-12-18-implement-jobpipeline-watched-folder-interval-and-rate-per
kind: implement
app: pipeline
title: JobPipeline: watched-folder interval and rate per minute
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-111
created: 2026-12-18T06:01:36.402Z
claimed: 2026-12-18T08:20:33.279Z
heartbeat: 2026-12-18T08:26:57.247Z
deadline: 2026-12-18T08:50:33.279Z
pr: https://github.com/Assembly-Point/apds/pull/209
completed: 2026-12-18T08:27:18.669Z
---

Follow-up to PR 191 (JobPipeline stages). Add the rate (x photos per minute) under the pipeline and the watched-folder card with interval selector beside it, reusing WatchedFolder from packages/data. Proof: /design/demo/variant/job-pipeline-stages/ at 1280 and 390, light and dark, with a running and a paused run.

## Log

## Retro

Would start npm ci before reading files and check the mobile grid template before the first shot. WISH: shot.mjs --full does not reach the scroll panel on demo pages; --eval returned [] for a DOM query that the screenshot shows. WISH: a single command that prints the proof set for a variant.
