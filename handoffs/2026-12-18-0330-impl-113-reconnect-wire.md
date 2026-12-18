# Wire ReconnectDialog to the real connection state (impl-113)

Task: 2026-12-18-implement-wire-reconnectdialog-to-the-real-connection-stat (phototech-live)

## Asked
Show the reconnect dialog when the app loses its server. Silent until the API has answered once (static serve, dev). Retry now probes immediately. Auto-close with a success toast on recovery.

## Plan
- [x] Pure monitor with backoff and gating (reconnect-monitor.ts) + tests
- [x] React host mounted in apps/site Layout (ReconnectHost.tsx)
- [x] i18n key Feedback.Reconnect.Back.Title (fr + en)
- [x] Changelog en + fr
- [ ] checks, tsc, build, proof shots (1280/390, light/dark, online and offline)

## Decisions
- "Answered" = a probe got OK JSON. The SPA fallback returns HTML 200, so it does not count.
- Opens after 3 failed tries (OPEN_AFTER_FAILURES), 5 s grace, or immediately on browser offline (once answered).
- Dismiss stays until the next recovery. Reopen via the footer status is NOT wired (footer has no click hook yet).
- No global offline queue exists in apps/site, so queueCount is not passed (0). Wire it when a shared PendingQueue exists.

## Files touched
- packages/feedback/src/reconnect-monitor.ts (new), reconnect-monitor.test.ts (new)
- packages/feedback/src/ReconnectHost.tsx (new)
- packages/feedback/src/catalog.ts, index.ts
- apps/site/src/Layout.tsx
- CHANGELOG.md
