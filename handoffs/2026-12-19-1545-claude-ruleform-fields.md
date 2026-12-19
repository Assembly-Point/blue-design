# Automation rule form uses the shared fields

## Asked

APDS swarm round 2: move ad hoc native fields onto the shared components, starting with the "New rule" dialog (packages/automations RuleForm, 4 bare selects and 6 bare inputs with their own border classes).

## Plan

- [x] RuleForm: Input, Select and Checkbox from @blue-design/ui; error line uses the danger token instead of text-red-600
- [x] Select and Combobox edges use the 3:1 field token (border-field), like Input and Textarea
- [x] RuleForm test (state changes through the real fields), screenshots light desktop and dark phone
- [x] npm run check, push main

## Decisions

- Kept Select for the two-option trigger and mode pickers rather than switching to SegmentedControl, so the form keeps its behaviour and only gains the shared look.

## Files touched

- packages/automations/src/RuleForm.tsx, RuleForm.test.tsx; packages/ui/src/Select.tsx, Combobox.tsx

## Changelog line

The New rule dialog uses the shared fields, and list fields now have the same clearly visible edge as text fields.
  fr: La fenêtre Nouvelle règle utilise les champs partagés, et les champs de liste ont maintenant le même contour bien visible que les champs texte.

## Retro

Duration: 25 min; Verified how: vitest automations (22), screenshots /design/automations light 1280 and dark 390; Wasted time on: vite served stale deps after npm ci (restart it); Faster next time: start vite after npm ci; Perfect? no; Follow-up: the Checkbox renders as a 44 px box on phones (responsive.css), open PR 263 covers it; FacetBar, DataTable and CardGrid selects need a compact Select size first.
