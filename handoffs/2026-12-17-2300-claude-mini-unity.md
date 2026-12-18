# Mini Unity demo page

## Asked

Alex (voice request): a "Mini Unity" demo in Blue Design, reusing Card Studio's 3D scene, hierarchy and inspector. Play starts physics, boxes move and collide, selection works from the scene and from the hierarchy, and the hierarchy and inspector should be reusable components.

## Plan

- [x] Physics module with tests (packages/three/src/physics.ts)
- [x] Scene component, pickable boxes, play stepping (packages/three/src/PhysicsBodies.tsx)
- [x] Picker can take a controlled selection (packages/three/src/Picker.tsx)
- [x] Hierarchy component and pure model with tests (packages/data)
- [x] Scene model and inspector rules with tests (apps/site/src/demo/miniUnityScene.ts)
- [x] Page, route, nav entry, i18n fr/en (apps/site)
- [x] Desktop and phone screenshots checked, selection from hierarchy checked
- [ ] Phone layout: hierarchy takes full height when stacked, so the 3D view is small
- [ ] Outline on the selected box is hard to see at the default camera

## Decisions

- Card Studio is not in this session's repo scope (only Assembly-Point/apds), so the demo is built fresh. Its logic was not reused.
- No physics library was added. A small box solver keeps the demo dependency-free and testable.
- Stop restores the scene from before Play, like Unity: edits made while playing are dropped.
- The existing @blue-design/data Inspector is reused as the inspector component. Hierarchy is new.

## Files touched

- packages/three/src/physics.ts, physics.test.ts, PhysicsBodies.tsx, Picker.tsx, index.ts
- packages/data/src/Hierarchy.tsx, hierarchy-model.ts, hierarchy-model.test.ts, catalog.ts, index.ts
- apps/site/src/demo/MiniUnityDemo.tsx, miniUnityScene.ts, miniUnityScene.test.ts, routes.tsx, i18n.ts
- apps/site/src/demoPages.ts, scripts/routes.mjs, CHANGELOG.md

## Changelog line

New Mini Unity demo page (see CHANGELOG.md).

## Retro

- Duration: one session.
- Verified how: vitest on packages/three, packages/data and the scene model (125 tests in the affected run); root tsc; site build; Playwright screenshots of desktop and phone, play and select.
- Wasted time on: a friction bug (applied per solver pass) and a test that assumed no friction.
- Faster next time: write the physics tests first, they caught the friction error.
- Perfect? no
- Follow-up: phone layout (hierarchy stacking), selection outline visibility, rotation is not part of physics.
