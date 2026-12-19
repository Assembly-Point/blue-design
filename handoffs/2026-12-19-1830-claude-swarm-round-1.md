# APDS swarm, round 1: audits and first control fixes

## Asked

Alex: run the Blue Design (APDS) improvement swarm (10 Haiku agents, audit, benchmark, implement, validate, document). Target app: Folding.

## Plan

- [x] Locate APDS (Assembly-Point/apds) and Folding; launch 10 Haiku audit agents
- [x] Collect reports into docs/APDS_SWARM_STATE.md
- [x] Fix verified control bugs: reduced-motion loops, Slider thumb and focus, Switch onClick, Textarea uncontrolled counter, disabled hover, Progress motion-reduce
- [ ] check, PR, merge
- [ ] Round 2 from the backlog in the state file

## Decisions

- Folding is vanilla TS and imports nothing from APDS: integration starts with a token bridge, not a rewrite (agent 10).
- Agent 01 (Folding UX audit) returned no report; its job moves to round 2.

## Files touched

- packages/ui/src: Switch, Textarea, Input, Progress, theme.css, controls-regressions.test.tsx
- docs/APDS_SWARM_STATE.md, docs/APDS_SWARM_REPORT.md

## Changelog line

Reduced motion now stops looping animations, sliders show a focus ring, and Switch and Textarea behave correctly with caller handlers and uncontrolled use.
  fr: Le mouvement réduit arrête maintenant les animations en boucle, les curseurs affichent un anneau de focus, et Switch et Textarea réagissent correctement.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: round 2 backlog
