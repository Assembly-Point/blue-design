# Memory: mistakes already paid for (one line each, under its topic). Add at the bottom.

## Claims

- Never state facts about the owner apps (stack, files, behaviour) without checking the files first: the "your apps are vanilla JS" claim was wrong (2026-12-17).

## URLs

- No # in URLs: use real paths, one index.html per route, real 404 for the rest (2026-12-17).
- Shared index: other sessions stage files in the same working tree, and a plain `git commit` sweeps them in. Commit with an explicit pathspec (`git commit -m msg -- <paths>`) or in your own worktree (2026-12-17).
- Never build or deploy from the shared working tree: node_modules/@apds links into it and picks up other sessions unfinished files (a blank-page deploy, 2026-12-17). Deploy from a clean worktree whose node_modules/@apds points at that worktree.
- git: repo had pull.ff=only, so GitHub Desktop pull failed on diverged main; removed it, pull.rebase=false (merge). If it returns: git config --unset-all pull.ff
- 2026-12-18 claude: run `npm ci` first in a fresh cloud session; `npx biome` before it fetches a wrong package.
- 2026-12-18 claude: before writing a parser or test for a file format, read two real files and the template first (I saw `Perfect? no;` and still wrote the test with a colon). Edit with Edit/Write, never python or heredocs (AGENTS.md section 9).
- 2026-12-18 claude: before building a shared piece (menu, dialog, palette), `git fetch` and grep origin/main for it: another agent had landed AppContextMenu (#137) while I wrote a duplicate. Seed localStorage `apds.onboarding.v1` = {"done":true} before screenshots of any page.
- 2026-12-18 claude: to screenshot the site locally, run vite with root apps/site and set localStorage apds.onboarding.v1 to {"done":true}, or every route redirects to /onboarding.
- 2026-12-18 claude: never name two files in one folder that differ only by case (VolumeIcon.tsx vs volumeIcon.ts): the Windows runner resolves the wrong one and Deploy fails with MISSING_EXPORT while Linux builds fine. Name logic files differently (volumeLevel.ts).
- 2026-12-18 claude: before adding a public hook or helper to a package, grep every package for the name (a second useReducedMotion in packages/three failed CI via scripts/check-exports.mjs); run `node scripts/check.mjs` locally, not only biome and tests.
- 2026-12-19 claude: `cn()` does not resolve Tailwind conflicts: `px-3` plus `p-0` keeps the padding and squeezed every icon-only button icon to 10 px. Put conflicting classes in separate branches.
- 2026-12-19 claude: worktree with a symlinked node_modules resolves @blue-design/* to the main checkout, so builds use old package CSS; link node_modules/@blue-design/* to the worktree packages instead.
- 2026-12-19 claude (swarm): Windows runners: scripts must use fileURLToPath, not URL.pathname, and compare paths with forward slashes; check-theme-classes failed CI twice on this.
