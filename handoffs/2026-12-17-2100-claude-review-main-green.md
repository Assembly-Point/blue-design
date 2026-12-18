# Review: get main green after the parallel agent runs

## Asked

Monitor review (no code written by the reviewer). Eight agents landed work in parallel; their reports list failures they did not own. Re-run each command first: some may already be fixed on main (routes/docs.ts and routes/files.ts now exist).

## Evidence (from agent reports, unverified on current main)

- Typecheck: `apps/demo` imports a missing `./profileStore` and `./DataDemo`; `apps/site` Layout/NotFound i18n `t` typing; `@blue-design/ui/stable-mode` has no declarations (two vite configs); `e2e/adaptive.spec.ts`; builder `BuildCi`, `BlueLightFilter`; vetos uses `progress`, `verdictForKey`, `ExportRow`, `exportJson` not exported by `@blue-design/variants`.
- Lint: Biome reported 88 to 750 errors on agents' worktrees, probably CRLF checkouts (`.gitattributes` already says `eol=lf`, `biome.json` says `lf`); confirm on a fresh clone, then renormalise once (`git add --renormalize .`) if real.
- Exports gate: `Switch` exported by both `@blue-design/shell` and `@blue-design/ui` (`scripts/check-exports`).
- `tsconfig.tsbuildinfo` is tracked and conflicts on every merge: `git rm --cached`, add to `.gitignore`.
- File size: `packages/specs/src/builtin.ts` is 569 lines; CSS over 400 (`spinners.css`, `shell.css`, vetos and builder `styles.css`).
- Not finished: i18n has 70 baselined literals (charts, three), then `node scripts/check-i18n.mjs --update`; `SmartNotFound` unused (site and demo 404s still have their own); variants of commands, feedback, charts, tokens not yet `ComponentSpec`s; site and vetos do not use `useSyncedQuery`; storage handoff unticked, no consumer for IndexedDB; axe findings in OPEN.md; `check.mjs` has no file-size gate.
## Plan

- [ ] On a fresh clone: `npm ci; npm run check; npm test`, record the real red list here
- [ ] Fix typecheck errors above
- [ ] Fix or renormalise line endings so Biome is green; untrack `tsconfig.tsbuildinfo`
- [ ] Resolve the duplicate `Switch` export (one owner, per `docs/ARCHITECTURE.md` layers)
- [ ] Split `builtin.ts` into one file per spec group; add a file-size gate (400 lines, ts/tsx/css) to `scripts/check.mjs`
- [ ] Translate the baselined literals and refresh the baseline
- [ ] Use `SmartNotFound` in site and demo; tick the storage handoff
## Done when

`npm run check`, `npm test` and `npm run test:e2e` pass on a fresh clone of main, and CI is green.
