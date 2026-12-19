# Swarm iteration 1: dead theme classes, motion timing and disabled look

## Asked

Alex: 10-agent audit of Blue Design, then ship the safest high-impact fixes (thread "Improve Blue Design system").

## Plan

- [x] New check `scripts/check-theme-classes.mjs` (wired into `scripts/check.mjs`): fails on a Tailwind colour or radius class that no theme defines
- [x] Fix the 47 dead classes it found: `text-muted` (theme name is `text-mute`), `bg-surface` (`bg-panel`), `border/ring-accent-solid` (`acc-solid`), `bg/border-muted`, `rounded-apds(-sm)` (removed alias) in packages/data, packages/ui Wizard, apps/site demos
- [x] Bare `transition` / `transition-colors` now use `--ap-dur-fast` and `--ap-ease` (Tailwind default was 150 ms and its own curve), in packages/ui/src/theme.css and packages/tokens/src/tailwind.css
- [x] `--ap-disabled-opacity` token (0.5); Button, Input, Textarea, Slider, Checkbox, Switch, Tabs, SidePanel use it (were 0.3, 0.4 or 0.5)
- [x] Built the site and looked at /design/components, /design/app/kitchen, /design/app/operations at 1280 and 390, light and dark

## Decisions

- Fixed callers instead of adding `muted`/`surface` aliases: one vocabulary, and the check stops it coming back.
- ALLOW list in the check for four strings that only look like classes (token-name maps, an icon id, a CSS value).

## Files touched

- scripts/check-theme-classes.mjs, scripts/check.mjs
- packages/tokens/src/tokens.css, tailwind.css; packages/ui/src/theme.css and 8 controls
- 18 files with dead classes (packages/data, packages/ui/Wizard.tsx, apps/site demos and inputs)

## Changelog line

Muted text, panels and accent outlines that had silently lost their colour (in the Gantt, queues, documents, watched folders and several demos) show again; every control fades the same way when disabled, and hover colours follow the motion setting.
  fr: Les textes atténués, panneaux et contours d’accent qui avaient perdu leur couleur sans avertissement (Gantt, files d’attente, documents, dossiers surveillés et plusieurs démos) s’affichent de nouveau; chaque contrôle désactivé s’estompe de la même façon, et les couleurs au survol suivent le réglage de mouvement.

## Retro

Duration: 25 min; Verified how: check-theme-classes ok, build, screenshots (8), vitest ui+data, tsc; Wasted time on: worktree node_modules symlink pointed @blue-design/* at the main checkout (built old CSS); Faster next time: link @blue-design/* to the worktree packages; Perfect? no; Follow-up: control border contrast (1.42:1, WCAG 1.4.11) needs a visual decision.
