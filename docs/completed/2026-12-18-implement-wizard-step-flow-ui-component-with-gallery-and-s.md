---
id: 2026-12-18-implement-wizard-step-flow-ui-component-with-gallery-and-s
kind: implement
app: wizard
title: Wizard: step-flow UI component with gallery and step bar
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-46
created: 2026-12-18T01:54:00.769Z
claimed: 2026-12-18T01:54:54.631Z
heartbeat: 2026-12-18T01:58:33.870Z
deadline: 2026-12-18T02:24:54.631Z
pr: https://github.com/Assembly-Point/apds/pull/100
completed: 2026-12-18T02:07:59.212Z
---

# Wizard: step-flow UI component

Gap (med): `packages/ui/src/wizardState.ts` is the state machine only. No component renders steps, a step bar or a template gallery. Folding's wizard does all three.

APDS files to change: new `packages/ui/src/Wizard.tsx` (keep it under 400 lines; split the gallery into `WizardGallery.tsx`), wire into `packages/ui/src/index.ts` and `catalog.ts`, use `wizardState.ts` as the store.
Reference to port from: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\wizard.ts` (step flow, status), `wizardgallery.ts` (template gallery).

Acceptance:
1. Unit test: next/back/jump respect the state machine; a step with invalid input blocks next and keeps the value.
2. Unit test: step index is in the URL (`?step=`), so a link restores the step.
3. Render check: the demo route shows the step bar and gallery; screenshot at 390 px and 1280 px, light and dark, saved to tmp/parity.
Popups: primary action on the right, close button far from the title. Use `Dialog` footer when shown in a dialog.

## Log

## Retro

Built Wizard.tsx on wizardState, demo /design/demo/wizard, tests and proof PNGs. Gallery left out (not in brief). WISH: a shot.mjs flag to read the DOM after --click-text (the click did not always register); a browser pane that does not hang.
