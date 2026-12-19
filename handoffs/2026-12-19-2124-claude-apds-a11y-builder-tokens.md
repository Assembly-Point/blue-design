# APDS a11y and builder tokens (round 2 wrap-up)

## Asked
Alex (via the Blue List coordinator): finish the open APDS accessibility items, move the builder's hard-coded colours to tokens, close the open audit backlog items, run `npm run check`, land on main, report in one line.

## Plan
- [x] Check which audit items already landed (many agent/* and claude/* branches were already merged into main)
- [x] Builder: alignment guide and canvas text colours move to tokens (`--ap-guide`, `--ap-canvas-text`, `--ap-canvas-text-muted`)
- [x] Data table resize handle label goes through the i18n catalog (it was English-only)
- [x] `npm run check` passes (351 test files, 2,288 tests)
- [x] Hex baseline lowered to 382 (`node scripts/check-hex.mjs --write`)
- [ ] PR to main, merged, CI and deploy confirmed

## Decisions
- `agent/tokens-a11y` was not merged. Its focus-ring and danger-solid changes were already on main in a newer form, so main's versions were kept.
- Focus ring, Dropdown focus, Nav "More" focus, focus-trap selectors, toast live regions and the `motion-safe` spinners were already on main. Nothing to change.
- `apps/builder/src/tokens.ts` keeps its own light and dark palette (not in the styles.css scope). Follow-up below.

## Files touched
- packages/tokens/src/tokens.css
- apps/builder/src/styles.css
- packages/data/src/catalog.ts
- packages/data/src/table-parts.tsx
- scripts/hex-baseline.json

## Changelog line
None: no change a user would notice.

## Retro
- Duration: about 25 minutes
- Verified how: `npm run check` (exit 0, 351 test files, 2,288 tests passed)
- Wasted time on: reviewing old agent branches that were already merged
- Faster next time: run `git rev-list --left-right --count origin/main...origin/<branch>` first
- Perfect? no
- Follow-up: `apps/builder/src/tokens.ts` still has hard-coded hex palettes (bg, panel, line, fg, acc, ...). Move them to `--ap-*` tokens, then check the builder in light and dark in a browser. Also `scripts/check-tokens.mjs` could scan `.ts` builder palettes.
