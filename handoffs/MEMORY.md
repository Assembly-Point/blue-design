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
- 2026-12-18 claude: a menu hidden with `visibility:hidden` until positioned cannot take focus, so autofocus on mount silently fails in a real browser (jsdom hides this); use opacity 0. Seed localStorage `apds.onboarding.v1` = {"done":true} before screenshots of any page.
