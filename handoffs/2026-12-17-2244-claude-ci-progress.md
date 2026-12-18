# Show CI progress and new versions in the app

## Asked

Alex (voice request, via the Blue Design project): show in the app, like app storage, the progress of a CI run while one is going, and know when a new version is coming in and surface it.

## Plan

- [x] Found the CI pill (CiPill, build-live, /design/api/build) and the new-build banner (NewBuildBanner) already written and mounted in apps/site Layout and apps/builder
- [x] Found the gap: the worker reports "GITHUB_REPO is not set" in production, so the pill never renders; deploy sets no BUILD_* values
- [x] Set GITHUB_REPO in wrangler.jsonc vars; stamp BUILD_COMMIT and BUILD_VERSION in deploy.yml
- [x] Changelog line
- [ ] Biome check, PR, merge when CI is green
- [ ] Alex: add GITHUB_TOKEN as a Worker secret (the repo is private, GitHub refuses anonymous reads)

## Decisions

- Reused the existing pill and banner rather than writing new ones; the missing piece was configuration.
- Used branch claude/project-thread-8hcw2r (the branch named for this session) instead of agent/<slug>.

## Files touched

- wrangler.jsonc
- .github/workflows/deploy.yml
- CHANGELOG.md
- handoffs/2026-12-17-2244-claude-ci-progress.md

## Changelog line

The footer now shows the progress of the build that is running (queued, running with a time left, done or failed), and a notice appears when a newer version of the site is live.
fr: Le pied du panneau affiche maintenant l’avancement de la compilation en cours (en file, en cours avec le temps restant, terminé ou échec), et un avis apparaît quand une version plus récente du site est en ligne.

## Retro

Duration: ~15 min; Verified how: parsed wrangler.jsonc, parsed deploy.yml as YAML, biome check on both files; Wasted time on: reading the storage code (no storage meter exists; the footer is the place); Faster next time: grep for mounted components before writing new ones; Perfect? no; Follow-up: GITHUB_TOKEN secret, phone layout (footer is `hidden md:flex`), and a deploy run to confirm the pill appears.
