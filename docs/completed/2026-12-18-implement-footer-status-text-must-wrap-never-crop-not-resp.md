---
id: 2026-12-18-implement-footer-status-text-must-wrap-never-crop-not-resp
kind: implement
app: shell
title: Footer status text must wrap, never crop ('Not respond...') on phones when the job pill shows
priority: 2
budget_min: 25
attempts: 0
status: completed
agent: impl-95
created: 2026-12-18T05:50:28.943Z
claimed: 2026-12-18T05:50:48.647Z
heartbeat: 2026-12-18T05:51:51.408Z
deadline: 2026-12-18T06:15:48.647Z
pr: https://github.com/Assembly-Point/apds/pull/188
completed: 2026-12-18T05:54:48.318Z
---

Found by ship-55 on PR #180 (merged): at 390 with the job pill visible, the footer status text crops to 'Not respond...'. Rule (AGENTS 11): text wraps, never crops. Fix in the footer (packages/ui FooterJobs / the shell Footer): let the status text wrap onto a second line or shorten via the i18n catalog (fr + en short forms), keep the footer from overlapping content at 390 (PR #70 guard) and 44 px targets. Both with and without the pill (--eval to force the pill: see handoffs from ship-55 / apps/site siteJobs). Proof: shot.mjs 390x800 and 1280x900 light, dark, --lang fr, pill on and off; LOOK at every PNG. Vitest outcome test if logic changes.

## Log

## Retro

Root cause: the status span used truncate plus whitespace-nowrap at every width. Fixed with a phone-only wrap (sm and up keep truncate). Faster next time: a shot.mjs flag to fake the API response (pill on), instead of a scratch Playwright route. FR "Ne répond pas" wraps as "Ne répond / pas"; text-balance or a shorter FR label would read better.
WISH: shot.mjs --route url=json, to fake an API response for pill-on proofs.
WISH: taskq new should reject titles that split on spaces (the first try silently became ship-merge).
