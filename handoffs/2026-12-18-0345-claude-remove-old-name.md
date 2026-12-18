# Remove the old APDS name everywhere

## Asked

"remove all mentions of APDS and prefer Blue Design".

## Plan

- [x] Scripted ordered replace over tracked text files (docs, handoffs, changelog included)
- [x] Package scope refs, CSS class `rounded-blue-design`, storage keys, cookies, cache and window names
- [x] Builder skin id, health service name, demo wipe config, search keywords
- [x] Remove the deprecated alias tokens, their check and the one-off migrate-tokens script
- [x] Rename doc and handoff files that had the old name in their slug
- [x] `npm run check` green (lint, typecheck, 213 test files, repo checks)

## Decisions

- User's "all" wins over the earlier rename handoff and the "do not edit handoffs/changelog" habit, so history files were edited too. Exception: `handoffs/2026-12-18-0124-claude-rename-blue-design.md` is the record of the earlier rename and keeps the old name.
- Storage keys `apds.x` and `apds:x` became `ap.x` and `ap:x`; cookies `apds_*` became `blue_design_*`. One-time effect: saved settings reset, sessions signed out, builder projects stored under the old IndexedDB name are not shown (data is still in the browser).
- Kept on purpose (they name things outside the code, or are needed to read old data): GitHub repo `Assembly-Point/apds` and its PR links, local folder `...\GitHub\apds` and `apds-parity`, Worker name and D1 database `apds` (wrangler.jsonc, setup-worker-secrets.ps1, `wrangler d1 migrations apply apds`), legacy migration sources `apds:shortcuts` and `apds:theme`, Drive `appProperties` key `apds` (existing Drive files carry it), and the generated tsconfig.tsbuildinfo.

## Files touched

About 245 text files, 11 renamed, 1 deleted (scripts/migrate-tokens.mjs). See the diff.

## Changelog line

None: internal rename. Open `handoffs/OPEN.md` line covers the infra names.

## Retro

Duration: about 25 min; Verified how: npm run check green; Wasted time on: a first pass turned the alias tokens and `apds:` object keys into nonsense, caught by reading the diff; Faster next time: list kept-on-purpose names before running the script; Perfect? no; Follow-up: rename repo, Worker and D1 database (needs new D1 id and data copy).
