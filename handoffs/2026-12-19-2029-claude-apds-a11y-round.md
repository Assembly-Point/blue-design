# Fix APDS accessibility issues

## Asked

Alex (standing authorization, 2026-12-19): fix the accessibility items from the audit backlog, add hover and press states, validate, land on main, report in one line.

## Plan

- [x] Check each audit item against current source (several were already fixed: Dropdown focus, Nav More sheet focus and Escape, tab overflow keys)
- [x] Focus trap also wraps through select and textarea (packages/feedback/src/hooks.ts), with a test
- [x] Spinners stop under reduced motion (motion-safe:animate-spin in 8 places)
- [x] Toast wrapper no longer a second live region (packages/feedback/src/ToastHost.tsx)
- [x] Heart spinner hover: colour only, no scale (packages/ui/src/spinners.css)
- [x] Hover and press states: Button already has hover and active colours in every variant; no change
- [ ] Debate live region: not in this repo (it lives in the Right repo's debate player); not done here
- [ ] Undo toast: ToastHost already shows an Undo action with countdown; no change beyond the live region fix
- [ ] Inert dialogs: not checked in a browser; not verified in source either

## Decisions

- Did not change the AdaptiveSection demo hover (translate on hover) because it demonstrates transitions.

## Files touched

- packages/feedback/src/hooks.ts, ToastHost.tsx, ReconnectDialog.tsx, AsyncButton.tsx, focusTrap.test.tsx (new)
- packages/shell/src/CiPill.tsx, Splash.tsx
- packages/systems/src/save/SaveUI.tsx, automations/AutomationsUI.tsx
- packages/ui/src/spinners.css, apps/site/src/demo/AdaptiveSection.tsx (spinner only; the translate-on-hover demo is kept, see Decisions)

## Changelog line

Accessibility: reduced-motion spinners, single toast announcement, focus trap through text areas and selects.

## Retro

- Duration: about 15 minutes of checks plus the full check run.
- Verified how: npm run check (2146 tests pass, lint, typecheck, scripts).
- Perfect? no. Browser check of the phone More sheet and inert dialog not run.
- Follow-up: remaining audit items in APDS_SWARM_STATE.md (tokens for hard-coded colours, contrast, select, radio, textarea, range, file input).
