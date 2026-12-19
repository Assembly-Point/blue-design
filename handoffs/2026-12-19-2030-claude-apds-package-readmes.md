# APDS package build and versioning: remaining gaps

## Asked

Sort out build output and versioning of the APDS packages, and the README gaps for core, data and shell (audit backlog, via the Laser coordinator, standing authorization from Alex on 2026-12-19).

## Plan

- [x] Survey: build, version and size scripts already on origin/main (bdcca57), all green
- [x] Fast-forward the thread branch to origin/main (no local commits)
- [x] Baseline `npm run check` green (325 test files, 2158 tests)
- [x] README.md (fr) and README.en.md (en) for core, data and shell
- [ ] `npm run check` after the docs, commit, push, PR, merge

## Decisions

- The build and versioning work was already done by the earlier session (handoff 2026-12-19-2020-claude-package-build-version.md), so this task only fills the README gaps. Nothing in scripts/ changed.
- READMEs in pairs (fr first, en twin), following packages/i18n. Each links docs/PACKAGES.md instead of repeating the build rules.
- system-client stays NOT_BUILDABLE: moving its schemas out of worker/ is a code change, not a docs task.

## Files touched

packages/core/README.md, packages/core/README.en.md, packages/data/README.md, packages/data/README.en.md, packages/shell/README.md, packages/shell/README.en.md, this handoff

## Changelog line

None (no user-visible change).

## Retro

Verified: check-packages, build:packages, check-package-size, baseline npm run check. Not verified: a consumer app against dist.
Perfect? no. Follow-up: move system-client schemas out of worker/ into core/schemas, then delete its NOT_BUILDABLE entry (see docs/PACKAGES.md).
