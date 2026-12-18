---
id: 2026-12-18-implement-jobpipeline-component-pause-resume-stop-stage-co
kind: implement
app: pipeline
title: JobPipeline component: pause/resume/stop, stage counters, rate (Phototech Tâches)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-97
created: 2026-12-18T05:54:38.577Z
claimed: 2026-12-18T05:55:46.337Z
heartbeat: 2026-12-18T05:59:55.043Z
deadline: 2026-12-18T06:25:46.337Z
pr: https://github.com/Assembly-Point/apds/pull/191
completed: 2026-12-18T06:01:36.752Z
---

Gap (high): Phototech has a Tâches (tasks) page with a live pipeline: pause, resume and stop controls, stage counters (total waiting, in progress, succeeded, errors), a progress bar with "x photos/minute", and a watched-folder card with an interval selector. APDS has no equivalent in the live demo routes checked (`/design/app/photos/`, `/design/app/grading/`, `/design/demo/variant/inspector-docked/`).

Reference: vvd-photo-metadata, route `/tasks` (read-only). Evidence: tmp/parity/phototech-rescout-4/ref-tasks.png.

APDS files: a job/pipeline panel in packages/ui or packages/systems (catalog.ts entry for a progress or job component). Reuse the existing footer job pill for its summary.

Do: one component `JobPipeline` with props (state: running | paused | stopped, counts, rate). Render the counters and the progress bar with text and an icon per state. Pause, Resume and Stop are buttons with icons, not colour alone. No data fetching in this step: take props only.

Acceptance: a Vitest test renders each state and asserts the counter text and the disabled state of Resume while running. Screenshot of the component in the variant page (`/design/demo/variant/<id>/`) in light and dark, saved as PNG.

## Log

- 05:59 demo fixed (pause holds running stages); rebuilding for re-shots
- 05:58 tests green, tsc ok; building for proof
- 05:58 component, model, catalog i18n, demo, variant, tests written
- 05:57 scope: JobPipeline stage segments on top of JobQueue (pause/resume/stop already there)
- 05:56 worktree apds-job-pipeline created, npm ci running
## Retro

Would check the catalog default locale and existing JobQueue before writing test queries; the task body asked for props-only state but the stage view was the real gap. WISH: a shot.mjs flag to read the locale used by the catalog default (fr) so tests and shots agree.
