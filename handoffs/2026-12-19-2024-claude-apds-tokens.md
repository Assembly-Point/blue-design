# Add APDS tokens and fix contrast

## Asked
Alex (standing authorization, 2026-12-19): replace the hard-coded colours from the audit backlog with tokens, apply the contrast fixes, validate, land on main, report in one line.

## Plan
- [x] Read audit backlog (docs/apds-swarm-audit-2026-12-19.md) and check-tokens.mjs
- [x] Inventory raw hex outside token files (214 lines, most are data, brand or canvas)
- [x] Tokenize automation category colours and the hero stage background
- [x] npm run check
- [ ] Commit, integrate origin/main, PR, merge
- [ ] Remaining literals listed in the Retro as follow-up

## Decisions
- Token values are unchanged, so no visual change. The look is the same in both schemes.
- Brand swatches (About), user-pickable colours (Profile, map, automations presets), SVG export strings and canvas drawing stay literal: they are data, not theme colours.
- Contrast: the field border token (--ap-border-input) already meets 3:1, and the skin contrast tests pass (148 tests in packages/tokens).

## Files touched
- packages/tokens/src/tokens.css
- packages/systems/src/automations/AutomationsUI.tsx
- apps/site/src/Particles.tsx
- handoffs/2026-12-19-2024-claude-apds-tokens.md

## Changelog line
None: no change a person would notice.

## Retro
- Duration: about 15 minutes of work.
- Verified how: npm run check (lint, typecheck, 333 test files, 2,211 tests, token and export checks).
- Wasted time on: the audit's 202 count does not match the current tree. check-tokens.mjs already passes, so the count is a stale baseline.
- Faster next time: start from the check-tokens allow list, not from raw grep.
- Perfect? no
- Follow-up: about 200 raw hex literals remain (see the handoff Retro). A full contrast pass per skin with a rendered axe run has not been done.
