# JobPipeline: stage segments per job, run controls

## Asked

Parity task (impl-97): Phototech Tâches pipeline. Build on what exists (JobQueue, FooterJobs, Progress), one shippable slice: stage segments per job with state, Pause/Resume/Stop with icons, fr and en.

## Plan

- [x] Read JobQueue, job-model, FooterJobs: pause, resume, stop, counters, rate already exist in JobQueue
- [x] Add pipeline-model.ts (run transitions, canRun, stage counts) with tests
- [x] Add JobPipeline.tsx (stage rows, run controls) with tests
- [x] Catalog keys fr and en, demo JobPipelineDemo, variant job-pipeline-stages
- [x] Build, shots at 1280 and 390, light and dark, paused run
- [x] Biome, tsc, check scripts, PR, ship task

## Decisions

- Did not duplicate JobQueue: the pipeline is the per-stage view; the counters and rate stay in JobQueue.
- Run controls are separate buttons (not a stacked toggle) so Resume is disabled while running, as the acceptance asks.
- The app owns stage states: the demo maps running to paused on pause, paused to running on resume, and fails the live stages on stop.
- Props take jobs and run state only. No data fetching.
- Deferred: watched-folder card with interval, progress with x photos per minute on the pipeline, farm page placement.

## Files touched

- packages/data/src/pipeline-model.ts, pipeline-model.test.ts
- packages/data/src/JobPipeline.tsx, JobPipeline.test.tsx
- packages/data/src/catalog.ts (Data.JobPipeline.* keys, fr and en)
- packages/data/src/demos/componentDemos.tsx (JobPipelineDemo)
- packages/data/src/variants.ts, index.ts
- CHANGELOG.md

## Changelog line

Job pipeline: each job in a batch shows its stages as segments with their state in text and icon, and Pause, Resume and Stop with icons sit above them, enabled only when they make sense.
  fr: Pipeline des tâches : chaque tâche d’un lot affiche ses étapes en segments avec leur état en texte et en icône, et Mettre en pause, Reprendre et Arrêter, avec icônes, n’apparaissent actifs que lorsqu’ils ont un sens.

## Retro

Duration: about 35 min; Verified how: vitest (11 tests across 3 files), tsc, build, shots 1280 and 390 light and dark paused; Wasted time on: test names defaulting to French (catalog default is fr); Faster next time: check the catalog default locale before writing name queries; Perfect? no; Follow-up: farm page placement, interval selector and rate on the pipeline.
