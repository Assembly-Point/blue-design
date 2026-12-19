# Hover and press states across components

## Asked

From the audit backlogs: complete hover and press states across APDS components (Alex, 2026-12-19, standing order: validate with npm run check, land on main).

## Plan

- [x] Find every class string with a hover background and no press state (packages/**/*.tsx)
- [x] Add the matching press: one step stronger than the hover tint (`bg-fg/5` to `/10`, `ap-hover` to `ap-press`, solid fills darker)
- [x] Add hover and press to buttons that had only a text or border hover, or none (ColorPicker, Combobox options, RadioGroup cards and dots, Gantt, Tree, Hierarchy, Kanban, CardGrid, FacetBar, table parts, charts, Queue, ProgressRing, feedback buttons)
- [x] CSS classes: aps-btn (plus a real hover on the primary tone, which had none), aps-brand-file, adaptive buttons, economy badge, splash retry link
- [x] `scripts/check-press-states.mjs` in `npm run check`: a hover background without `active:` fails, and so does hover or press that scales, translates or rotates
- [x] npm run check

## Decisions

- Press is colour only (AGENTS.md section 11). Fields (Input, Select, Textarea, Combobox field) keep hover border only: they focus, they do not press.
- Disabled controls get `disabled:hover:bg-transparent` / `disabled:active:bg-transparent` where a hover background was added.

## Files touched

- packages/{ui,data,charts,feedback,audio,tokens,automations,adaptive,shell}: class strings and CSS
- scripts/check-press-states.mjs, scripts/check-press-states.test.ts, scripts/check.mjs

## Changelog line

Every button, menu row, list row, tab and tile now shows a press colour when you tap or click it.

## Retro

Duration: about 40 min; Verified how: npm run check, the new check's unit tests; Wasted time on: waiting for a free cloud session; Faster next time: run the check script first, it lists every gap; Perfect? no; Follow-up: not looked at in a browser (cloud session, no screenshot), see OPEN.md.
