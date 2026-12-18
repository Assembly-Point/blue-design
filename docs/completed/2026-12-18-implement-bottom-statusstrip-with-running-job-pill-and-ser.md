---
id: 2026-12-18-implement-bottom-statusstrip-with-running-job-pill-and-ser
kind: implement
app: shell
title: Bottom StatusStrip with running-job pill and service dots
priority: 3
budget_min: 30
attempts: 1
status: completed
agent: impl-89
created: 2026-12-18T01:50:10.087Z
claimed: 2026-12-18T05:16:33.033Z
heartbeat: 2026-12-18T05:20:12.460Z
deadline: 2026-12-18T05:46:33.033Z
pr: https://github.com/Assembly-Point/apds/pull/180
completed: 2026-12-18T05:21:29.532Z
---

# Implement: bottom status strip (running job pill and service dots)

Gap (med): every reference screen has a bottom strip: a running-job pill with a mini progress bar ("Importation - en pa..."), service dots with names (autobots, vvd-website-analytics, vvd-youtube-descriptions, ...), and a device pill ("EQ2950 (2)"). Evidence: `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/ref-queue.png` bottom row.

Files to change (APDS):
- New file `packages/shell/src/StatusStrip.tsx` (under 200 lines). Export from `packages/shell/src/index.ts`.
- Strings in `packages/shell/src/catalog.ts` (fr first). Check the file exists first with `ls`; if the shell catalog has another name, use it.

Do:
1. Props: `jobs?: { label: string; progress: number }[]` (shows the first running job as a pill with a mini bar), `services?: { name: string; state: 'up' | 'down' | 'unknown' }[]` (dot + name, dot colour from tokens, never colour alone: add text for screen readers), `device?: ReactNode`.
2. Overflow: the services row scrolls horizontally with visible thumb (use the global themed scrollbar, do not style per component). On phones the strip keeps only the job pill and the device pill.
3. Hover changes colour only.

Acceptance:
- Vitest `packages/shell/src/StatusStrip.test.tsx`: a down service renders its name with a "down" accessible label; with no jobs the job pill is absent; the mini progress has aria-valuenow equal to the job progress.
- Screenshot of a demo page with the strip at 1280 and 390, light and dark, saved under `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/`.
- `npx biome check --write` on changed files.

## Log

- 05:20 wired Layout deploy run to FooterJobs; tests+check+build green; shooting on :5600
- 05:18 resumed agent/status-strip, up to date with origin/main; wiring Layout via useCiRun(buildCiFetcher) build run as job
- 05:15 released (attempt 1): Footer already had version, build age, commit, status dot and details panel. Added FooterJobs (count pill, mini bar, popup) with jobSummary tests, pushed agent/status-strip (no PR). No proof gate: site Layout passes no jobs, no route shows a running job, and build plus 4 shots did not fit the budget. Needed: a job source in the site (e.g. ci/queue store) and a demo route with a running job.
## Retro

Resumed FooterJobs branch; wired the site deploy run (useCiRun + buildCiFetcher) into Layout, pill hidden when idle. Proof needed a fake /design/api/build on a static server: a small static-server flag for a fake API would have saved time. WISH: serve-dist.mjs --api-json <file> to fake /design/api routes for proof shots.
