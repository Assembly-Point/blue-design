# Onboarding as its own page, with Back

## Asked

Alex (voice, via the project thread): make onboarding its own page, and add a Back button to every onboarding step next to Next.

## Plan

- [x] Read the current onboarding (apps/site/src/Onboarding.tsx, a card in Layout)
- [x] Pages at /onboarding, /onboarding/theme, /onboarding/tour; step in the URL
- [x] Back on every step (disabled on the first), Next, Skip, Finish
- [x] Gate sends a first-time visitor to the flow once per session; replay at /settings/onboarding
- [x] Tests for step order and the flow path; full vitest and typecheck pass
- [ ] PR merged, deploy watched

## Decisions

- Onboarding lives at top-level /onboarding (not in the /settings tree), because it is a first-visit flow.
- First-time visitors are redirected to /onboarding once per browser session, then can leave freely.
- Finish and Skip return to the home page.
- Back is shown on step 1 but disabled, so the footer layout stays the same on every step.

## Files touched

- apps/site/src/Onboarding.tsx, apps/site/src/onboardingPath.ts, apps/site/src/onboardingPath.test.ts
- apps/site/src/router.tsx, apps/site/src/i18n.ts, scripts/routes.mjs, CHANGELOG.md

## Changelog line

Onboarding is now its own page (/onboarding, with a page per step) instead of a card over every page, and every step has a Back button next to Next.
  fr: L’accueil est maintenant sa propre page (/onboarding, une page par étape) au lieu d’une carte par-dessus chaque page, et chaque étape a un bouton Précédent à côté de Suivant.

## Retro

Duration: ~20 min; Verified how: vitest (695 pass), tsc, build, screenshot of /design/onboarding/theme on desktop; Wasted time on: npx picked an unrelated biome package, needed npm ci; Faster next time: run the repo's own biome; Perfect? no (mobile screenshot and the redirect flow in a browser not yet checked); Follow-up: check mobile width and the first-visit redirect after deploy.
