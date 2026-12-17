# 3D page: lighting, shadows, AO, AA, textures, quality tiers
## Asked
"On the 3D page, add lighting, shadows, ambient occlusion, quality, antialiasing, textures, etc. like we do in Cards and Hexalt."

## Plan
- [x] Read Cards, Hexalt, Chess code; write packages/three/docs/rendering-notes.md
- [ ] quality.ts: 4 tiers, overrides, versioned persistence, fps advisor (tests)
- [ ] Lighting rig, shadows, GTAO + SMAA + bloom composer, contact shadows, procedural PBR textures
- [ ] QualityPanel in the viewport, 2 new variants, existing variants on the new rig
- [ ] apps/demo/src/Scene3D.tsx wired; screenshots 375 and 1280, light and dark

## Decisions
- Cards and Hexalt use no AO or postprocessing (only MSAA, PCF shadows, PMREM IBL); AO via three's own GTAOPass, no new dependency.

## Files touched
- packages/three/**, apps/demo/src/Scene3D.tsx

## Changelog line
The 3D view now has real lighting, shadows, ambient occlusion, antialiasing and textures, with a Quality panel.
  fr: La vue 3D a maintenant un vrai éclairage, des ombres, de l'occlusion ambiante, de l'anticrénelage et des textures, avec un panneau Qualité.

## Retro
Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up:
