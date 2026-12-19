# APDS swarm state

Last updated 2026-12-19 by the thread "Run Blue Design improvement swarm".

## Objectives

Make Blue Design (APDS) the shared, accessible, tested UI foundation for the ecosystem, one small validated change at a time. Source of truth: the brief in the thread, AGENTS.md and CLAUDE.md.

## Agent assignments

The 10-agent Haiku swarm from the brief has not been launched. The work so far is one session working inline, which is cheaper for small validated changes. Parallel audits remain an option for later iterations.

## Baseline (2026-12-19, d1ca2d0)

- `npm run check`: lint, typecheck, 1,946 unit tests in 307 files, roadmap and script checks all pass.
- Open follow-ups: handoffs/OPEN.md.

## Completed work

- Data table filters fold behind one Filters button under 640 px (packages/data/src/FacetBar.tsx). Handoff: handoffs/2026-12-19-1828-claude-facet-fold.md. Checked at 390 px with screenshots. Tests: 1,948 pass.

## Outstanding work

- Audits from the brief (application UX, architecture, component parity, accessibility, performance, migration matrix) are not done.
- Open items in handoffs/OPEN.md, including the Meta duplicate head tags and the calendar phone view.

## Key findings

- Meta duplicates: static head tags and the React `<Meta>` helper both emit title and og tags. Fix needs a browser check, since React 19 hoisting is involved.
- CardGrid tests select `button[aria-expanded]`, which is fragile now that the filter toggle is also a disclosure button.

## Architectural decisions

- Filter chips and Clear stay outside the phone fold, so active filters are never hidden.
- Branch for this work: claude/project-thread-aox0uz, merged to main by PR after `npm run check` passes.

## Known regressions

None known from this change.

## Next tasks

1. Calendar phone view: under about 480 px, add an agenda or list view (handoffs/OPEN.md, calendar chips item).
2. Meta duplicate tags in the head (handoffs/OPEN.md, favicons item).
3. Start the accessibility audit (Agent 06 brief) with the existing e2e/a11y.spec.ts findings.
