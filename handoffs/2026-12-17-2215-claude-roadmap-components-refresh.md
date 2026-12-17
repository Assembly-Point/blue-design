# Roadmap and Components refresh

## Asked

Update the Components view and the roadmap.

## Plan

- [x] Mark shipped roadmap items done, with package, demoRoute and testFile that exist
- [x] Components page: live Switch, Slider, popup, and a card per package
- [x] check-requirements, biome, typecheck, build, look in browser

## Decisions

Items only marked done when a test file and demo route exist; voice assistant, onboarding, builder, demos, OpenTelemetry, demo app are doing. 4 shipped features added as done items.

## Files touched

site/roadmap.json, apps/site/src/ComponentGallery.tsx, apps/site/src/pages.tsx

## Changelog line

Roadmap and Components pages brought up to date.

## Retro

Duration: short. Verified: check-requirements, typecheck, browser. Perfect? no. Follow-up: gallery text is English only (pages.tsx is not i18n yet).
