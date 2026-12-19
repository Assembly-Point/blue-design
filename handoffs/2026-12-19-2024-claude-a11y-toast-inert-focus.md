# Fix APDS accessibility: toast live region, inert page behind sheets, Tab in fields

## Asked

Thread "Fix APDS accessibility issues" (Alex's standing authorization, 2026-12-19): fix the accessibility items from the audit backlog, validate, land on main, report in one line.

## Plan

- [x] Read APDS_SWARM_STATE.md, OPEN.md, handoffs; check which audit items are still real
- [x] Nested live regions: remove aria-live from the ToastHost wrapper (each toast already has role status or alert)
- [x] Inert page behind Sheet while open (useInertOthers, restored in order for nested popups)
- [x] useFocusTrap includes select and textarea
- [x] Tests: hooks.test.tsx (Tab from textarea wraps to first button; inert set and removed)
- [x] npm run check (330 files, 2192 tests)
- [x] Changelog line, PR, merge

## Decisions

- Dropdown focus (arrow keys moving DOM focus) and Escape focus return were already in the code, so the audit finding is stale; not changed.
- Nav "More" sheet is not a portal, so the inert hook cannot wrap it without also making its own container inert; left as is.
- Debate live region is in Assembly-Point/Right (docs/swarm/ECOSYSTEM.md), not in apds; not touched here.
- Undo toast: no defect found in the code read; it still uses role status. Not changed.

## Files touched

- packages/feedback/src/ToastHost.tsx
- packages/feedback/src/hooks.ts
- packages/feedback/src/hooks.test.tsx
- packages/feedback/src/Sheet.tsx
- CHANGELOG.md

## Changelog line

Screen readers announce each toast once, and the page behind an open sheet can no longer be reached by Tab, mouse or screen reader; Tab cycles inside selects and text areas too.

## Retro

Verified how: npm run check (exit 0), biome on changed files. Not run: browser check of the sheet in light and dark, phone width.
Follow-up: inert does not cover toasts added to #root while a sheet is open (they stay inert too, as they are in #root); check on a phone.
