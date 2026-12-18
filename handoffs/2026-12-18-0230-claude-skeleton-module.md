# Skeleton loading module

## Asked

Alex (via the Blue Design project): make the app feel fast. Skeleton loading instead of blank screens, keep content during refreshes, presets for page, list, card, table, text and avatar, a gallery page, EN and FR strings. Check vvd-photo-metadata and storage for how they do it (not reachable from this session: GitHub access here is limited to assembly-point/apds).

## Plan

- [x] Shimmer CSS (skeleton.css), reduced-motion safe
- [x] Presets (SkeletonPresets.tsx), base Skeleton uses the sweep
- [x] resolveLoadPhase, useLastValue, LoadingView
- [x] SkeletonGallery on /design/elements, EN/FR strings
- [x] Applied to ServiceStatus, RoadmapVotes, Roadmap, SystemsPage, LicensesList, TestsPage
- [x] Tests (loadPhase.test.tsx), npm run check green
- [x] Visual check at 1280 px, light theme, loading and content states
- [ ] PR, CI green, merge

## Decisions

- Branch claude/project-thread-y0rmmj from origin/main (the session's assigned branch), not agent/*.
- Refresh keeps content: TanStack Query already keeps data on refetch, so the views only swap to skeletons while there is no data.
- Skeleton labels reuse the existing Site.* loading strings, so no new site copy.

## Files touched

- packages/ui: skeleton.css, SkeletonPresets.tsx, SkeletonGallery.tsx, LoadingView.tsx, loadPhase.ts, loadPhase.test.tsx, Skeleton.tsx, catalog.ts, index.ts, theme.css
- apps/site: ServiceStatus, RoadmapVotes, Roadmap, SystemsPage, LicensesList, TestsPage, pages.tsx, catalog.wiki.ts
- CHANGELOG.md

## Changelog line

Pages that load data show a skeleton of their layout instead of a plain "Loading" line, and a refresh keeps the content on screen (dimmed, with the same rows). The motion stops for reduced motion.
  fr: Les pages qui chargent des données affichent un squelette de leur mise en page au lieu d’une simple ligne « Chargement », et un rafraîchissement garde le contenu à l’écran (légèrement estompé). L’animation s’arrête si le mouvement réduit est activé.

## Retro

Duration: about 25 min; Verified how: npm run check (1232 tests, typecheck, repo checks), screenshots at 2x of loading and content states; Wasted time on: the first screenshot run hit onboarding, fixed by setting its localStorage flag; Faster next time: check onboarding flag before the first browser run; Perfect? no; Follow-up: no mobile-width or dark-mode screenshot yet; vvd-photo-metadata and storage patterns not compared (repos out of scope here).
