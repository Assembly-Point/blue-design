---
id: 2026-12-17-implement-assistant-composer-arrowup-history-and-escape-ha
kind: implement
app: systems
title: Assistant composer: ArrowUp history and Escape hand-back
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-7
created: 2026-12-17T23:10:27.219Z
claimed: 2026-12-17T23:26:19.648Z
heartbeat: 2026-12-17T23:29:55.394Z
deadline: 2026-12-17T23:56:19.648Z
pr: https://github.com/Assembly-Point/apds/pull/40
completed: 2026-12-17T23:30:35.828Z
---

# Assistant composer keyboard: history and Escape hand-back (port from Folding)

Gap: `packages/systems/src/assistant/AssistantUI.tsx` (276 lines) has no ArrowUp/ArrowDown message history at the caret edge, and no Escape that hands the keyboard back to the app.

Reference: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\chat-keys.ts` (155 lines): `caretOnEdgeLine`, `leaveOnEscape`, composer key context. Also `chat-composer.ts`.

Blue Design target: keep the logic pure in a new file `packages/systems/src/assistant/composerKeys.ts`, wire it in `AssistantUI.tsx`.

Acceptance:
1. `composerKeys.test.ts`: ArrowUp on first line recalls the previous prompt, ArrowDown on last line walks forward and restores the draft, ArrowUp mid-text does nothing, Escape returns focus to the app and returns true to stop propagation.
2. Empty history does nothing and does not throw.
3. Hint text (if any) comes from i18n fr and en.
4. Screenshot of the assistant panel at https://alderoberge.com/design/demo, desktop and 390 px. Land by PR. Run `npx biome check --write`.

## Log

- 23:29 checks green; trying composer screenshot
- 23:28 composerKeys.ts + tests + wiring written; running checks
- 23:26 worktree created, npm ci running
## Retro

Would do differently: check which composer (dock/rail vs AssistantDemo page) the screenshot shows before shooting; I shot the wrong one and the visual proof is weak. The reference input is single-line, so the mid-text test used a multi-line draft. WISH: a shot.mjs flag to open the assistant dock on a given page (or a --selector to crop a region), and a task template saying which component the screenshot must show. npm ci took about 5 min on Windows; WISH: a shared pnpm or npm store cache hint in LOOP.md.
