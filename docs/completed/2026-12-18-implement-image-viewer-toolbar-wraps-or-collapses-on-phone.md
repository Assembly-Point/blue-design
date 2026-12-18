---
id: 2026-12-18-implement-image-viewer-toolbar-wraps-or-collapses-on-phone
kind: implement
app: phototech-viewer
title: Image viewer: toolbar wraps or collapses on phones instead of clipping; demo detection boxes sit on every object
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-88
created: 2026-12-18T05:14:25.872Z
claimed: 2026-12-18T05:14:47.778Z
heartbeat: 2026-12-18T05:24:16.316Z
deadline: 2026-12-18T05:44:47.778Z
pr: https://github.com/Assembly-Point/apds/pull/182
completed: 2026-12-18T05:25:02.834Z
---

Follow-up from PR #175 (detection layers, merged). Page: /design/app/grading/ (see scripts/routes.mjs; viewer = packages/data/src/ImageViewer.tsx, demo data in apps/site/src/demo). (1) At 390 px the viewer toolbar scrolls sideways and clips the right-hand buttons: wrap the toolbar to 2 rows or move secondary actions into an overflow menu (KebabMenu) so every action is reachable, 44 px targets, no horizontal scroll; this is the same regression class as #87 and #88. (2) In the demo photo 1 the bee and spot boxes are still not on their objects (the six berry boxes were fixed): move the box coordinates onto the drawn objects (percent coords) and make a vitest test that every demo box lies inside the image rect. Proof: shot.mjs 1280x900, 768x1024, 390x800, light and dark, --lang fr once; LOOK at every PNG; boxes must sit on the objects.

## Log

- 05:24 proof shots taken and checked; committing
- 05:17 toolbar flex-wrap + 44px; per-photo boxes + test written
- 05:15 worktree created, npm ci running
## Retro

Would have checked which photo owns each object before writing coordinates (photo 1 has no bee or spots). shot.mjs drops eval results, so use a thrown Error to read values; the eval also runs before scroll-to and lazy viewers may not exist yet. WISH: shot.mjs prints eval return values and waits for a selector. WISH: a route-level toolbar overflow check in shot.mjs.
