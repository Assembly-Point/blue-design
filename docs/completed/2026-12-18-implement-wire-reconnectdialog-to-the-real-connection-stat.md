---
id: 2026-12-18-implement-wire-reconnectdialog-to-the-real-connection-stat
kind: implement
app: phototech-live
title: Wire ReconnectDialog to the real connection state (build API / network loss) on the site
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-113
created: 2026-12-18T06:37:58.929Z
claimed: 2026-12-18T08:27:54.302Z
heartbeat: 2026-12-18T08:31:00.743Z
deadline: 2026-12-18T08:57:54.302Z
pr: https://github.com/Assembly-Point/apds/pull/211
completed: 2026-12-18T08:35:32.907Z
---

Follow-up from PR #202 (ReconnectDialog component + demo at /design/demo/variant/reconnect-dialog/, merged by ship). The dialog has no caller: wire it so it appears when the app loses its server (the footer already shows 'Not responding' when /design/api/build fails: reuse that signal, plus navigator.onLine / online and offline events), with the backoff schedule from the link-state model, last activity and the queued-count from the offline queue (grep useOutbox / syncQueue / pendingCount in packages/*), 'Retry now' triggers an immediate probe, auto-closes with a success toast when back online, never shows during the first 5 s grace or on a static preview with no API (in dev/static serve it must stay silent: gate on the API having answered at least once). Dismissible per session with Undo-free reopen via the footer status. Proof: with --eval dispatch window offline/online events at /design/app/operations/ 1280x900 and 390x800 light and dark, screenshots of the dialog open and after recovery; vitest outcome test for the gating (silent before first success). Rebase on origin/main first.

## Log

## Retro

Wrong worktree path from bash backslashes (created apds/..apds-reconnect-wire; moved it with git worktree move). Gating kept pure (reconnect-monitor.ts) so the silent-before-first-answer rule is a unit test. Fake-timer helper needed a flush before advance. WISH: a taskq/worktree helper that normalises Windows paths; a shot.mjs flag to wait for a selector; a footer hook to reopen the dialog (not wired: footer has no click hook); a shared offline PendingQueue in apps/site so queueCount is real.
