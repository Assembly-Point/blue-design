---
id: 2026-12-18-implement-watchedfolder-card-path-interval-scan-now
kind: implement
app: phototech-queue
title: WatchedFolder card: path, interval, scan now
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-50
created: 2026-12-18T01:50:09.932Z
claimed: 2026-12-18T02:07:49.270Z
heartbeat: 2026-12-18T02:22:03.293Z
deadline: 2026-12-18T02:37:49.270Z
pr: https://github.com/Assembly-Point/apds/pull/108
completed: 2026-12-18T02:25:30.724Z
---

# Implement: watched-folder card (path, interval, scan now)

Gap (med): reference Tâches has a "Dossier surveillé" card: status pill "Actif", path field with Parcourir, interval select "Vérifier toutes les 1 heure", and Désactiver / Scanner maintenant buttons. Evidence: `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/ref-queue.png`.

Files to change (APDS):
- New file `packages/data/src/WatchedFolder.tsx` (under 200 lines). Export from `packages/data/src/index.ts`.
- Strings: `packages/data/src/catalog.ts` (fr first, en second).
- Use existing `Select`/`Button` from `@apds/ui`, and an icon on every button.

Do:
1. Props: `path: string`, `onPathChange`, `onBrowse?: () => void`, `intervalMinutes: number`, `onIntervalChange`, `active: boolean`, `onToggleActive`, `onScanNow`, `lastScan?: string`. The card never scans by itself: it calls callbacks.
2. States: empty path (disabled Scanner maintenant with a reason in the label), active and paused pills, scanning state with a progress text.
3. Interval options: 5 min, 15 min, 1 h, 6 h, 24 h, values in minutes.

Acceptance:
- Vitest `packages/data/src/WatchedFolder.test.tsx`: changing the interval select calls onIntervalChange with the number of minutes; clicking Scanner maintenant calls onScanNow once; with an empty path Scanner is disabled.
- Demo entry in `packages/data/src/demos/componentDemos.tsx`, screenshot at `https://alderoberge.com/design/demo/data` 1280 and 390, light and dark.
- `npx biome check --write` on changed files.

## Log

## Retro

Would check the main rename (apds to blue-design packages) before writing imports; the first rebase conflicted on DataDemo and WatchedFolder still imported @apds/ui. Would run npm ci after the rebase, not before. WISH: a ui Select in @blue-design/ui (none exists, so a native select was used); a shot.mjs flag to scroll an element into view by heading text (--eval gave silent failures until --wait-text). Claimed task proof used /design/demo/data because the variants registry does not render on any page.
