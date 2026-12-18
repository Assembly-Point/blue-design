# /proud slash command

## Asked

Create a /proud command that asks "Are you proud of your work? What could you have done differently?" then builds tools for the AI to be more efficient next time. ("in claude" = put it in .claude/.)

## Plan

- [x] .claude/commands/proud.md: evidence, honest answer, turn each regret into a tool, land it
- [x] scripts/retro.mjs: digest of handoff retros, repeated friction, open follow-ups, recent commits
- [x] scripts/retro-lib.mjs + test (parser handles "Perfect? no;" without a colon)

## Decisions

- Project command (checked in), so every agent session in this repo has it.
- Tool ladder in the command: script, CI check, command/skill, MEMORY line, OPEN line. Three repeats means a script.
- No PR opened: this cloud session was told to push its branch only.

## Files touched

- .claude/commands/proud.md
- scripts/retro.mjs
- scripts/retro-lib.mjs
- scripts/retro-lib.test.mjs

## Changelog line

None (agent tooling, not visible in the product).

## Retro

Duration: ~10 min; Verified how: vitest retro-lib (4 pass), ran scripts/retro.mjs on 30 real handoffs, biome; Wasted time on: npx fetched a wrong "biome" package before npm ci; Faster next time: run npm ci first in a fresh cloud session; Perfect? no; Follow-up: try /proud in a live session (slash commands load at session start); retro.mjs friction words are crude.
