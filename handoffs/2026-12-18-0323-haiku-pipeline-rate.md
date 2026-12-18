# JobPipeline: rate per minute and watched folder beside it

## Asked
Follow-up to PR 191 (JobPipeline stages): add the rate (photos per minute) under the pipeline, and the watched-folder card with its interval selector beside it, reusing WatchedFolder. Proof on /design/demo/variant/job-pipeline-stages/ at 1280 and 390, light and dark, running and paused.

## Plan
- [x] Model: PipelineJob.doneAt, pipelineRatePerMinute, formatRate (pipeline-model.ts) with tests
- [x] JobPipeline: ratePerMinute prop, catalog key Data.JobPipeline.Rate (fr, en), tests
- [x] Demo: seed finish times, run clock that pauses with the run, WatchedFolderDemo beside the pipeline
- [x] Interval labels asserted in fr and en (WatchedFolder.test.tsx)
- [x] Checks (check, check-layers, check-i18n, tsc, vitest packages/data 287 pass, biome), proof shots, PR, ship task

## Decisions
- The rate counts jobs finished by the run time elapsed, divided by minutes of run time; a paused run freezes the clock, so the rate holds.
- The watched folder is composed beside the pipeline in the demo, not inside JobPipeline, so the pipeline does not depend on the folder card.

## Files touched
- packages/data/src/pipeline-model.ts, pipeline-model.test.ts
- packages/data/src/JobPipeline.tsx, JobPipeline.test.tsx
- packages/data/src/WatchedFolder.test.tsx
- packages/data/src/catalog.ts (Data.JobPipeline.Rate)
- packages/data/src/demos/componentDemos.tsx (JobPipelineDemo)
- packages/data/src/variants.ts (note)
- CHANGELOG.md

## Changelog line
The job pipeline shows its rate in photos per minute under the stages, with the watched folder card and its scan interval beside it.
  fr: Le pipeline des tâches affiche sa cadence en photos par minute sous les étapes, avec la carte du dossier surveillé et son intervalle de scan à côté.

## Retro
Duration: ~15 min; Verified how: vitest packages/data, tsc, check scripts, 8 PNGs at 1280 and 390 light and dark, running and paused, looked at each; Wasted time on: plural label (1 photos) and a 390 overflow from the grid (fixed with grid-cols-[minmax(0,1fr)]); Faster next time: check the mobile grid template first; Perfect? no; Follow-up: WatchedFolder copy button overlaps the path tail at 390 px (existing component).
