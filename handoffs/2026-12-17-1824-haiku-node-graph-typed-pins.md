# Node graph: typed pins, groups, validation (model)

## Asked

Parity loop task 1/5 for the Blue Design NodeEditor (gap vs vvd-photo-metadata Auto Subs studio): add typed pins, groups and validation to the pure graph model. Task id 2026-12-17-implement-node-graph-typed-pins-groups-validation-model.

## Plan

- [x] read graphModel.ts and tests, worktree agent/node-graph-typed-pins
- [x] typed pins (inTypes/outTypes, 'any' matches) and type check in connect
- [x] groupNodes / ungroup, removeNodes prunes groups
- [x] validateGraph (errors first)
- [x] tests in graphModel.test.ts, catalog key Charts.NodeEditor.Error.Type (fr/en)
- [x] biome, vitest, typecheck
- [ ] PR, ship task, taskq done

## Decisions

- Types are optional on GNode so existing graphs keep working (missing type = 'any').
- Group is optional on Graph; a node belongs to at most one group.
- Validation returns English `message` plus a stable `code`, so the UI translates by code later (no new catalog keys for issues).
- NodeEditor.tsx untouched (series 2).

## Files touched

- packages/charts/src/graphModel.ts
- packages/charts/src/graphModel.test.ts
- packages/charts/src/catalog.ts (one new reason key, fr and en)
- CHANGELOG.md

## Changelog line

Node editor model: pins can have types (a wire between different types is refused with a reason), nodes can be grouped, and the graph can report problems (loops, missing pins, unwired inputs) before you run it.
fr: Modèle de l’éditeur de nœuds : les broches peuvent avoir un type (un fil entre types différents est refusé avec une raison), les nœuds peuvent être regroupés, et le graphe peut signaler ses problèmes (boucles, broches absentes, entrées sans fil) avant l’exécution.

## Retro

Duration: about 20 min; Verified how: vitest graphModel (22 pass), biome, typecheck of changed files with a narrow tsconfig; Wasted time on: full `tsc -p tsconfig.json` crashed (tsgo out of memory under load) and Git Bash fork errors; Faster next time: narrow tsconfig from the start; Perfect? no (UI still ignores types and groups until series 2); Follow-up: series 2 renders type colours and group frames in NodeEditor.tsx.
