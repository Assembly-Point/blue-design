---
id: 2026-12-18-implement-webcam-saved-camera-not-found-state
kind: implement
app: chess
title: Webcam: saved camera not found state
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-16
created: 2026-12-18T00:10:27.328Z
claimed: 2026-12-18T00:11:02.771Z
heartbeat: 2026-12-18T00:15:21.560Z
deadline: 2026-12-18T00:41:02.771Z
pr: https://github.com/Assembly-Point/apds/pull/59
completed: 2026-12-18T00:18:45.654Z
---

# Webcam: saved camera not found state

Reference: Chess XP input panel shows "Saved camera (not found)" in the device field when the remembered camera is gone, and "Starting the camera..." while it starts. Screenshot: tmp\parity\2026-12-17-scout-chess-vs-blue-design\ref-tab-More.png.

Blue Design: `packages/ui/src/Webcam.tsx` (157 lines). Lists devices and starts with the chosen `deviceId`; no state for a saved device that is missing.

Do:
1. In `packages/ui/src/Webcam.tsx`, when a remembered `deviceId` is not in the device list, show the select with a labelled "not found" option and a hint line, and fall back to the default camera on start. Add an i18n key pair (fr and en) in the existing Ui.Webcam.* block.
2. Test in `packages/ui/src/Webcam.test.tsx` (new): given a saved id missing from enumerateDevices, the component renders the not-found state and start uses no exact deviceId. No live network, mock navigator.mediaDevices.

Acceptance: vitest for the new test passes; `npx biome check --write` clean; screenshot of /design/components/ webcam section at 390 wide and dark mode in tmp/.
Files: packages/ui/src/Webcam.tsx, packages/ui/src/Webcam.test.tsx (new), i18n file used by packages/ui catalog.ts.
Reference read-only: C:\Users\demersa\Documents\GitHub\Chess\src\ui\ (webcam UI).

## Log

## Retro

Built savedDeviceId prop + not-found option/hint + fallback, 2 tests, demo instance. Could not show the not-found state in headless screenshots (needs a camera to start). WISH: a fake camera flag (--use-fake-device-for-media-stream) in shot.mjs so camera states can be screenshotted; WISH: taskq claim should say the worktree path to avoid re-reading the role docs.
