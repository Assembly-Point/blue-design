---
id: 2026-12-17-implement-job-queue-panel-stats-pause-stop-retry
kind: implement
app: phototech-live
title: Job queue panel: stats, pause, stop, retry
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-31
created: 2026-12-17T23:58:28.723Z
claimed: 2026-12-18T00:56:48.353Z
heartbeat: 2026-12-18T01:03:35.232Z
deadline: 2026-12-18T01:26:48.353Z
pr: https://github.com/Assembly-Point/apds/pull/77
completed: 2026-12-18T01:05:17.409Z
---

# Job queue panel (stat tiles, progress, pause/resume/stop, failures with retry)
Reference: `ref-tasks.png` (phototech Taches). Gap: no queue component in Blue Design.
Goal: packages/data/src/JobQueue.tsx: a card with a status line ("En pause", "En cours"), four stat tiles (en attente, en cours, reussis, echecs), a progress bar with percent and rate, and buttons Reprendre / Arreter with icons. Failed items list with Reessayer.
Files: new packages/data/src/JobQueue.tsx, packages/data/src/job-model.ts (pure: counts, percent, status label), tests in job-model.test.ts, demo entry in packages/data/src/demos/componentDemos.tsx.
Acceptance: job-model tests (percent with 0 total, rate, status priority); demo shows it in light and dark; text wraps on 390 px; actions have icons; no size change on hover.

## Log

- 01:03 served 5190 ok; locating JobQueue in builder for shots
- 01:02 build+tsc ok, serving 5190 for shots
- 00:59 JobQueue, job-model, Queue onRetry, catalog keys, demo written
- 00:56 worktree ready, npm ci started
## Retro

Would
