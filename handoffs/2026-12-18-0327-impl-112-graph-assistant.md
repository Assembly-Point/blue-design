# Node graph: assistant prompt box and action chips (UI only)

Task: 2026-12-18-implement-node-graph-assistant-prompt-box-and-action-chips (impl-112)

## Asked
Prompt box plus action chips on the node graph page (/design/app/irrigation/). No model call.

## Plan
- [x] Assistant tab in NodeEditorPanel (prompt box + chips)
- [x] Chips run real panel actions (Find problems, Show history); no Tidy chip (tidy lives inside NodeEditor, not reachable from the panel)
- [x] Prompt submit shows empty-state hint only, no fetch (tested)
- [x] fr + en labels in catalog.ts
- [x] tsc, check.mjs, check-layers, check-i18n, vitest, biome
- [x] Desktop light/dark PNG proof, chip click verified (dock=problems)
- [ ] Phone (390) sheet proof: not captured (sheet not reachable by shot.mjs flags)

## Decisions
- Did not reuse packages/systems/src/assistant: it is a chat for a model; the graph needs a prompt box and chips only.

## Files touched
packages/charts/src/NodeAssistant.tsx (new), NodeAssistant.test.tsx (new), NodeEditorPanel.tsx, catalog.ts, index.ts, apps/site/src/demo/GraphDemo.tsx, CHANGELOG.md

## Changelog line
Assistant tab under the node graph (prompt box, Find problems, Show history).

## Retro
Duration ~35 min. Verified: vitest (44 pass across 3 files), tsc, check scripts, desktop shots 1280 light and dark, chip click via eval.
Wasted time on: shot.mjs --click-text needs the exact visible label (English by default); phone sheet not reachable.
Faster next time: check the task's route in scripts/routes.mjs before shooting.
Perfect? no. Follow-up: Tidy chip needs NodeEditor to expose its layout action; phone proof.
