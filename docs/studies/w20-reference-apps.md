# W20: reference apps (GitHub, Linear, Gmail) for Blue Design

Scope: web UI patterns a design system should copy. Read-only study. Only facts seen in fetched pages or search results are listed; anything else is marked UNVERIFIED.

Repo note: the path `web` was named in the brief but no `web` repo exists under `Documents\GitHub`. This study is web research, so no repo files were read beyond `apds\AGENTS.md` (rules only).

## 1) Inventory

| Feature | App | Source | Key names / facts seen |
|---|---|---|---|
| Command palette | GitHub | https://docs.github.com/en/get-started/accessibility/github-command-palette | Opens with Ctrl+K (Win/Linux) / Cmd+K (Mac); Ctrl+Alt+K also listed. Modes: search/navigation, command mode entered with `>` or Ctrl+Shift+K. `?` shows help. Shortcuts are customizable in Accessibility settings. |
| Palette scopes | GitHub | same | Global commands (e.g. "Import repository"), repository commands (e.g. "Copy Clone HTTP URL"), org commands (e.g. "New team in <organization>"). Suggestions are scoped to the current repo/account/org. |
| Keyboard help dialog | GitHub | https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts | Typing `?` opens a per-page shortcut list. Character shortcuts can be disabled while modifier shortcuts stay on. |
| Site-wide shortcuts | GitHub | same | `S` or `/` focuses search; `G N` goes to notifications; `Option/Alt+↑` moves focus to hovercard; `Esc` closes hovercard. `.` opens the editor on repo/PR. |
| Keyboard shortcut list | Gmail | https://support.google.com/mail/answer/6594 | Shortcuts are opt-in ("Turn on keyboard shortcuts"), `?` opens the dialog. Compose `c`; compose in new tab `d`; search `/`; chat search `q`; more actions `.`; move to `v`; label `l`. Multi-select: `* a`, `* n`, `* r`, `* u`, `* s`, `* t`. Ctrl/⌘ replaces ⌘ on PC. |
| Sync engine | Linear | https://linear.app/now/scaling-the-linear-sync-engine | Talk by Tuomas Artman (June 29, 2023). Page confirms a realtime sync engine, that the app stays responsive, and that the API grew out of scaling problems. Mechanisms are NOT in the fetched text. |
| Sync engine (third party) | Linear | https://iocombats.com/blogs/linear-sync-engine-local-first-architecture-explained ; https://bramsley.studio/articles/linear-sync-engine/ | Third-party summaries mention a transaction queue, sync ids, delta packets, and CRDTs. UNVERIFIED: not confirmed against Linear's own docs. |
| Linear docs | Linear | linear.app/docs/keyboard-shortcuts, linear.app/docs/conceptual-models | Both returned 404 at fetch time. Linear's shortcut list and command menu are UNVERIFIED here. |
| Gmail undo / offline help | Gmail | support.google.com/mail/answer/3120 | 404 at fetch time. Undo-send and offline behaviour are UNVERIFIED here. |

Not studied (no source fetched): notifications UI, density settings, list/detail layout details, tokens, fuzzy matching algorithm. Those need a second pass.

## 2) How the best ones work (what to copy)

- **GitHub command palette.** One shortcut opens a single input that switches modes by prefix (`>` for commands). Suggestions depend on where you are, so repo-level actions appear only inside a repo. Copy: scoped commands and a prefix to switch modes.
- **GitHub `?` help dialog.** Every page documents its own shortcuts, reachable from anywhere by one key. Copy: a global `?` cheat-sheet fed by each view's registered shortcuts.
- **Gmail single-letter actions with a help dialog.** Actions are one key (`c`, `/`, `v`, `l`), and multi-select uses a `*` prefix. Shortcuts are opt-in, which avoids stealing keys from users who do not want them. Copy: opt-in mode, `*`-style selection prefix.

What makes them good: the shortcut is always discoverable (`?`), the palette is the fallback for anything not memorised, and scope limits the list to what applies here.

## 3) Flaws and what to avoid

- **Shortcut collisions with OS/browser.** GitHub's own docs say default palette keys can clash with OS and browser shortcuts and offer a customization path. Avoid: ship defaults that clash, or make them non-rebindable.
- **Character keys vs. typing.** GitHub needs a setting to disable character shortcuts. Avoid: single-letter shortcuts that fire while focus is in an input.
- **Opt-in discoverability.** Gmail hides shortcuts behind a setting, so most users never see them. Avoid: making power features invisible by default.
- **Over-long help.** The GitHub keyboard page is long and per-page. Avoid: a help list that is not filtered to the current view.
- **Linear and Gmail offline behaviour not verified.** Do not copy claims about offline from third-party summaries without checking Linear's own pages.

## 4) Design tokens seen

- None extracted. The fetched GitHub and Gmail pages contain no CSS or token values.
- A third-party plugin page (open-design.ai) describes Linear as "ultra-minimal, precise, purple accent". UNVERIFIED, not from Linear's site, and no hex values were seen.

## 5) Port to React: component notes

- `CommandPalette` props: `open`, `onOpenChange`, `commands: Command[]`, `scope: string`, `mode: "search" | "command"`. State: query, active index, mode derived from the leading `>`. Keyboard: Up/Down move, Enter runs, Esc closes, Ctrl/Cmd+K toggles. Filters by scope before fuzzy matching.
- `Command` type: `{ id, label, keywords?, scope, shortcut?, run(): void, when?(): boolean }`.
- `useHotkeys` hook: registers shortcuts per view, returns an unregister function. Needed for the `?` dialog and for customization.
- `ShortcutHelpDialog` props: `open`, `shortcuts: Shortcut[]` (grouped by scope). Opened by `?`, ignored while typing in inputs.
- `useOptimisticAction` (or equivalent) state: `pending`, `rollback()`. Apply the local change at once, roll back on error. Gmail's undo snackbar is a related pattern; not verified in source.
- Multi-select: `selectedIds: Set<string>` plus a `*`-prefix chord hook; gated by an opt-in setting.

## 6) Variants worth offering (owner to veto)

1. **Palette-first:** one `Cmd+K` palette holds every action; no per-view shortcut list. Simplest to build.
2. **Cheat-sheet-first:** `?` dialog is the main discovery surface; palette is secondary (GitHub-like).
3. **Single-key power mode:** Gmail-style letter shortcuts, opt-in, with `*`-prefix multi-select.
4. **Scoped palette:** commands grouped by repo/org/account, with prefix modes (`>` commands, `#` items). Closest to GitHub.
5. **Optimistic + undo snackbar:** every destructive action applies at once with a timed undo. Pairs with the palette.

Top 3 to extract: (1) GitHub's scoped command palette with `>` mode switch, (2) the `?` per-view shortcut dialog, (3) Gmail's opt-in shortcuts with `*`-prefix multi-select.

Sources:
- https://docs.github.com/en/get-started/accessibility/github-command-palette
- https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts
- https://support.google.com/mail/answer/6594
- https://linear.app/now/scaling-the-linear-sync-engine
- https://iocombats.com/blogs/linear-sync-engine-local-first-architecture-explained (third party, unverified)
- https://bramsley.studio/articles/linear-sync-engine/ (third party, unverified)
