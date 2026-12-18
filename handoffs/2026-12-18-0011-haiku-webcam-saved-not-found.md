# Webcam: saved camera not found state

## Asked

Parity task (chess): Webcam shows "Saved camera (not found)" when the remembered camera is gone, and falls back to default.

## Plan

- [x] Add `savedDeviceId` prop, check it against the device list before start
- [x] i18n keys Ui.Webcam.Saved.NotFound / Ui.Webcam.Saved.Hint (fr, en)
- [x] Test packages/ui/src/Webcam.test.tsx
- [x] Demo instance in CameraDemo (/design/demo/camera/)
- [ ] Build, screenshot 1280/390 light/dark

## Decisions

- The check runs only when the start id equals savedDeviceId (one extra enumerate, no change for other starts).
- Missing saved id: open with no exact deviceId; select keeps showing the disabled not-found option.

## Files touched

- packages/ui/src/Webcam.tsx, packages/ui/src/Webcam.test.tsx (new), packages/ui/src/catalog.ts
- apps/site/src/demo/CameraDemo.tsx, apps/site/src/i18n.ts, CHANGELOG.md

## Changelog line

The webcam input shows "Saved camera (not found)" when the camera you chose before is gone, says so in a hint, and falls back to the default camera.
fr: L'entrée caméra affiche « Caméra enregistrée (introuvable) » lorsque la caméra choisie auparavant n'est plus là, l'indique dans un court message, et utilise la caméra par défaut.

## Retro

Duration: ~15 min; Verified how: vitest (2 tests), biome, scripts/check.mjs; Wasted time on: reading the implementer docs twice; Faster next time: read the task file first; Perfect? no; Follow-up: visual check pending.
