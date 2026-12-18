# Builder page templates

## Asked

Alex: allow builder projects to start from full templates (Chess.com clone, GitHub.com clone, Card Studio clone, etc.). Build the system with a picker and the first template, then add the others in follow-up PRs.

## Plan

- [x] Read builder model, store, persist, catalog, Toolbar
- [x] Template system: `apps/builder/src/templates/` (index + code-hosting)
- [x] Picker dialog replaces the confirm on New page
- [x] EN and FR catalog keys, removed `NewPage.Confirm`
- [x] Tests: templates parse, use registered components, unique ids
- [x] Screenshot check of picker and page
- [ ] PR merged when CI is green

## Decisions

- Templates are functions returning a Project, so each pick builds fresh ids. They use only existing elements, so no new component is needed.
- Blank page stays a template, so there is one path for starting a page.
- Dropped the confirm: the picker is the choice and Undo restores the previous page.
- Chess and Card Studio templates are follow-ups, one PR each.

## Files touched

- apps/builder/src/templates/index.ts, code-hosting.ts, templates.test.ts
- apps/builder/src/TemplatePicker.tsx
- apps/builder/src/Toolbar.tsx, App.tsx, catalog.ts, styles.css
- CHANGELOG.md

## Changelog line

New pages start from a picker: blank or code hosting.

## Retro

- Duration: about 25 min
- Verified how: vitest (full suite, 1237 tests), typecheck, biome on changed files, screenshots of the picker and the template in the dev server.
- Wasted time on: dev server started from the wrong folder (404).
- Faster next time: start vite from apps/builder.
- Perfect? no
- Follow-up: the desktop frame (1100 px) is wider than the canvas at 1280 px viewports, so the right edge of a template is cropped there. That is canvas behaviour, not the template.
