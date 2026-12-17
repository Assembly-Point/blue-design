# Fix assistant input icon alignment and size

## Asked

Alex (voice): in the design demo assistant, the star is not aligned with the input field, and the microphone and send icons are too small.

## Plan

- [x] Find the assistant composer (apps/site/src/demo/Assistant.tsx)
- [x] Align the star with the first line of the input (36px row, same as the buttons)
- [x] Enlarge mic and send icons to 20px, shrink-0 so flex does not squeeze them
- [x] Biome, typecheck, build, measure in the browser, look at a screenshot
- [ ] PR, merge, Live

## Decisions

- Changed only the demo assistant. The shared AssistantUI composer in packages/systems is a different component and was not touched.
- Icons 16px to 20px inside the 36px buttons, not larger, so the button size stays the same.

## Files touched

- apps/site/src/demo/Assistant.tsx
- CHANGELOG.md
- handoffs/2026-12-17-2250-claude-assistant-icons.md

## Changelog line

The assistant's star now lines up with the text in its input, and the microphone and send icons are larger.
  fr: L'étoile de l'assistant est maintenant alignée avec le texte de son champ, et les icônes du microphone et de l'envoi sont plus grandes.

## Retro

Duration: about 5 minutes of work; Verified how: measured rendered boxes with Playwright (icons 20x20, star centre equals textarea centre at y 395.7), a 2x screenshot of the form, biome, build; Wasted time on: first measurement showed the icons squeezed to 10px wide by flex, which a screenshot alone hid; Faster next time: measure computed boxes first; Perfect? yes; Follow-up: typecheck fails on worker/src/lib/system/account-erase.ts (pre-existing on main, not touched).
