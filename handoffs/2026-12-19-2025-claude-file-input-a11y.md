# FileInput and toast announcements

## Asked
Radio group, textarea, select, range and file input components, plus a11y fixes (debate live region, undo toast, inert dialogs).

## Plan
- [x] Audit packages/ui: RadioGroup, Textarea, Select, Slider (range) already on main
- [x] Add FileInput (the missing field) with test, export it
- [x] ToastHost live region: additions only, non-atomic, so undo toasts announce once
- [x] Dialog already uses native showModal, so the page behind is inert
- [ ] Debate live region: no debate code in this repo (lives in Assembly-Point/Right, not attached)

## Decisions
Left Dialog alone: showModal makes the rest of the page inert natively.

## Files touched
packages/ui/src/FileInput.tsx, FileInput.test.tsx, index.ts; packages/feedback/src/ToastHost.tsx; CHANGELOG.md

## Retro
Verified: vitest on the two files, npm run check. Perfect? no. Follow-up: debate live region in Right.
