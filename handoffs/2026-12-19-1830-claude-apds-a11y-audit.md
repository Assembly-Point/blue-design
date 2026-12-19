# APDS accessibility audit (swarm agent 06)

Moved here from the Who's Right repo (docs/handoffs) on 2026-12-19.

Owner:   claude (thread "Audit APDS accessibility")   Branch: main   State: reviewing

## Goal
Find every accessibility barrier in the APDS-based consumer layer and in APDS itself, and turn them into a ranked backlog, so that the next fix pass knows what to change.

## Done when
- [x] `docs/apds-swarm/agent-06.md` lists findings with file, line, WCAG reference, severity and fix.
- [ ] APDS source is readable here, so the APDS-level findings (dialog focus, locale `lang`, token contrast) are verified.
- [ ] The backlog items are fixed, each with an axe or Playwright check.

## Where
- `docs/apds-swarm/agent-06.md`
- Files cited there: `src/components/DebatePlayer.tsx`, `CommandPalette.tsx`, `UndoBar.tsx`, `Panel.tsx`, `Frame.tsx`, `Chat.tsx`, `src/a11y.css`

## How to verify
Read the findings and check the cited lines. Then run `node tools/preview.mjs` (needs `npm run build` and `npm run dev:api`) for the axe baseline.

## Blocked by
`vendor/apds` (`Assembly-Point/apds`) could not be cloned: "could not read Username". Access is needed for the APDS-level items.

## Decisions
- Audit only in this pass, no code changes, as the coordinator asked.
- Findings for the APDS `Dialog`, `lang` on locale switch and token contrast are recorded as unverified, not as bugs.

## Insights
- The pending page-checks handoff is out of date on the effort slider: `EffortPicker.tsx:27` already has an `aria-label`.
