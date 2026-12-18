# Vetos uses @blue-design/ui, resizable side panel, Ctrl+K, changelog

## Asked

Make vetos use the design system UI components; resizable left panel; working Ctrl+K; working changelog page.

## Plan

- [x] Button (tabs, chips, side items, search) and SplitPane (side panel, id vetos-side) from @blue-design/ui
- [x] Ctrl+K: SpotlightPalette from @blue-design/commands, own state, window capture so the palette variants in the gallery do not open too
- [x] Changelog view (?view=changelog) renders CHANGELOG.md in the chosen language

## Decisions

- /changelog is a view (`?view=changelog`), not a path: the page is one static app at /design/vetos/.
- Verdict buttons (Keep/Veto/Maybe, Yes/No) still plain buttons: their pressed colours are custom.

## Files touched

apps/vetos/src/{App,Toolbar,Changelog,url,i18n,styles}, package.json

## Changelog line

In CHANGELOG.md.

## Retro

Duration: ~40 min; Verified how: browser pane, Ctrl+K, drag divider, changelog view; Wasted time on: another agent's in-progress ui exports blanking the page; Perfect? no; Follow-up: verdict buttons to Button, FR check.
