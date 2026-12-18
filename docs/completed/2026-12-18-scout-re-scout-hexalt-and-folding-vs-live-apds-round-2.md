---
id: 2026-12-18-scout-re-scout-hexalt-and-folding-vs-live-apds-round-2
kind: scout
app: hexalt-rescout
title: Re-scout Hexalt and Folding vs live APDS (round 2): pager, lightbox, wizard, colour picker, search
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-19
created: 2026-12-18T01:44:02.631Z
claimed: 2026-12-18T01:47:00.846Z
heartbeat: 2026-12-18T01:49:15.984Z
deadline: 2026-12-18T02:32:00.846Z
pr: 
completed: 2026-12-18T01:54:11.285Z
---

Since round 1 APDS gained Pager (#50, #63), Lightbox (#80), wizard state machine (#37), ColorPicker (#31), plus a Gantt and node editor. Re-launch Hexalt (node scripts/launch-app.mjs hexalt, read-only; /play needs WebGL and may time out: skip it) and Folding (launch-app.mjs folding), screenshot their relevant screens and compare with the live APDS equivalents. Write docs/comparisons/hexalt-folding-rescout-2.md with a gap table and a verdict per component (replace now / not yet); file implement tasks for gaps not already pending.

## Log

- 01:49 hexalt up on 3000, folding launching
## Retro

Do differently: check the launcher entry before the run (folding cwd has no package.json; app is in v6, 90 s lost); open the APDS lightbox state with a dedicated selector, not click-text. Hexalt WebGL splash blocks all screens: decide earlier to mark it not scouted. Filed 3 implement tasks (colour picker eyedropper/recents p2, wizard UI p2, assistant history p3). WISH: launch-app.mjs entry for Folding pointing at Folding\v6 with its own port handling. WISH: shot.mjs --click selector that reports whether the target opened (dialog role) so lightbox state is verifiable.
