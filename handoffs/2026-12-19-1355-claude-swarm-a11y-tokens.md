# Swarm iteration 1, batch A: focus ring, danger contrast, radius, disabled fields, reduced motion

## Asked

Alex's APDS swarm mission (2026-12-19): audit with 10 agents, then implement the first safe, evidence-backed improvements and merge them.

## Plan

- [x] Focus ring reads --ap-focus; --ap-focus defaults to the accent (default skin unchanged), so skin focus colours and the custom focus colour finally apply
- [x] --ap-danger-solid token (Tailwind bg-bad-solid) for white-on-danger fills: Button danger, Badge solid bad
- [x] rounded-apds / rounded-apds-sm were undefined classes: now rounded-blue-design(-sm) in Wizard and WatchedFolder
- [x] Disabled Input and Textarea: no hover border, not-allowed cursor, faint fill
- [x] Reduced motion (OS and data-motion="reduce"): loops run once instead of strobing at 1 ms
- [x] Contrast measured in Chromium for every skin and mode

## Decisions

- --ap-danger-solid is a color-mix of the skin's --ap-danger (93% light, 82% dark, with black) instead of fixed hex, so every skin keeps its own red. Measured white-on-fill: lowest 4.79 (arctic dark), default 6.26 light / 5.40 dark (was 3.35 dark).
- Focus colour per skin measured against --ap-bg: lowest 3.5:1 (arctic light), all pass 1.4.11.
- Field border contrast (1.4.11, --ap-border is 1.4:1) left for a separate PR: it changes every form's look and needs screenshots per skin.

## Files touched

- packages/tokens/src/tokens.css, packages/ui/src/theme.css, packages/ui/src/Button.tsx, packages/ui/src/Badge.tsx, packages/ui/src/Input.tsx, packages/ui/src/Textarea.tsx, packages/ui/src/Wizard.tsx, packages/data/src/WatchedFolder.tsx, CHANGELOG.md

## Changelog line

See CHANGELOG.md (two lines, en + fr).

## Retro

Duration: 40 min; Verified how: npm run check, Chromium probe of resolved tokens per skin and mode, screenshots of the danger button light and dark; Wasted time on: shot.mjs launches the default Playwright browser, which is missing in the cloud (needs executablePath /opt/pw-browsers/chromium); Faster next time: a --exe flag on shot.mjs; Perfect? no; Follow-up: disabled field look not screenshotted, field border token PR.
