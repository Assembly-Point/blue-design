# Fix remaining axe accessibility failures

## Asked

Fix the remaining axe failures in the a11y e2e: nested-interactive, label-content-name-mismatch, aria-input-field-name, and dark-mode muted text contrast outside the calendar. Re-run light and dark axe on every route, run npm run check, land on main.

## Plan

- [x] Baseline: `npx playwright test e2e/a11y.spec.ts` against wrangler dev on 8796 (72 failing tests)
- [x] label-content-name-mismatch: vote button, zoom readout, 1:1 button, calendar cells, chess squares
- [x] nested-interactive: 3D scene role, node editor node role, card option pointer boxes
- [x] aria-input-field-name: card listboxes named
- [x] contrast: no color-contrast failure in the baseline run, nothing to change
- [x] Other rules that surfaced: tab aria-controls, Kanban aria-current, sheet cell names, scroll regions focusable
- [ ] Re-run full axe suite (light and dark, phone and desktop)
- [ ] npm run check
- [ ] Land on main

## Decisions

- Card options keep the keyboard (arrows, Space, Enter). Their pointer shortcuts (select box, open box) are aria-hidden spans, because a button inside an option is nested interactive.
- Kanban card selection is exposed as aria-current, since aria-selected is not allowed on a listitem.
- Calendar and chess cells name themselves from text, not aria-label, so the visible text never disagrees with the name.

## Files touched

- apps/site: RoadmapVotes, DocBits, DeveloperTools, demo/FeatureDemos
- apps/builder: Canvas (zoom)
- packages/charts: NodeEditor
- packages/data: Calendar, CardGrid (+test), ImageViewer, Kanban (+test), SheetTable, catalog
- packages/three: Scene
- packages/ui: ChessBoard, Tabs
- CHANGELOG.md

## Changelog line

Screen readers get clearer names on the roadmap votes, chess squares, calendar days, zoom and card lists, and the 3D scenes and node editor are no longer nested controls.
  fr: Les lecteurs d'écran annoncent des noms plus clairs pour les votes de la feuille de route, les cases d'échecs, les jours du calendrier, le zoom et les listes de cartes, et les scènes 3D et l'éditeur de nœuds ne sont plus des contrôles imbriqués.

## Retro

Duration: about 1 h 30 (mostly axe runs, 13 min each); Verified how: full a11y suite before/after, vitest on touched files, typecheck; Wasted time on: rule-by-rule guessing in the label mismatch (fixed by changing the source, not by trial); Faster next time: run the suite once with --grep per route; Perfect? no; Follow-up: see OPEN.md.

## Round 2 (follow-up, same day)

- [x] Tabs demo gets a real tabpanel; dock panel stays mounted (hidden) so its tab points at it
- [x] Gantt cells wrapped in gridcells, narrow titles 24 px, today marker aria-hidden
- [x] Column resize handle 24 px hit area, sort button min 24 px, footer links 24 px on phones
- [x] Scroll regions focusable: layout main, keyboard stage, code blocks, JSON and list panels
- [x] Triage groups as listbox group children (header buttons still flagged, see OPEN.md)
- Final run: 4 failing tests (down from 72): kitchen triage (4 variants), Gantt bar sizes (one route).
- [x] Round 3 (coordinator decisions): triage headers moved out of the listbox, one listbox per group; Gantt bars get a 24 px hit area, visual bar 20 px. Remaining: kitchen phone, 7 bars flagged as partly obscured (see OPEN.md).
