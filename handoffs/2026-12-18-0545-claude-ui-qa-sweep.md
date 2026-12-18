# UI QA sweep: what the app does when used

## Asked

Alex: "actually use the app and find shortcomings, i.e. opening notifications breaks the UI". Click through the main pages at desktop and phone widths, fix clear bugs in small PRs, list the rest.

## Plan

- [x] Fix the notifications panel (PR #181, merged)
- [x] Sweep: home, elements, components, audio, comparisons, roadmap, wiki, demo, onboarding, settings/appearance at 1280x800 and 390x844 (screenshots were taken in a local session, not kept)
- [x] Check the language toggle at desktop and phone (no popover: it switches FR/EN, the layout held)
- [ ] Sweep the rest: /particles, /audio/microphone, /urls, /status, /history, /docs, /blog, /about, /app (builder), /settings/* subpages
- [ ] Find the economy button in the drawer (not found by name, check EconomyButton) and the build status popover
- [ ] Fix the console hydration error on /demo (below) and the phone main overflow on /comparisons (below)
- [ ] Light theme sweep at phone width

## Decisions

- Nothing else fixed in this pass: the two findings below are small but not yet reproduced to the root cause, so they go to the next task, not a guessed fix.

## Findings

- Notifications panel off screen: fixed (PR #181).
- /design/demo console: `<svg>` ends up under `<head>` and several `<head>` mounts are logged (React hydration error). The stack leads through `VvdIconDemo` → `VvdIcon` (packages/ui/src/VvdIcon.tsx). Cause not confirmed: `VvdIcon` only renders `<title>` when a title is passed, so look for what renders a head or a stray svg above it.
- Phone /design/comparisons: the `<main>` scrolls 5 px sideways (scrollWidth 395 vs 390). The table itself scrolls inside its `overflow-x-auto` wrapper as intended. Page does not pan.
- Local only: the footer says "Ne répond pas" and the console shows 502s because the Worker on port 8787 is not running (`npm run dev` starts it). Not a bug in the app.

## Files touched

- handoffs/2026-12-18-0545-claude-ui-qa-sweep.md

## Changelog line

None (findings only).

## Retro

Duration: about 40 min of QA; Verified how: Playwright at 1280x800 and 390x844, console and scroll-width checks; Wasted time on: guessed routes (/builder, /inputs) that do not exist, the real paths are in apps/site/src/nav.tsx; Faster next time: read nav.tsx first; Perfect? no; Follow-up: the unchecked items above.
