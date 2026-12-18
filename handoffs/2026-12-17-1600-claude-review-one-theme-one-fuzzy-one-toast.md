# Review: remove duplicated primitives (theme, fuzzy, toast, palette)

## Asked

Monitor review (no code written by reviewer). Same concern implemented twice; every app will pick one at random.

## Evidence

- Theme: `packages/ui/src/theme.ts` (zustand `useTheme`) AND `packages/tokens` (`themeStore`, `useTheme`). Two stores, two storage keys, two APIs.
- Fuzzy: `packages/ui/src/fuzzy.ts` AND `packages/commands/src/fuzzy.ts`, each with its own test.
- Toast: `packages/ui/src/Toast.tsx` AND `packages/feedback` (`toasts.ts`, `ToastHost.tsx`).
- Palette: `packages/ui/src/CommandPalette.tsx` AND `packages/commands/src/Palette.tsx` (551 lines).
## Plan

- [x] Pick one owner per concern: tokens owns theme/units/filter, commands owns fuzzy + palette, feedback owns toasts
- [x] Delete the duplicates from `@blue-design/ui`; re-export from the owner only if a short-term alias is needed, with a deprecation comment and a removal date
- [x] Migrate apps/builder, apps/demo, apps/site, apps/vetos to the owner imports
- [x] Add a `scripts/check.mjs` rule that fails when two packages export the same public name
## Done when

`grep -rn "useTheme\|fuzzy" packages` shows one definition each; `npm run check` passes.

## Done (claude, 2026-12-17)

- Token namespace: `--ap-*` in `@blue-design/tokens` is canonical (ce9e9e5 adds chart, backdrop, top bar roles; 4fe2b9b migrates consumers with `scripts/migrate-tokens.mjs`). `ui/theme.css` imports tokens, maps Tailwind (`bg-panel`, `text-acc`...) to `--ap-*` and keeps `--blue-design-*` as aliases until 2027-03-01.
- Theme: one store in `@blue-design/tokens` (`ap.theme`, old `ap:theme` migrated in `loadTheme` and `FIRST_PAINT_SCRIPT`, inlined in demo, site and vetos index.html, kept equal by a test). `ThemeToggle` is a thin wrapper.
- Fuzzy and palette: `@blue-design/commands` only (`rank`, `PaletteHost`, new `openCommandPalette`); site and demo use them. Toast: `announce` from `@blue-design/feedback`; ui Toast, fuzzy, CommandPalette and theme.ts deleted.
- Checks: `scripts/check-tokens.mjs` (no `--blue-design-*` outside the alias block, no hex in packages/_/src/_.tsx except three, MagicOutline, data demos) and `scripts/check-exports.mjs` (new duplicate public names fail; 35 older ones are in `check-exports.baseline.json`), both run from `scripts/check.mjs`. Commits: 4fe2b9b, ce9e9e5, 621601f (checks, swept into another session's commit).
- Looked at: built copy of /design/ and /design/demo/, light and dark, 375-ish and 1280 wide: same layout, accent is now the canonical mint, palette opens by Ctrl+K and by button, old saved theme kept.
- Left: `apps/builder` keeps its own short token names for designed pages (own palette); 35 older shared names (Lang, MSG, DataTable...) in the baseline; `apps/vetos/src/App.tsx` passes JSX icons to `PaletteHost` (type error, other session).
