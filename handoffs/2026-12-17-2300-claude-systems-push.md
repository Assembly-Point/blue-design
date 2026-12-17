# Systems page push (20 Haiku agents)

## Asked

Get https://alderoberge.com/design/systems/ to 100% with 20 Haiku agents.

## Plan

- [x] Split the 148 open Systems and App shell leaves into 20 slices
- [x] Run 20 agents, each in its own files
- [x] Mark verified leaves done in site/roadmap.json (70)
- [ ] Browser check of the new pages

## Decisions

- Only leaves an agent verified (code read plus tests) were marked done.
- Not built, need Alex: Google OAuth client id (Drive), VAPID key (push), model backend (AI mode), "Run a command" automation runner (security).

## Files touched

New: Onboarding, labs, DeveloperTools, LabsSettings, shortcutStore, wikiSearch, RoadmapFilter, ui Progress and prediction. Edited: router, Layout, i18n, About, Docs, Roadmap, SettingsRoute, audio, shell DataDialogs, commands Palette.

## Changelog line

Done.

## Retro

Duration: about 25 min; Verified how: agent reports, biome, unit tests; Wasted time on: many leaves already existed, roadmap was stale; Faster next time: audit statuses before launching agents; Perfect? no; Follow-up: see OPEN.md
