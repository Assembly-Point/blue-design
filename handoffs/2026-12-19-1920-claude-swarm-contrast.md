# APDS swarm round 2: field border and danger contrast

## Asked

Alex: keep running the Blue Design swarm with Folding as the target. This piece: the two WCAG contrast failures from the round 1 visual audit.

## Plan

- [x] Add `--ap-border-input` (3:1 on surface and page) and `--ap-danger-solid` plus `--ap-on-danger` (white 4.5:1)
- [x] Use them in Input, Textarea, Checkbox, Button danger, Badge bad
- [x] Contrast test reads the real token values (packages/tokens/src/contrast.test.ts)
- [ ] check, PR, merge

## Decisions

- Skins do not override the new tokens yet: the neutral grey edge keeps 3:1 on the default and most skin backgrounds, unchecked per skin (follow-up in OPEN.md).
- Dark danger text colour `--ap-danger` is unchanged; only the fill behind white text changed.

## Files touched

- packages/tokens/src/tokens.css, tailwind.css, contrast.test.ts
- packages/ui/src/theme.css, Input.tsx, Textarea.tsx, Checkbox.tsx, Button.tsx, Badge.tsx

## Changelog line

Form fields have a clearer edge, and danger buttons and badges are easier to read in dark mode.
  fr: Les champs de formulaire ont un contour plus net, et les boutons et pastilles de danger sont plus lisibles en mode sombre.

## Retro

Duration: ; Verified how: contrast ratios computed from token hex values in a test; no screenshots yet; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: look at the fields in every skin, light and dark
