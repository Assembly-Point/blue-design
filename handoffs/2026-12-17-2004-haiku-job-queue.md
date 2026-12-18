# Job queue panel: stats, pause, stop, retry
## Asked
Task 2026-12-17-implement-job-queue-panel-stats-pause-stop-retry (impl-31). Reuse Queue from @blue-design/data.

## Plan
- [x] job-model.ts (counts, percent, status priority, rate) + tests
- [x] Queue onRetry prop (retry button on failed rows)
- [x] JobQueue.tsx: status line, stat tiles, progress, pause/resume/stop with icons
- [x] catalog fr/en keys, demo JobQueueDemo, variant job-queue-panel
- [x] vitest, biome, tsc, check.mjs, build
- [~] visual proof: builder canvas renders the variant as an empty box, not checked at 390 px or dark

## Decisions
- Reuse Queue for the list; the panel only adds header, tiles and progress.
- Pause/resume is one toggle button (Reprendre when paused), plus Arreter.

## Files touched
packages/data/src/{JobQueue.tsx,job-model.ts,job-model.test.ts,Queue.tsx,catalog.ts,index.ts,variants.ts,demos/componentDemos.tsx}, CHANGELOG.md

## Changelog line
Job queue panel with stats, progress, pause, stop and retry.

## Retro
Duration: about 30 min. Verified: vitest 14 pass (job-model, queue-model), tsc exit 0, check.mjs ok, build ok.
Wasted time on: localhost resolved to a different server on ::1; use 127.0.0.1. Builder palette click-text matches the first substring ("Full panel").
Faster next time: a demo page per data variant would give a real screenshot without the builder.
Perfect? no. Follow-up: builder canvas shows variants as empty boxes; take 1280/390 light/dark shots once it renders.
WISH: a route that shows one variant by id (`/design/builder?variant=job-queue-panel`) for shot.mjs.
