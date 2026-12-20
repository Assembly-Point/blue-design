# Reduced motion must not make the page animate

## Asked

Move Self and weather to Blue Design. Self's mindmap opened at the wrong zoom with reduced motion on.

## Decisions

- `* { transition-duration: 1ms }` became `0s` (ui theme, adaptive economy mode). `transition-property` starts as `all`, so 1 ms gave every element a transition and a size read right after a change was the old one. Nothing in the repo waits for `transitionend`.

## Files touched

- packages/ui/src/theme.css, packages/ui/src/motionPref.test.tsx, packages/adaptive/src/adaptive.css, CHANGELOG.md, handoffs/OPEN.md

## Retro

Verified how: `npm run check`, and Self's mindmap opens at the same zoom as before with the rebuilt package. Follow-up: balanced mode, see OPEN.md.
