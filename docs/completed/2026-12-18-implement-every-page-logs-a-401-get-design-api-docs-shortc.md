---
id: 2026-12-18-implement-every-page-logs-a-401-get-design-api-docs-shortc
kind: implement
app: site-api
title: Every page logs a 401: GET /design/api/docs/shortcuts
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-40
created: 2026-12-18T01:33:39.184Z
claimed: 2026-12-18T01:34:06.678Z
heartbeat: 2026-12-18T01:37:55.655Z
deadline: 2026-12-18T02:04:06.678Z
pr: https://github.com/Assembly-Point/apds/pull/85
completed: 2026-12-18T01:40:26.211Z
---

Found by the orchestrator with Playwright (tmp/net401.mjs style: log responses >= 400): on https://alderoberge.com/design/ and every demo page, GET /design/api/docs/shortcuts returns 401 (twice per load). The browser console shows 'Failed to load resource: 401' on every page, which hides real errors and looks broken. Find the caller (grep -r 'docs/shortcuts' apps packages worker; likely apps/site/src/useShortcutSync.ts or the shortcuts settings) and the worker route (worker/src/routes). Decide: if the shortcuts doc is public data the route must not require auth; if it is per-user data the client must not call it while signed out (skip silently, no console error). Add a Vitest test for the chosen behaviour (worker route test or client hook test). Acceptance: after the change a Playwright check that logs responses >= 400 on /design/ and /design/demo/data shows none, as a signed-out visitor.

## Log

## Retro

Root cause was the client gate, not the route: /auth/me returns 200 with signedIn false, so Boolean(data) lied. Would grep the auth response shape first. WISH: a one-line Playwright net401 script with a stub worker in apds-parity/scripts so proof is one command.
