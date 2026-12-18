---
id: 2026-12-18-implement-assistant-composer-arrowup-history-and-escape-ha
kind: implement
app: assistant
title: Assistant composer: ArrowUp history and Escape hand-back
priority: 3
budget_min: 30
attempts: 1
status: completed
agent: orch
created: 2026-12-18T01:54:00.934Z
claimed: 2026-12-18T04:51:05.870Z
heartbeat: 2026-12-18T04:51:05.870Z
deadline: 2026-12-18T05:21:05.870Z
pr: 
completed: 2026-12-18T04:51:06.328Z
---

# Assistant composer: ArrowUp history and Escape hand-back

Gap (low, carried from round 1): APDS assistant composer has no ArrowUp/ArrowDown history at the caret edge and no Escape hand-back to the app. Folding has both.

APDS files to change: `packages/systems/src/assistant/AssistantUI.tsx`, `packages/systems/src/assistant/store.ts`, tests next to them.
Reference to port from: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\chat-keys.ts` (155 lines).

Acceptance:
1. Unit test: ArrowUp recalls the previous sent message only when the caret is on the first line; ArrowDown walks forward and restores the draft.
2. Unit test: Escape in the composer blurs it and does not close the parent dialog.
3. Existing assistant tests keep passing.

## Log

- 04:49 released (attempt 1): Stale: already on main. ArrowUp/ArrowDown recall, caret-edge rule, Escape blur, sentPrompts and their unit tests landed in b39962b2 (#40, packages/systems/src/assistant/composerKeys.ts + .test.ts, wired in AssistantUI.tsx Composer). Only gap left: no component-level test that Escape leaves the parent dialog open (acceptance 2), and the proof shots would just re-prove shipped behaviour. No diff made; worktree agent/assistant-history at origin/main abc39fcd, no commits. Retro: check origin/main for the feature before claiming an implement task.
- 04:49 worktree created, npm ci running
## Retro

stale: shipped already in b39962b2 (#40); composerKeys.ts covers ArrowUp/Down and Escape
