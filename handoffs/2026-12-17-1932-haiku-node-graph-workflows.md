# Node graph: named workflows, save/load, templates

## Asked

Parity queue task (node-editor, p1): named workflows with save/load, import/export, shown in the graph demo. Judged by look at /design/demo/graph.

## Plan

- [x] Pure store with injected storage (workflowStore.ts) + tests
- [x] WorkflowBar in NodeToolbar.tsx, catalog keys fr and en
- [x] Wire into the graph demo (registerKey storage)
- [x] tsc, biome, scripts/check.mjs, build, screenshots 1280 / 390 / dark
- [ ] Draft and view restored on reopen (not done, see Decisions)
- [ ] Templates (not done)

## Decisions

- Base: origin/agent/graph-demo (PR #58 still open).
- Delete uses a two-step confirm button in the bar, not a Dialog (charts does not depend on @blue-design/ui).
- WorkflowBar is exported, but NodeEditor does not render it yet (NodeEditor.tsx is touched by #56 and #64).
- Storage goes through registerKey in the site demo, because scripts/check.mjs forbids raw localStorage in apps.

## Files touched

- packages/charts/src/workflowStore.ts (new), workflowStore.test.ts (new)
- packages/charts/src/NodeToolbar.tsx, catalog.ts, index.ts
- apps/site/src/demo/GraphDemo.tsx
- CHANGELOG.md, this handoff

## Changelog line

Node graphs: named workflows in a toolbar (see CHANGELOG.md).

## Retro

- Duration: about 35 min.
- Verified how: vitest (9 tests), tsc, biome, scripts/check.mjs, build, screenshots at 1280, 390 and dark.
- Wasted time on: npm ci (about 5 min); a biome reformat changed the import block, so edits had to be re-read.
- Faster next time: read the storage rule in check.mjs before writing any demo.
- Perfect? no.
- Follow-up: wire draft and view persistence and templates into NodeEditor after #56 and #64 merge.
