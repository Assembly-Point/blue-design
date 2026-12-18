# Add 3D display layers to the demos

## Asked

Alex (voice): in all 3D demos, toggles for textures, X-ray (see behind), wireframe, scene, lights, shadows and ambient occlusion. Reuse the Card Studio 3D logic as a framework, built as a shared display system the demos show and the Mini Unity demo can adopt.

## Plan

- [x] Read packages/three (Scene, Effects, Lighting, Viewport3D) and docs/rendering-notes.md
- [x] Pure rules and tests (displayLayers.ts)
- [x] Scene-side applier (applyLayers.tsx)
- [x] Icon bar with fr/en labels (DisplayLayerBar.tsx, layerMessages.ts)
- [x] Opt-in `displayLayers` prop on Scene and Viewport3D; all demos in componentDemos.tsx and Spinner3D
- [x] Tests, biome, build, browser check of toggles and wireframe
- [ ] PR (held: main is red, see Decisions)

## Decisions

- Card Studio is repo Assembly-Point/Cards. Not read here: GitHub access is scoped to this repo. Used docs/rendering-notes.md (read from the local Cards checkout on 2026-12-17) instead.
- "Scene" hides the models and keeps the backdrop (floor, grid, view cube) via userData blueDesignKeep. "Lights" hides light sources and the generated environment and shows a flat ambient light.
- AO and shadows are shown disabled on tiers that cannot draw them, never hidden.
- Layer state is per view, not in the URL (not yet). Mini Unity can use `layers` / `onLayersChange` to control it.

## Files touched

- packages/three/src/displayLayers.ts, useDisplayLayers.ts, applyLayers.tsx, DisplayLayerBar.tsx, layerMessages.ts, displayLayers.test.ts
- packages/three/src/Scene.tsx, Viewport3D.tsx, StudioFloor.tsx, index.ts, demos/componentDemos.tsx, package.json
- apps/site/src/demo/Spinner3D.tsx, package-lock.json

## Changelog line

3D demos have display layer buttons: textures, X-ray, wireframe, scene, lights, shadows and ambient occlusion.
fr: Les démos 3D ont des boutons de couches d’affichage : textures, rayons X, fil de fer, scène, lumières, ombres et occlusion ambiante.

## Retro

Duration: about 35 min; Verified how: vitest (packages/three, 45 pass), biome, tsc (Blue Design only, worker error pre-existing), build, headless Chromium toggle check + wireframe screenshot; Wasted time on: looking for Card Studio code outside scope; Faster next time: check the layer group label language first; Perfect? no; Follow-up: phone screenshot not yet checked; X-ray look not checked; Mini Unity adoption.
