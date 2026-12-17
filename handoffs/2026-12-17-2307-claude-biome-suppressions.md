# Clear biome suppressions that no longer apply

Asked: Alex, via the project coordinator: main is red at 5181e90 with biome lint errors. Fix in a small PR and keep watching main.

## Plan

- [x] Remove the 16 `biome-ignore` comments that biome reports as having no effect
- [x] Format handoffs/2026-12-17-1758-claude-voice-chat.md (the one biome error on main; formatting only)
- [x] npm run lint, typecheck and tests pass locally (785 tests)
- [ ] PR merged; CI green
- [ ] Deploy green: blocked by check-i18n literals in Audio.tsx, Landing.tsx, Particles.tsx (landing thread)

## Decisions

- Deleted only the comment lines biome flagged. The flagged rules did not fire on those lines, so removing them changes no lint outcome.
- Formatted the voice handoff without changing its content, as the coordinator asked for handoff formatting on main.

## Files touched

- apps/builder/src/Canvas.tsx, Toolbar.tsx; apps/site/src/demos/Mui.tsx; packages/adaptive/src/adaptive.css; packages/charts/src/GraphicsQuality.tsx; packages/data/src/Documents.tsx; packages/shell/src/Layout.tsx; packages/ui/src/SidePanel.tsx, Spinner.tsx, SplitPane.tsx, Webcam.tsx
- handoffs/2026-12-17-1758-claude-voice-chat.md (formatting only)

## Changelog line

None: no product-visible change.

## Retro

- Verified how: biome check . exit 0; npm run check lint, typecheck and tests pass; only check.mjs i18n literal step fails, in files owned by another thread.
- Perfect? no. Follow-up: Deploy stays red until the literals in Landing.tsx, Particles.tsx and Audio.tsx are cleared.
