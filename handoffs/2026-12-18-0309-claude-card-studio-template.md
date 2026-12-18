# Card Studio template for the builder

## Asked

Alex: "Allow builder projects with full-fledged templates: a Chess.com clone, a GitHub.com clone, a Card Studio clone (alderoberge.com/folding) etc." Scope for this thread: the Card Studio template only, built from existing elements, EN and FR strings.

## Plan

- [x] Read the Folding repo to learn Card Studio's layout (app name, menus, view switch, design fields)
- [x] Add the Card Studio template in apps/builder/src/templates/card-studio.ts, registered in index.ts
- [x] Add EN and FR strings to apps/builder/src/catalog.ts
- [x] Test: template order, and four millimetre number fields
- [x] npm run check passes
- [ ] Look at the template on the canvas (phone and desktop widths, light and dark)
- [ ] Open the PR, merge when CI is green

## Decisions

- Folding is Card Studio (its app name and page title), so the template copies its layout, not its code.
- Built only from box, stack, text, input, button, icon and image, so it exports to plain HTML.
- The fold maths is not in the template: it is a layout, and the real studio stays in Folding.
- Branch claude/project-thread-f15ocf, as the session brief requires, rather than agent/<slug>.

## Files touched

- apps/builder/src/templates/card-studio.ts (new)
- apps/builder/src/templates/index.ts
- apps/builder/src/templates/templates.test.ts
- apps/builder/src/catalog.ts
- CHANGELOG.md

## Changelog line

The new page picker offers a Card Studio page: a template list, a preview, and width, height, depth and angle fields in millimetres.
  fr: Le choix de nouvelle page propose une page Card Studio : une liste de modèles, un aperçu et des champs de largeur, hauteur, profondeur et angle en millimètres.

## Retro

Duration: ; Verified how: npm run check (210 files, 1302 tests); Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: visual check on the canvas
