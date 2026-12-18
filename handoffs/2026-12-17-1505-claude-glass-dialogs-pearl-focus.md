# Glass dialogs and pearl focus ring

## Asked

"pearl focus ring + glass dialogs" (Next items on the Magic page).

## Plan

- [x] `.blue-design-glass-surface` shared glass look; Dialog and Dropdown use it
- [x] Pearl focus halo in magic.css (unlayered, wins over Tailwind outlines); Input wrapper `.blue-design-field`
- [x] Magic page demo and "Built" status

## Decisions

- Popups use 62% panel opacity (readable); panels keep 35%.
- Raw `<input>` is excluded from the global ring; the Input wrapper gets it via `:focus-within:has(:focus-visible)`.
- Did not touch Button.tsx or CommandPalette.tsx (another agent's edits in flight).

## Files touched

- packages/ui/src/{magic.css,Dialog.tsx,Dropdown.tsx,Input.tsx}, apps/site/src/Magic.tsx

## Changelog line

Dialogs and menus are now liquid glass, and keyboard focus draws a soft pearl halo on every control.
fr: Les boîtes de dialogue et les menus sont en verre liquide, et le focus au clavier dessine un halo nacré sur chaque contrôle.

## Retro

Duration: 10 min; Verified how: built, Tab to Menu button, opened menu and dialog in the browser pane (light and dark); Perfect? no; Follow-up: phone width and CommandPalette input ring not checked; sparkle burst not looked at
