# Keyboard demo: light every key

## Asked

Alex: "highlight pressed keys in https://alderoberge.com/design/demo/inputs/keyboard". Follow-up: "I press on a key but it doesnt show highlighted no color highlight".

## Plan

- [x] Find the source (apps/site/src/inputs/KeyboardInput.tsx)
- [x] Add the keys the drawn keyboard lacks (backquote, F1 to F12, Insert, Delete, Home, End, Page Up and Down, Meta, context menu)
- [x] Fix the highlight colour: classes used did not exist in the theme
- [x] Same wrong classes in TouchInput, GamepadInput, SensorsInput
- [x] Changelog line
- [ ] biome check, typecheck
- [ ] PR, merge, deploy check

## Decisions

- Held keys use `bg-acc-solid text-acc-fg`, the theme names. `bg-accent-solid`, `text-accent-text` and `bg-surface` do not exist, so Tailwind emitted nothing and held keys never changed colour.
- `bg-acc/20` replaces `bg-accent-soft` in SensorsInput (no such token).
- Showcase.tsx and FeatureDemos.tsx also use `bg-surface`; left alone (outside inputs/), see OPEN.md.

## Files touched

- apps/site/src/inputs/KeyboardInput.tsx
- apps/site/src/inputs/TouchInput.tsx
- apps/site/src/inputs/GamepadInput.tsx
- apps/site/src/inputs/SensorsInput.tsx
- CHANGELOG.md

## Changelog line

The keyboard demo lights every key you press, including the function row, the navigation keys, the Windows and menu keys, and the key above Tab, and held keys show their colour again.
  fr: La démo du clavier allume chaque touche que vous pressez, y compris la rangée de fonctions, les touches de navigation, les touches Windows et menu, et la touche au-dessus de Tab, et les touches maintenues reprennent leur couleur.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: visual check in browser, the Showcase/FeatureDemos `bg-surface` class.
