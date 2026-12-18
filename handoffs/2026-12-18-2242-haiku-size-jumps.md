# Size jumps: Pause/Resume toggle and Gantt label crop

## Asked
Task 2026-12-18-implement-size-jumps (ship-25 leftovers on /design/demo/data): toggle width jumps; Gantt "Design" label cropped.

## Plan
- [x] Worktree from origin/main, npm ci, build
- [x] Pause/Resume: one button, labels stacked in one grid cell (width = widest label)
- [x] Gantt task labels: truncate replaced by break-words
- [x] Tests: JobQueue.test.tsx (new), Gantt.test.tsx (label contract)
- [x] Proof: width 94.5 px before and after toggle (en); screenshots 1280 and 390, light and dark, en and fr
- [x] biome, tsc

## Decisions
- Could not reproduce a cropped "Design" at 1280 or 390, en or fr, light or dark. Fix is the CSS contract (wrap, never crop), not a measured bug fix.

## Files touched
- packages/data/src/JobQueue.tsx, JobQueue.test.tsx
- packages/data/src/Gantt.tsx, Gantt.test.tsx
- CHANGELOG.md, this handoff

## Changelog line
Added under 2026-12-18 (en + fr).

## Retro
- Duration: about 35 min
- Verified how: vitest (18 pass), tsc exit 0, build, getBoundingClientRect before and after toggle, screenshots 1280x900 and 390x800.
- Wasted time on: npm ci via Start-Process (silent failure); eval title race in shot.mjs (use a small playwright script instead).
- Faster next time: start npm ci in the foreground; read labels from catalog before measuring.
- Perfect? no. The Gantt crop was not reproduced.
- Follow-up: find the real crop (probably a size or locale not tested); see OPEN.
- WISH: shot.mjs --eval should return its value (print it), so measurements need no title hack.
- WISH: a build-time error message naming a case-only file clash (VolumeIcon.ts vs volumeIcon.ts) would have saved time.
