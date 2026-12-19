# Galaxy painter for apps (from Assembly Point)

## Asked

"Take a look at the assembly point project. We have a very nice galaxy. At the end of the app, when we zoom out, we could reuse that galaxy." (Right story ending)

## Plan

- [x] Found it: assembly-point js/main.js (buildLiveGalaxy, drawLiveGalaxy), a 2D canvas point cloud
- [x] Port as a pure module with a seeded generator: packages/ui/src/galaxy.ts
- [x] Test
- [ ] Right imports it lazily from "@blue-design/ui/galaxy"

## Decisions

- Subpath export "@blue-design/ui/galaxy", not the index, so apps load it only when needed.
- Arms, bulge and colours unchanged from Assembly Point; added `spin` and `keep`.

## Files touched

- packages/ui/src/galaxy.ts, galaxy.test.ts, packages/ui/package.json

## Changelog line

New galaxy painter in Blue Design: the Assembly Point galaxy, ready for any app to show.
  fr: Nouveau peintre de galaxie dans Blue Design : la galaxie d’Assembly Point, prête à être affichée par n’importe quelle application.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: Assembly Point itself could import this instead of its copy.
