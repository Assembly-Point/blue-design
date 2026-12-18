---
id: 2026-12-18-implement-graph-assistant-prompt-box-answers-nothing-make-
kind: implement
app: node-editor
title: Graph assistant prompt box answers nothing: make it answer locally (rule-based) or hide it
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-117
created: 2026-12-18T13:46:29.332Z
claimed: 2026-12-18T13:46:38.903Z
heartbeat: 2026-12-18T13:52:19.896Z
deadline: 2026-12-18T14:21:38.903Z
pr: https://github.com/Assembly-Point/apds/pull/216
completed: 2026-12-18T13:56:05.776Z
---

PR #210 (merged by Alex) added NodeAssistant (packages/charts/src/NodeAssistant.tsx) whose header comment says it is 'a text box that answers nothing yet (no model is called here)'. AGENTS 11: never ship a control for a feature that does not work yet. A prompt box you can type in that never replies is exactly that. Fix, in order of preference: (1) a local rule-based responder (pure function in packages/charts, no network): parse the prompt for a few intents in fr and en: 'problems/problèmes' -> list the current problems and select the first; 'tidy/ranger' -> run Tidy graph; 'add node/ajouter un noeud <type>' -> add a node of that type via the same command the menu uses; 'run/lancer' -> Run; 'undo/annuler'; 'what is/explain' -> describe the selected node from its definition; unknown -> a polite fr/en 'I can do: ...' answer that lists the supported commands as clickable chips. Replies appear in a message list above the box (role=log, aria-live polite), Enter sends, Shift+Enter newline, Escape clears, history with ArrowUp (reuse composerKeys from the Berry Sage assistant: git grep composerKeys), message list scrolls to the newest. Vitest outcome tests for the responder (each intent returns the right action and reply text in fr and en; unknown returns the help). (2) If (1) cannot be finished in the budget, REMOVE the text box (keep only the chips) and file the rest. Proof: shot.mjs at /design/app/irrigation/ 1280x900 and 390x800, light and dark, --lang fr: type 'problèmes' (use --focus + --eval to set value and dispatch input, then --key Enter), screenshot the reply and the effect; LOOK at every PNG. Rebase on origin/main first; CHANGELOG en+fr.

## Log

## Retro

Did rule responder (preference 1) with NodeEditor command prop. Deferred add-node and explain intents: GraphDemo has no library and NodeEditor exposes no selection. WISH: a shot.mjs pre-eval that waits for a selector (poll) instead of failing when the page is not rendered yet; a note that dock tab switches hide the assistant reply.
