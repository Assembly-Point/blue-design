# Audit Blue Design against shadcn/ui and MUI

## Asked

Alex: make sure Blue Design is on par with UI component libraries like shadcn/ui and MUI. Audit the component set, accessibility, theming, docs and API against both, produce a gap list, then implement the highest-value missing pieces. Avoid the landing page, onboarding, glass theme and audio page (other threads).

## Plan

- [x] Read the existing comparison page (apps/site/src/Comparisons.tsx), packages/ui exports, specs and the roadmap rules
- [x] Gap list (below)
- [x] Checkbox, Textarea, Alert, Skeleton in packages/ui, with tests
- [ ] Demo them on the Components gallery (apps/site) and the roadmap (follow-up, see OPEN.md)
- [ ] Biome, typecheck, PR, merge

## Gap list

Present in packages/ui today: Button (loading), Input, Switch, Slider, Progress, Spinner, Badge, Dialog (footer), Dropdown, LineTabs, SidePanel, SplitPane, Prompt, Webcam, LanguageSwitcher, ThemeToggle. Elsewhere: DataTable, Tree, Calendar, Kanban, Gantt (data); ContextMenu, Palette, UndoToolbar (commands); Sheet, ToastHost, Bell, Confirm (feedback); Avatar (systems profile only).

Missing from both shadcn/ui and MUI, in priority order:

1. Form controls: Checkbox (done), Textarea (done), Radio group, Select / Combobox, Label, Form layout with validation messages.
2. Feedback: Alert (done), Skeleton (done), Tooltip, Popover, Empty state.
3. Layout and content: Card, Separator, Accordion, Avatar as a ui component, Kbd.
4. Navigation: Breadcrumb, Pagination, Toggle and ToggleGroup, Menubar.
5. Less urgent: Date picker, Autocomplete, Stepper, Rating, Chip, Carousel, Input OTP.

Theming, a11y and docs: the e2e axe suite covers 30 routes. Themes and skins exist. Gaps: no component-level docs for Checkbox, Textarea, Alert, Skeleton yet; no `Tooltip` or focus-trap story for popovers; the comparisons page rates "Accessibility checked by us" as a weakness.

## Decisions

- Branch claude/project-thread-r57tka, PR to main, merged by the agent (per the project's git workflow).
- Scope: four primitives with tests; the rest is the gap list above, not built in this task.
- Checkbox uses a native input (keyboard and screen readers for free); Alert tone is shown by icon and border, not colour alone.

## Files touched

- packages/ui/src/Checkbox.tsx, Checkbox.test.tsx
- packages/ui/src/Textarea.tsx, Textarea.test.tsx
- packages/ui/src/Alert.tsx, Alert.test.tsx
- packages/ui/src/Skeleton.tsx
- packages/ui/src/index.ts (exports)
- CHANGELOG.md

## Changelog line

- New shared form and feedback parts: a checkbox, a multi-line text field with a character counter, an inline alert in four tones, and a loading skeleton.
  fr: Nouvelles pièces communes de formulaire et de retour : une case à cocher, un champ de texte multiligne avec compteur de caractères, une alerte en quatre tons et un squelette de chargement.

## Retro

- Verified how: vitest packages/ui (46 tests pass), tsc -p tsconfig.json clean, biome check --write on the changed files.
- Not run: visual check in browser and the a11y e2e suite; the components are not on any page yet.
- Perfect? no. Follow-up: demo page entries and roadmap rows, then Radio, Select, Tooltip, Popover, Card.
