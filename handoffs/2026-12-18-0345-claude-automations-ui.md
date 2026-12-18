# Automations page like Blue List

## Asked

"i find this absolute dogshit, https://alderoberge.com/design/automations, try looking at blue list for automations UI".

## Plan

- [x] Read Blue List automations.html and components/automations (header, tabs, templates with node-icon chains, node editor)
- [x] Header: icon tile, title, active count chip, primary "New rule" with icon
- [x] Tabs Rules and Run log, in the URL (?tab=log)
- [x] Templates row (4 cards, trigger then action tiles); a click opens the New rule dialog already filled
- [x] Rule cards drawn as trigger then action nodes, last run dot, switch, test and delete icon buttons
- [x] Run log as cards with a status dot; empty states with icons
- [x] Phone: steps stack, dialog is the existing bottom sheet
- [ ] Not done: opening a rule in the node editor (edit in place); there is no edit dialog for an existing rule yet

## Decisions

- Templates only prefill the dialog: no rule is created without the person pressing Save.
- Blue List's multi-step workflow editor is out of scope: our model is one trigger and one action. The new node cards (agent/node-style) can host it later.
- Tiles use --ap-chart-* tokens, no hex.

## Files touched

- packages/automations/src: RulesPage.tsx, RuleChain.tsx, templates.ts(+test), i18n.ts
- CHANGELOG.md

## Changelog line

The Automations page is redesigned like Blue List's: a header with the active count, Rules and Run log tabs, starting templates that open the new rule dialog filled in, and rule cards that show the trigger and the action as nodes.
  fr: La page Automatisations est refaite à la manière de Blue List : en-tête avec le nombre de règles actives, onglets Règles et Journal, modèles de départ qui ouvrent la fenêtre de nouvelle règle déjà remplie, et cartes de règle qui montrent le déclencheur et l’action sous forme de nœuds.

## Retro

Duration: ; Verified how: tsc, vitest automations and site (107), check.mjs, biome, Playwright on the dev server (desktop and phone, dark; empty, dialog, rules, log; URL ?tab=log); Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: light mode not looked at; French strings need a native check; edit an existing rule (OPEN.md).
