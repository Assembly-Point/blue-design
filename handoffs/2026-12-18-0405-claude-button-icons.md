# Icons on every button

## Asked

"ensure all buttons in app have icons" (with a screenshot of the Tous / À faire / En cours / Terminé filter chips).

## Plan

- [x] Add `scripts/check-button-icons.mjs` (AST scan with @babel/parser) and a baseline
- [x] Add icons to every core `<Button>` found (filter chips first)
- [x] Add icons to plain `<button>` pickers and dialog actions (radio dot for chosen/not chosen)
- [x] Wire the check into scripts/check.mjs, add a unit test
- [x] RulesPage dialog buttons (automations-ui merged first), baseline refreshed

## Decisions

- Option pickers without natural icons get a radio dot (Circle / CircleDot), same size in both states so nothing moves.
- Baseline (counts only shrink) keeps data content that is a button by accident: zoom percent, version tap, outline entries, inline-edit titles, Gantt/mind map/tree/sheet cells, the 3D viewport toggle with caller-made children.
- LiveDemos.tsx and apps/site/src/demos/ are skipped: they copy other libraries' buttons on purpose.
- Tabs keep text-only labels (callers can pass an icon in `label`).
- @babel/parser added as a devDependency (TypeScript 7 has no parser API).

## Files touched

- scripts/check-button-icons.mjs, .baseline.json, .test.ts, scripts/check.mjs, package.json, package-lock.json
- apps/site (About, ComponentGallery, DeveloperTools, History, Landing, Layout, LiveDemos, Particles, demo/*), packages/audio, charts, commands, shell, three, tokens, ui

## Changelog line

Every labelled button now carries an icon. A check keeps new buttons from shipping without one.
  fr: Chaque bouton avec une étiquette porte maintenant une icône. Une vérification empêche d'ajouter un bouton sans icône.

## Retro

Duration: long (context ran out once); Verified how: tsc, vitest on touched packages (693 passed), scripts/check.mjs, Playwright screenshots of the filter chips, Settings > Appearance and the mixer, runtime audit 159 to 102 (rest: Comparisons look-alikes, dot icons drawn in CSS, data cells); Wasted time on: scanner first used the TS parser API that TS 7 lacks; Faster next time: run the runtime audit once at the start; Perfect? no; Follow-up: native French check. Breadcrumbs.tsx stays in the baseline (its button holds a prebuilt `body` with the icon, which the scan cannot see).
