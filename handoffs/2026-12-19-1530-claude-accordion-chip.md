# Accordion and Chip

## Asked

APDS swarm round 2 (Alex, standing order): build the missing primitives from the parity matrix in my area. Accordion (row 33), Chip/tag (row 37) and Kbd were absent from packages/ui.

## Plan

- [x] Accordion: native details/summary, single (exclusive) or multiple, controlled or not
- [x] Chip: toggle (aria-pressed) and removable (remove button with its own label)
- [x] Kbd: dropped, @blue-design/commands already exports a platform-aware Kbd (the audit missed it); check.mjs flags the duplicate name
- [x] Tests (6), exports, gallery demos (new docs.layout.tsx), screenshots light, dark, phone
- [ ] Changelog, npm run check, push main

## Decisions

- Accordion is built on details/summary: keyboard, find-in-page and screen readers work with no script. Single mode closes siblings in JS (the details name attribute is not in every browser the apps target).

## Files touched

- packages/ui/src/Accordion.tsx, Chip.tsx (+ tests), index.ts, apps/site/src/gallery

## Changelog line

New Accordion and Chip components: collapsible sections, and tags you switch on or remove.
  fr: Nouveaux composants Accordéon et Puce : sections repliables, et étiquettes à activer ou à retirer.

## Retro

Duration: 40 min; Verified how: vitest, tsc, biome, check.mjs, screenshots 1280 light/dark and 390; Wasted time on: writing a Kbd that commands already had; Faster next time: grep every package index for a name before adding it (check.mjs catches duplicates, run it first); Perfect? no; Follow-up: replace the native details in adaptive Panel, SaveUI and AutomationsUI with Accordion; chips are 44 px tall on touch because responsive.css forces button height, which is right for touch but looks heavy.
