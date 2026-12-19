# Inert page behind custom modals

## Asked

Alex, 2026-12-19, round 2 from the audit backlogs: the accessibility fixes (debate live region, undo toast, inert dialogs). This file covers inert dialogs in APDS; the debate live region and the undo toast live in Assembly-Point/Right.

## Plan

- [x] `inertOutside(el)` in `@blue-design/core/inert`: sets `inert` on every sibling of the modal and its ancestors, restores only what it changed (stacking safe)
- [x] Use it in every div-based `aria-modal` popup: feedback Sheet, shell Nav More sheet, commands Palette (all three variants via Shell), commands CheatSheet, adaptive EconomyBadge panel
- [x] Focus goes back to the opener only after the page is live again (inert elements cannot take focus)
- [x] Tests: core inert unit, Sheet open/close
- [x] Undo toast (ToastHost): screen readers hear the message once from always-mounted status/alert regions, without the Undo and Close buttons; focus moving between toast buttons keeps the timers paused (was: role=status wrapped the buttons, blur resumed)

## Decisions

- `Dialog` (native `<dialog>` + `showModal()`) already makes the page inert, so it is unchanged.
- The inert effect is declared before the focus-restore effect so its cleanup runs first. Nav's More sheet now refocuses More from that cleanup.
- Framework-free helper in core (every modal package already depends on core), with its own subpath so packages do not pull the core barrel.

## Files touched

- packages/core/src/inert.ts, inert.test.ts, package.json (export)
- packages/feedback/src/Sheet.tsx, Sheet.test.tsx
- packages/shell/src/Nav.tsx
- packages/commands/src/PaletteParts.tsx, ShortcutPanels.tsx
- packages/adaptive/src/EconomyBadge.tsx
- packages/feedback/src/ToastHost.tsx, ToastHost.test.tsx

## Changelog line

Accessibility: while a sheet, the command palette, the shortcut list or the economy panel is open, screen readers no longer wander into the page behind it.
  fr: Accessibilité : quand une feuille, la palette de commandes, la liste des raccourcis ou le panneau d’économie est ouvert, les lecteurs d’écran ne se promènent plus dans la page derrière.

## Retro

Duration: 25 min; Verified how: vitest (core, feedback, shell, commands, adaptive), npm run check; Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: VoiceOver rotor pass on a real device not run from the cloud.
