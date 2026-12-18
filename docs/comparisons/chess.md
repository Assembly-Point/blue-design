# Chess (Chess XP) vs Blue Design

Scout: scout-13, task 2026-12-17-scout-chess-vs-blue-design. Reference: `C:\Users\demersa\Documents\GitHub\Chess`, launched with `node scripts\launch-app.mjs chess` (vite dev, 5187, stopped after the scout). Screenshots: `tmp\parity\2026-12-17-scout-chess-vs-blue-design\`.

Coverage: ref home (Game tab with a modal error), ref World and More tabs at 1280 wide. Not done: ref Log and Assistant tabs (click-text missed in shot.mjs), phone width, dark mode, empty vs loaded states, settings. Blue Design: components catalog, demo page at 1280 (not the webcam or tabs section), no phone or dark check. This is a partial scout.

Note: the headless browser raises `AudioContext is closed` on the Chess home, shown as a "Something went wrong" dialog with "Copy for AI" and "Dismiss". Likely an artifact of headless audio, but the dialog itself is a real UX point (an error at boot blocks the screen).

## Capability table

| capability | reference (Chess XP) | Blue Design | gap |
| --- | --- | --- | --- |
| Top menubar (File, Edit, View, Tools), search, camera status pill | Yes, with "Camera off" status in red | Not present as a chess-like app shell; `packages/shell` has a shell | med |
| Tab bar Game / World / Log / Assistant / More | Line tabs with icons, underline on active | `LineTabs` in `packages/ui/src/Tabs.tsx` (arrow-key nav, role=tablist) | low (Blue Design is equal or better on keys) |
| Webcam input with device picker | Device select, live preview, "Starting the camera..." state, "Saved camera (not found)" error state | `Webcam` in `packages/ui/src/Webcam.tsx`: start/stop, device picker, mirror toggle, snapshot PNG, `onStream` | med (no "saved device not found" state, no calibration) |
| Adjust corners (board calibration overlay) | Yes, a button next to the camera | Not present | high (needed for the Chess vision feature) |
| Chess board with pieces and clocks | 2D board, player cards with clocks, Stockfish avatar, glow, lighting | None. No chess component in `packages/*` | high |
| 3D world view with projectors and Move Tracker | World tab: 3D board, Move Tracker floating panel, "synced - 0%", projector list, All live / Blackout | 3D base in `packages/three` (`Viewport3D.tsx`, `Scene.tsx`, `quality.ts`, `qualityPrefs.ts`) | high |
| Quality and performance advisor | Chess `perfAdvisor`, ported to `packages/charts/src/advisor.ts` | `packages/three/src/quality*.ts` and the advisor port | low |
| Log and Assistant tabs | Not captured | Assistant exists in `packages/systems/src/assistant` | unknown |
| Game controls (New game, Flip, Takeback, Resign, Offer draw, Options) | Button row, Resign in red with an icon | `Button` with icon in `packages/ui` | low |
| Narrator voice slider | Slider with % readout | `packages/audio` has audio controls | low |
| Move list, taken pieces | "Black took / White took", a MOVES list with status line | None | med |
| Dismissable error dialog with "Copy for AI" | Yes | Dialog with `footer` prop (AGENTS.md popup rules) | low, but the boot-time dialog is a risk |

## Screenshots

- Reference: `tmp\parity\2026-12-17-scout-chess-vs-blue-design\ref-home.png` (AudioContext dialog over the Game tab), `ref-tab-World.png`, `ref-tab-More.png` (Performance and Settings menu).
- Blue Design: `tmp\parity\2026-12-17-scout-chess-vs-blue-design\blue-design-components.png`, `blue-design-demo.png` (components demo, not the chess-like widgets).

## File paths

Reference: `Chess\src\ui\` (tab and webcam UI), `Chess\src\chess\`, `Chess\src\vision\`, `Chess\src\world\`, `Chess\src\clock\`, `Chess\src\narrator\`, `Chess\src\fx\`, `Chess\src\scene\`, `Chess\src\assistant\`, `Chess\src\setup\`.

Blue Design: `packages/ui/src/Webcam.tsx`, `packages/ui/src/Tabs.tsx`, `packages/ui/src/catalog.ts`, `packages/three/src/Viewport3D.tsx`, `packages/three/src/Scene.tsx`, `packages/three/src/quality.ts`, `packages/charts/src/advisor.ts`, `packages/systems/src/assistant/`.

## Gaps for implement tasks

1. Webcam: "saved camera not found" state and a calibration overlay hook (Adjust corners). High.
2. Chess board component (2D board with pieces, clocks, last move highlight). High.
3. Move list and taken-pieces panel. Med.
4. World view: a 3D board with a floating panel. High, depends on the 3D base.
5. Boot error dialog: avoid blocking the whole screen on a non-fatal audio error. Med.
