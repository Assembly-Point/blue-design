# WatchedFolder card (path, interval, scan now)
## Asked
Parity task `2026-12-18-implement-watchedfolder-card-path-interval-scan-now` (impl-50): build the "Dossier surveillé" card from the Phototech reference, with path, interval, Scan now, running and error states, fr/en keys, proof on /design/demo/data.

## Plan
- [x] model: interval options and middle truncation (watched-folder-model.ts + test)
- [x] component WatchedFolder.tsx + tests (interval, scan once, empty path disabled, running, error)
- [x] catalog strings fr first, en second; export from index.ts
- [x] variant entry for the builder, sample in DataDemo (/design/demo/data)
- [x] biome, check.mjs, check-layers, full tsc, vitest, build, PNG proof 1280 and 390, light and dark, running state

## Decisions
- No `Select` exists in @blue-design/ui: the interval uses a native select styled like Inspector's control.
- Path is shown read-only (middle-truncated) with Copy and Browse; no `onPathChange` (the app sets the path through Browse).
- Extra props beyond the task body: `lastResult`, `scanning`, `progress`, `error`, because the running and error states need them.
- The card never scans: all actions are callbacks.

## Files touched
- packages/data/src/WatchedFolder.tsx, WatchedFolder.test.tsx
- packages/data/src/watched-folder-model.ts, watched-folder-model.test.ts
- packages/data/src/catalog.ts, index.ts, variants.ts, demos/componentDemos.tsx
- apps/site/src/demo/DataDemo.tsx
- CHANGELOG.md

## Changelog line
The watched-folder card shows the folder being watched (path cut in the middle, with copy and Browse), a check interval from 5 minutes to once a day, an Active or Paused pill, an enable switch, a Scan now button with a running state, the last scan, and any error.
  fr: La carte « Dossier surveillé » montre le dossier surveillé (chemin tronqué au milieu, avec copie et Parcourir), la fréquence de vérification (de 5 minutes à une fois par jour), une pastille Actif ou En pause, un interrupteur d’activation, un bouton Scanner maintenant avec son état en cours, le dernier scan et toute erreur.

## Retro
Duration: about 40 min; Verified how: vitest (9 new + 175 data/site), tsc, check.mjs, check-layers, build, shot.mjs PNGs; Wasted time on: shot.mjs --click-text needs the English label on the site, and --eval scroll fails silently until --wait-text; Faster next time: use --wait-text before --eval; Perfect? no; Follow-up: the reference's Désactiver button and "Passerelle IA" row are not in this card.
