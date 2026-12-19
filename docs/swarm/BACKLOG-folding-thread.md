# APDS swarm: backlog from the Folding-target audits (second thread, 2026-12-19)

The mission state is [APDS_SWARM_STATE.md](APDS_SWARM_STATE.md); this file only adds the backlog and decisions from a parallel run that targeted Folding. Switch onClick was fixed by PR 231 first.

Persistent state of the Blue Design improvement mission. Update it every round. Round reports are in `handoffs/`.

## Setup

- APDS: this repo (`Assembly-Point/apds`, React + Tailwind, `packages/*`).
- Target app: Folding (`Assembly-Point/Folding`, vanilla TypeScript in `v6/`, imports nothing from APDS today).
- Agents: ten read-only Haiku auditors per round; the orchestrator owns all edits and merges.

## Round 1 (2026-12-19)

Agents 02 to 10 reported. Agent 01 (Folding UX audit) returned nothing: rerun in round 2.

### Done in round 1

- Reduced motion (OS or Appearance setting) stops looping animations instead of cycling them at 1 ms.
- Slider thumb and focus ring styled (`.blue-design-slider` shared with `.blue-design-range`).
- Switch keeps its toggle when the caller passes `onClick`; Textarea counter works uncontrolled; disabled Input and Textarea drop the hover border; Progress honours `motion-reduce`.

### Backlog (impact / effort / risk; evidence is in the agent reports, summarised here)

| # | Item | Source | I / E / R |
| --- | --- | --- | --- |
| 1 | Field border below 3:1 (`--ap-border` 1.4:1): add `--ap-border-input`, use in Input, Textarea, Checkbox | visual | H / S / L |
| 2 | White on dark `--ap-danger` is 3.35:1: add `--ap-on-danger` | visual | M / S / L |
| 3 | Tailwind shadow, text and spacing scales are not wired to `--ap-*` tokens, so compact density barely applies | visual | H / M / M |
| 4 | Dropdown and Nav overflow menu: move focus into the menu, Escape returns focus, add tests | a11y, interaction | H / M / M |
| 5 | DataTable column reorder is drag only (WCAG 2.5.7): add move left and right | a11y | H / M / L |
| 6 | Target size under 24 px: SidePanel tools, Switch, separators, resize handle | a11y | M / M / M |
| 7 | Wizard step announcement and error association | a11y | M / M / L |
| 8 | Move React UI out of `packages/tokens` into `ui`; one `IconButton`; one `clamp` module | architecture | H / M / M |
| 9 | Remove Lexend side-effect import from the `ui` barrel; split `./internal` exports | architecture, dx | M / S / L |
| 10 | Prop vocabulary: `tone`, `size`, `onCheckedChange`/`onValueChange`, `Tabs` alias for `LineTabs`, `Dialog size` | dx | H / M / M |
| 11 | Bundle gate: entry chunk has no three or maplibre, total JS gzip within 5% of baseline | performance | H / M / L |
| 12 | Focus colour single token with a 3:1 test per skin and mode; `forced-colors` and `prefers-contrast` | benchmark | M / M / L |
| 13 | Motion tokens by role; replace ad hoc durations | interaction, benchmark | M / M / L |
| 14 | Tooltip, scrub-to-adjust number field, select with search, tab overflow: adopt from Folding | gaps | H / L / M |
| 15 | Folding token bridge (CSS alias layer behind `data-design`, default off) | migration | M / M / L |
| 16 | Check scripts only scan top-level `.tsx` for hex colours: widen to `.ts` and `.css` | visual | M / S / L |

### Decisions

- Folding is not rewritten in React. Order: token bridge (A), shared vanilla behaviour for leaf controls only if two apps need them (B), React islands for new surfaces after measuring bundle cost (C). No web-component wrappers.
- Reference implementation for the React stack: Storage (per migration agent; unverified, repo not cloned).

### Known gaps in the evidence

All reports are static reads: no browser run, no axe run, no bundle measurement. Contrast numbers were computed from token values. Fluent, Atlassian, Polaris and Apple HIG were not benchmarked in round 1.

### Metrics baseline (from `.overnight/BASELINE.json`, 2026-12-18)

JS raw 8,285,184 B; JS gzip about 2,356,382 B (estimate); `npm run check` 43 s; 1,779 tests. Migration ledger: no application has migrated to APDS; Folding uses none of it.
