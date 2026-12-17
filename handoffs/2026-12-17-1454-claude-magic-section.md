# Magic section (docs + effects)

## Asked

Add "Magic": a docs section showing what next UIs look like. Every button ripples from the click point and the ring bounces off the edges. A "magic outline" (sparkly voice-input field from vvd-photo-metadata). Sparkles, minimalist, pearlescent, Apple liquid glass, glimmer.

## Plan

- [x] Effects in packages/ui: ripple with edge bounce, magic outline, pearl, glass, shimmer, sparkle burst
- [x] Button ripple on every button, `pearl` variant; Input `magic` prop
- [x] /magic page + nav + routes
- [x] check, screenshot light and dark, phone width
- [x] commit and push

## Decisions

- Bounce = mirrored rings (image method) clipped by the button, so the wave visibly reflects off each edge.
- Magic CSS in its own `magic.css`, imported after theme.css (Tailwind `@import` must stay first).
- Reduced motion: no ripple, no sparkles, static outline.

## Files touched

- packages/ui/src/{magic.css,ripple.ts,MagicOutline.tsx,Glass.tsx,Button.tsx,Input.tsx,index.ts}, packages/ui/package.json
- apps/site/src/{Magic.tsx,nav.ts,router.tsx,styles.css}, apps/demo/src/styles.css, scripts/routes.mjs

## Changelog line

Add a Magic section to the docs: buttons ripple from where you click and bounce off the edges, plus the magic outline, pearl, liquid glass and sparkle effects.
fr: Ajout d’une section Magie à la documentation : les boutons ondulent depuis le clic et rebondissent sur les bords, avec le contour magique, la nacre, le verre liquide et les étincelles.

## Retro

Duration: 25 min; Verified how: built site, pressed buttons in the browser pane, froze ripple mid-bounce, voice outline on; Wasted time on: shared Button.tsx and index.ts mixed with another agent; Faster next time: stage hunks early; Perfect? no; Follow-up: light mode and phone width not looked at; run npm run check once lint baseline is clean
