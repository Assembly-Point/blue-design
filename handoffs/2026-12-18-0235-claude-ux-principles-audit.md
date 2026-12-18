# Audit design system against UX principles

## Asked

Alex (2026-12-18): make sure the design system follows these practices: progressive disclosure, essential options first; reversible actions over confirm dialogs; perceived speed (skeletons are another thread's job, so skipped here); smart defaults; direct manipulation; adaptive layouts; personalization (theme, density, text scale, reduced motion, shortcuts) that is remembered; continuous state preservation; purposeful microinteractions; intelligent empty states with an action.

## Plan

- [x] Read AGENTS.md, CLAUDE.md, handoffs MEMORY/OPEN, theme and settings code
- [x] Write this gap list
- [x] PR 1: shared EmptyState with an action (automations rules and log first)
- [x] PR 2: superseded: main already replaced the New page confirm with a template picker (#115), so no change was needed
- [x] PR 3: reduced motion and density as remembered settings in Appearance. Open: the first-paint script does not set data-motion or data-density yet, so a reload can flash the default briefly
- [ ] Later (listed, not started): remembered shortcut rebinding in Settings, last route and scroll restore, optimistic updates audit

## Gap list (by principle)

Status key: GAP = missing or wrong, PARTIAL = exists in some places, OK = present, NOT AUDITED = no time to check in this pass.

| Principle | Status | Evidence | Plan |
| --- | --- | --- | --- |
| Reversible over confirm | PARTIAL | New page confirm is gone on main (template picker, #115).  Delete flows use `ConfirmSheet` / `InlineConfirm` (packages/feedback/src/Confirm.tsx), which is fine for deletes with a typed word. Reload guards (`packages/shell/src/unsaved-guard.ts`) are real unsaved-work prompts and stay. | PR 2 |
| Empty states with action | GAP | No shared EmptyState component (grep finds none). Empty copy is a plain `<p>` with no next step, e.g. `packages/automations/src/RulesPage.tsx:99`, `packages/automations/src/RulesPage.tsx:130`, `packages/systems/src/automations/AutomationsUI.tsx:371`, and `Data.*.Empty` keys in packages/data (Kanban, Queue, Tree, Triage, Inspector, CardGrid, DataTable). | PR 1 |
| Personalization: text scale | OK | `packages/tokens/src/theme.ts` SCALES (50 to 130) written to `data-scale`; picker in `packages/tokens/src/ThemePicker.tsx:231`. | none |
| Personalization: reduced motion | GAP | Only the OS query is honoured (`packages/tokens/src/tokens.css:206`, `packages/ui/src/theme.css:55`). No in-app override, no remembered choice. | PR 3 |
| Personalization: density | PARTIAL | Density exists only inside `packages/data/src/CardGrid.tsx:128` (local state, not remembered, not app-wide). | PR 3 |
| Personalization: shortcuts | PARTIAL | Rebinding model exists (`packages/commands/src/shortcuts.ts`, `createShortcutMap`), but the Settings shortcuts section is read-only (`packages/shell/src/Settings.tsx`, `case 'shortcuts'`). | Later |
| Remember preferences | OK for theme | Theme and filters persist (`packages/tokens/src/theme.ts` THEME_KEY; table filters in URL via `packages/data/src/table-model.ts`). | none |
| Continuous state preservation | PARTIAL | Only "warm start" is remembered (`packages/shell/src/session-start.ts`, sessionStorage, and only for the splash). No general last route, last project or scroll restore. | Later |
| Progressive disclosure | PARTIAL | Settings is already split into sections with search (`packages/shell/src/settings-nav.ts`). Advanced fields in the theme picker were not checked. | NOT AUDITED in depth |
| Smart defaults and autofill | NOT AUDITED | Last-used export directory and similar defaults were not searched. | Later |
| Direct manipulation | NOT AUDITED | SplitPane and FileDropZone exist; inline edit and reorder per list not checked. | Later |
| Adaptive layouts | NOT AUDITED | Nav and SplitPane stack on phones per earlier handoffs; not re-checked here. | Later |
| Microinteractions | NOT AUDITED | Undo toasts exist (`packages/feedback/src/toasts.ts`, `undoable()`); motion timing not checked live. | Later |
| Optimistic UI | NOT AUDITED | Out of this pass (perceived speed is partly skeletons, owned by another thread). | Later |

## Second list (Alex, 2026-12-18 02:31: "ensure app complies")

Scope widened from the design system to the whole app: each app screen must follow both lists.

| Direction | Status | Evidence | Plan |
| --- | --- | --- | --- |
| Recently used projects immediately accessible | PARTIAL | Palette recents exist (`packages/commands/src/recents.ts`), not on the app home. | Later |
| Frequently used tools easier, rare ones in secondary menus | NOT AUDITED | No usage ranking found. | Later |
| Shortcuts suggested automatically | GAP | No suggestion logic found. | Later |
| Users can override every adaptation | OK by design | Economy mode has Undo and a user override (`packages/adaptive`). | none |
| Describe the outcome instead of navigating | GAP | AI mode waits on a model backend (OPEN.md). | Blocked |
| Tactile feel, haptics on mobile | PARTIAL | `navigator.vibrate` only in `packages/commands/src/ContextMenu.tsx`. | Later |
| Everything saves automatically | PARTIAL | Autosave in `packages/data/src/Documents.tsx` and `apps/builder/src/App.tsx`; not checked in every app. | Later |
| Undo history comprehensive | PARTIAL | Builder undo/redo (`apps/builder/src/store.ts`), command history (`packages/commands/src/history.ts`). | Later |
| Previous versions recoverable | GAP | Version store missing (OPEN.md: "History page needs a version store"). | Later |
| Interrupted tasks resume where they stopped | GAP | Only onboarding progress persists (`packages/systems/src/onboarding/progress.ts`). | Later |
| Learn by doing, contextual help | PARTIAL | Onboarding flow exists (`packages/systems/src/onboarding/`). | Later |
| Background work survives navigation | PARTIAL | Optimistic sync in `packages/system-client/src/synced.ts`. | Later |
| Ambient, cross-app, personal assistant | OUT OF SCOPE NOW | Needs product decisions and backends. | Not planned |

## Decisions

- Branch: `claude/project-thread-s6u106` from origin/main (detached HEAD in the checkout before this session).
- Reload guards keep their confirm: they protect unsaved work, which undo cannot restore.
- Reduced motion and density are stored with the theme (one remembered key), not a new storage key.
- Each PR is one principle and ships with its FR and EN strings in the catalog.

## Files touched

- handoffs/2026-12-18-0235-claude-ux-principles-audit.md

## Changelog line

Pending: added with PR 1 to PR 3.

## Retro

Duration: pending; Verified how: pending; Wasted time on: pending; Faster next time: pending; Perfect? pending; Follow-up: NOT AUDITED rows above.
