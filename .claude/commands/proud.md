---

description: Ask "Are you proud of your work?", then build tools so the next session is more efficient
argument-hint: [optional focus, e.g. "the last PR"]
---

Ask yourself, and answer in the reply, honestly and briefly:

**Are you proud of your work? What could you have done differently?**

Focus (optional): $ARGUMENTS

## 1. Gather evidence first, do not answer from feeling

- `node scripts/retro.mjs` prints recent handoff retros, repeated friction, unfinished follow-ups and recent commits.
- `git log --oneline -n 15` and `git status` for what this session actually changed.
- Re-read `handoffs/MEMORY.md` and `handoffs/OPEN.md`: was a mistake already paid for repeated?
- Check this conversation: wrong guesses, retries, commands that failed, files re-read, questions Alex had to answer that the repo could have answered.

## 2. Answer the question

- **Proud?** Say yes, partly or no, with one line of evidence (a test, a screenshot, a green check). Never claim pride in something unverified or not looked at.
- **Differently?** List at most 5 concrete things, each with the moment it happened. Wasted time, missed checks, a scope miss, a rule from AGENTS.md or CLAUDE.md that was broken. No vague regrets, no self-flattery.

## 3. Turn each regret into a tool

For every item, pick the cheapest thing that stops it from happening again, in this order:

1. **A script** in `scripts/` (Node, `.mjs`, with a vitest file beside it for logic) that does the step in one command. Add an `npm run` entry only if it will be used often.
2. **A check** added to `scripts/check.mjs` (or one of the `scripts/check-*.mjs`) so the mistake fails CI.
3. **A slash command or skill** in `.claude/commands/` for a repeatable workflow.
4. **One line in `handoffs/MEMORY.md`** under its topic, when a tool is overkill. A lesson seen three times must become a script, not another line.
5. **One line in `handoffs/OPEN.md`** with the exact command or decision that finishes it, when the fix is outside this task.

Build the tool now, small, one task per tool. Before adding one, search `scripts/` and `.claude/` for an existing tool to extend: never duplicate. Run what you built and show the output. A tool you did not run does not count.

## 4. Land it like any other change

Follow CLAUDE.md "Git workflow" and AGENTS.md: own branch or worktree, stage files by name, `npx biome check --write` on your files, handoff file in `handoffs/`, Conventional Commit. Never touch files another session changed. Run only the tests for what you touched.

## 5. Reply

A few lines, no essay: proud yes/partly/no with evidence, the regrets, the tools built (file links), what you ran, what you did not. Say which decisions are Alex's.
