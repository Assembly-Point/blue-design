# Vetos: make the A/B choice clear

## Asked

"I don't understand how to use the veto app" / "what am I supposed to do? its not clear the A and B choices type".

## Plan

- [x] Letter badge (A, B, C) on cards when a component has several variants
- [x] One-line instruction under each component title (fr and en)

## Decisions

- Single-variant components get "One variant to judge" and no letter.
- Text is one line, not a help page; keyboard hints stay in the footer.

## Files touched

- apps/vetos/src/{App.tsx,VariantCard.tsx,i18n.ts,styles.css}

## Changelog line

Vetos: variants to compare are lettered A, B, C and each component says in one line what to do (Keep, Veto or Maybe).
fr: Vetos : les variantes à comparer sont lettrées A, B, C et chaque composant dit en une ligne quoi faire (Garder, Veto ou Peut-être).

## Retro

Duration: 10 min; Verified how: built, looked at AdaptivePerformancePanel (single) and XYChart (A, B, C) in the browser pane, desktop light; Perfect? no; Follow-up: many components have only 1 variant so nothing to compare; phone width and dark not checked; French wording needs a native check
