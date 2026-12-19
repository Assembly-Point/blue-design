# Textarea counter for uncontrolled fields

## Asked
From the APDS swarm mission (Alex, Cards thread "Run APDS design system swarm"): fix the highest-impact
safe items from the audits. This one is audit 08 (DX), finding 1.

## Plan
- [x] Reproduce: Textarea with defaultValue and showCount always showed 0 (counter read only `value`).
- [x] Track typed text in state for uncontrolled fields; keep controlled behaviour unchanged.
- [x] Add a test with defaultValue and typing (outcome: rendered counter text).
- [x] Changelog line.
- [ ] PR open, CI green, merged.

## Decisions
- Counter follows `value` when controlled, and the typed text otherwise. `onChange` is still called.

## Files touched
- packages/ui/src/Textarea.tsx
- packages/ui/src/Textarea.test.tsx
- CHANGELOG.md
- handoffs/2026-12-19-1842-claude-textarea-count.md

## Changelog line
Textarea: the character counter is right for a field that starts with a default value.
fr: Zone de texte : le compteur de caractères est juste pour un champ qui commence avec une valeur par défaut.

## Retro
- Verified how: vitest on Textarea.test.tsx (3 pass), `npm run typecheck`, biome on the two files.
- Not run: the full suite, the e2e run, a visual check of the counter.
- Perfect? no. Follow-up: the same class of bug may exist in Input's counter, not checked yet.
