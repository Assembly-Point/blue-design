# Assistant page demo

## Asked

Add an 'Assistant' page demo with a nice shimmering magic input box just like vvd-photo-metadata.

## Plan

- [x] Route /design/demo/assistant, nav button, command palette entry
- [x] Composer wrapped in MagicOutline: shimmers on focus, voice (mic level) and thinking
- [x] Looked at it in the browser (dark)

## Decisions

- Reused MagicOutline as is; canned replies, no model behind it.
- Textarea uses blue-design-bare so only the magic outline shows on focus.

## Files touched

- apps/demo/src/Assistant.tsx, router.tsx, Layout.tsx; scripts/routes.mjs

## Changelog line

A new Assistant demo page with a chat box whose shimmering magic outline lights up while you type, speak or wait.
fr: Nouvelle page de démo Assistant avec une boîte de discussion dont le contour magique scintille quand vous écrivez, parlez ou attendez.

## Retro

Duration: 10 min; Verified how: browser, dark, typed and sent; Wasted time on: stale build crash; Faster next time: n/a; Perfect? no; Follow-up: light theme and phone width not checked
