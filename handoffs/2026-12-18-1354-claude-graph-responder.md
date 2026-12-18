# Graph assistant prompt box answers (task graph-assistant-prompt-box-answers-nothing)

## Asked
The graph Assistant prompt box answered nothing (AGENTS 11: no control for a feature that does not work). Preference 1: a local rule-based fr/en responder with outcome tests, replies in a role=log list, Enter sends, ArrowUp history.

## Plan
- [x] Pure responder packages/charts/src/assistantReply.ts + outcome tests (fr and en)
- [x] NodeAssistant: message list (role=log, aria-live polite), Enter sends, Shift+Enter newline, Escape clears, ArrowUp via systems composerKeys
- [x] NodeEditor `command` prop (tidy, undo) with nonce, same pattern as restore/focus
- [x] GraphDemo wires the five actions; the Assistant tab stays open after an action
- [x] Proof: 1280 and 390, light and dark, irrigation page, prompt "problèmes" sent with Enter
- [ ] Add: prompt "ajouter un noeud" (needs a library in GraphDemo; not wired)
- [ ] Add: "what is / explain" the selected node (no selection API on NodeEditor)

## Decisions
- Problems selects the first node with an issue and keeps the Assistant tab open. Switching to the Problems tab hid the reply.
- charts now depends on @blue-design/systems (layer 5 over layer 2) to reuse composerKeys; systems index re-exports composerKeys.

## Files touched
packages/charts/src/{assistantReply.ts, assistantReply.test.ts, NodeAssistant.tsx, NodeAssistant.test.tsx, NodeEditor.tsx, catalog.ts, index.ts}, packages/charts/package.json, packages/systems/src/assistant/index.ts, apps/site/src/demo/GraphDemo.tsx, CHANGELOG.md, package-lock.json

## Changelog line
See CHANGELOG.md top entry (en + fr).

## Retro
- Verified: vitest charts (195 pass), tsc, check.mjs, check-layers, check-i18n, biome; four PNG shots (tmp/graph-responder-*.png).
- Wasted time on: shot.mjs pre-eval runs before the page renders (needs a polling loop for role=tab); Problems tab switch hid the reply.
- Faster next time: write the pre-eval poll first.
- Perfect? no. Follow-up: add-node and explain intents (see Plan).
