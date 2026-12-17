# Review: remove duplicated primitives (theme, fuzzy, toast, palette)
## Asked
Monitor review (no code written by reviewer). Same concern implemented twice; every app will pick one at random.
## Evidence
- Theme: `packages/ui/src/theme.ts` (zustand `useTheme`) AND `packages/tokens` (`themeStore`, `useTheme`). Two stores, two storage keys, two APIs.
- Fuzzy: `packages/ui/src/fuzzy.ts` AND `packages/commands/src/fuzzy.ts`, each with its own test.
- Toast: `packages/ui/src/Toast.tsx` AND `packages/feedback` (`toasts.ts`, `ToastHost.tsx`).
- Palette: `packages/ui/src/CommandPalette.tsx` AND `packages/commands/src/Palette.tsx` (551 lines).
## Plan
- [ ] Pick one owner per concern: tokens owns theme/units/filter, commands owns fuzzy + palette, feedback owns toasts
- [ ] Delete the duplicates from `@apds/ui`; re-export from the owner only if a short-term alias is needed, with a deprecation comment and a removal date
- [ ] Migrate apps/builder, apps/demo, apps/site, apps/vetos to the owner imports
- [ ] Add a `scripts/check.mjs` rule that fails when two packages export the same public name
## Done when
`grep -rn "useTheme\|fuzzy" packages` shows one definition each; `npm run check` passes.
