# Verify APDS package build and versioning, fix red main

## Asked

Alex's standing authorization (relay, 2026-12-19): validate the APDS package build and versioning from the audit backlog, merge to main after `npm run check`, report in one line.

## Plan

- [x] Check what already landed: bdcca57 (build and version the packages) is on origin/main
- [x] Validate in a clean worktree from origin/main: build:packages, check:package-size, check:packages
- [x] npm run check was red on main: apps/site/src/gallery/docs.fields.tsx used the controlled FileInput API, but index.ts exported a second FileInput (packages/ui/src/FileInput.tsx) that shadowed the ./files one
- [x] Remove the shadowing duplicate (FileInput.tsx, its test, and its index export); keep packages/ui/src/files/FileInput (controlled, size and count limits, onReject)
- [x] npm run check green
- [ ] Push to main, watch CI

## Decisions

- Kept the ./files FileInput: it has the validation the gallery demo and its docs describe. The shadowed root one was uncontrolled and had no size or count limits.
- No changelog line: the FileInput changelog entry already describes the kept component.

## Files touched

- packages/ui/src/FileInput.tsx (deleted)
- packages/ui/src/FileInput.test.tsx (deleted)
- packages/ui/src/index.ts
- handoffs/2026-12-19-2027-claude-pkg-verify.md, handoffs/LOG.md

## Changelog line

None (no user-visible change).

## Retro

Duration: about 15 min. Verified how: build:packages, check:package-size (17 packages within budget), check:packages, full npm run check (exit 0), ui vitest (304 pass). Wasted time on: nothing material. Faster next time: run npm run check on origin/main before starting a new branch. Perfect? no. Follow-up: system-client still skipped by build (imports worker/ schemas), and shell imports system-client without declaring it (see docs/PACKAGES.md).
