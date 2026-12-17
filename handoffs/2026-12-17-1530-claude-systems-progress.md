# Systems page: granular progress

## Asked

"make this much more granular with progress bars and sub and sub sub tasks" (/design/systems)

## Plan

- [x] Sub and sub-sub tasks for every Systems and App shell item
- [x] Progress bars per task, per section, overall (leaf counts, in progress counts half)
- [x] Expand all / collapse all, open rows kept in the URL (?open=)
- [x] Checked desktop and phone widths

## Decisions

- Roadmap titles stay the top level (site/roadmap.json is still the source); sub tasks live in apps/site/src/systemsTasks.ts keyed by exact title.
- New files, so the dirty pages.tsx was not touched; the old Systems export there is now unused.
- Leaf statuses are my reading of what the packages already contain: Alex should veto any that are wrong.

## Files touched

apps/site/src/SystemsPage.tsx, apps/site/src/systemsTasks.ts, apps/site/src/router.tsx

## Changelog line

Systems page shows nested tasks with progress bars.

## Retro

Duration: short. Verified how: browser at desktop and phone width, biome, tsc. Perfect? no. Follow-up: statuses are estimates; leaf statuses should move into roadmap.json.
