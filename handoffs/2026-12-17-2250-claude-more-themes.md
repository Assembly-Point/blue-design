# More themes and custom colours

## Asked

Alex (voice): not enough themes. Get inspired by Blue List, Card Studio (nice themes) and VVD photo metadata. Make the style customizable: change the primary colour and all the other theme colours.

## Plan

- [x] Add five skins (Arctic, Sable, Violet, Rosé, Forêt) from well-known public palettes: Nord, Solarized, Dracula, Rosé Pine, Gruvbox
- [x] Custom colours: per light and dark mode, primary plus 19 roles, emitted as a style block
- [x] Colour editor inside ThemePicker (all looks), with reset per colour and reset all
- [x] Tests for normalisation, CSS output and readable accent text
- [ ] Changelog line, biome, npm run check, PR, merge when green

## Decisions

- Blue List, Card Studio and VVD repos are outside this session's repo scope, so the palettes come from well-known public themes. Say so in the PR.
- Glass skin is not touched (PR #4 fixes its blur).
- Custom colours apply after load; first paint does not yet apply them (listed in OPEN.md).

## Files touched

- packages/tokens/src/{theme,catalog,ThemePicker,react,skins.css,customColors,ColorCustomizer,customColors.test}.ts(x)
- CHANGELOG.md, handoffs/OPEN.md

## Changelog line

Five new looks (Arctic, Sable, Violet, Rosé and Forêt), and every colour of the look can now be changed in Appearance, for light and dark mode separately.
fr: Cinq nouveaux styles (Arctique, Sable, Violet, Rosé et Forêt), et chaque couleur du style se règle maintenant dans Apparence, pour le mode clair et le mode sombre séparément.

## Retro

Duration: ~25 min; Verified how: tokens tests (30 pass), tsc, Biome, screenshots of Appearance page (light/desktop with custom colours, dark/phone with Forêt); Not run: full npm run check, a11y e2e, real Facebook-style tests. Palettes are public themes, Blue List / Card Studio / VVD repos not reachable from this session; Faster next time: ; Perfect? no; Follow-up:
