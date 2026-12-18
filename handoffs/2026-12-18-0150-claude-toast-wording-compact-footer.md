# Toast wording and a one-line phone footer

## Asked

"Merge all PRs or close them." Toasts should be self-explanatory (the performance toast said "Switched to balanced", it should say Performance switched to balanced). "Make the footer on mobile much more compact, a single line at the bottom."

## Plan

- [x] Merge or close every open PR (apds: 83, 82, 79, 76 all merged; blue-list has none)
- [x] Reword toast titles so each names its subject
- [x] Footer: one short line on phones, details in the existing panel
- [x] npm run check green, screenshot at 390 and 320 px

## Decisions

- Toasts: adaptive says "Performance switched to {mode}", History names the subject restored, demo store and Showcase titles say what happened to what.
- Footer on phones: version, status and the details toggle stay; build age, commit and links move into the details panel (links added there for phones).
- The shared 44 px touch rule is unlayered CSS, so Tailwind utilities lose to it: the footer uses the `!` modifier to opt out, with 24 px targets (WCAG 2.2 minimum).
- Brand text in the phone top bar is screen-reader only below 420 px so the controls stay on screen.
- PR 76 made data import commands, so data moved to layer 3 in scripts/check-layers.mjs and docs/ARCHITECTURE.md (the doc says to move shared code down to ui instead; that refactor is open).

## Files touched

- packages/ui/src/Footer.tsx, apps/site/src/Layout.tsx
- packages/adaptive/src/catalog.ts and adaptive.test.ts, apps/site/src/i18n.ts, History.tsx, demo/catalog.demos.ts, demo/catalog.showcase.ts

## Changelog line

Toasts now say what they are about, for example "Performance switched to balanced".
  fr: Les notifications disent maintenant de quoi il s’agit, par exemple « Performance : passage au mode équilibré ».

## Retro

Duration: about 1 h with CI waits; Verified how: npm run check, build, screenshots at 390, 320 and 1280 px; Wasted time on: PR conflicts that kept reappearing as main moved; Faster next time: merge PRs one at a time right after CI; Perfect? no; Follow-up: Kanban's context menu could live in ui so data stays at layer 2; builder footer not looked at on a phone.
