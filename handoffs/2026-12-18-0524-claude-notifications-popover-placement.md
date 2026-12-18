# Notifications popover goes off screen

## Asked

Alex: "actually use the app and find shortcomings, i.e. opening notifications breaks the UI" (screenshot: the bell popover in the side drawer runs off the left edge).

## Plan

- [x] Reproduce in a browser at 1280x800 dark (cause: popover is `sm:absolute right-0` inside the drawer, so it extends left of the window)
- [x] Place the popover from the bell's screen rect, clamped to the viewport, in a portal (`placement.ts`)
- [x] Unit tests for placement (outcomes only)
- [x] Screenshot desktop dark and phone light
- [ ] PR merged

## Decisions

- Same approach as the lens panel (`apps/site/src/farm/LensButton.tsx`) and context menus: portal + fixed position from the anchor. Phones keep the bottom sheet (no inline position below 640 px).
- Outside-click also ignores clicks inside the panel now, because the panel is no longer a DOM child of the bell.

## Files touched

- packages/feedback/src/placement.ts (new)
- packages/feedback/src/placement.test.ts (new)
- packages/feedback/src/Bell.tsx

## Changelog line

The notifications panel opens next to the bell and stays fully on screen, including when the bell sits in the side menu.
  fr: Le panneau des notifications s’ouvre à côté de la cloche et reste entièrement à l’écran, même quand la cloche est dans le menu latéral.

## Retro

Duration: about 25 min; Verified how: vitest (placement, Bell), Playwright screenshots at 1280x800 dark and 390x844 light (phone sheet); Wasted time on: first repro script selected the wrong element after the portal; Faster next time: query by role; Perfect? no; Follow-up: other header popovers (language switcher, economy, build status) not yet checked at narrow widths.
