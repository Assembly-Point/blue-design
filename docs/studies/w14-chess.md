# W14 study: Chess and chess-experience (performance window, 3D, audio, splash, mobile)

Read-only study. Sources: `C:\Users\demersa\Documents\GitHub\Chess` ("Chess XP") and `C:\Users\demersa\Documents\GitHub\chess-experience`. Both are vanilla TypeScript + Vite, not React. Dependencies (package.json): `three` ^0.187, `chess.js`, `@mediapipe/tasks-vision`, `vite` ^8. Sampled excerpts only; `dist/` ignored.

## 1) Inventory

| Feature | Path (key names) | Repo |
|---|---|---|
| Performance panel (KPIs, frame timeline, flamegraph, node table) | `src/ui/perfPanel.ts` `class PerfPanel`, `src/ui/perf.css` (`.perf-card`, `.kpi`, `.perf-zbar`, `.perf-table`, `.perf-tip`); `src/core/profiler` (`profiler`, `FrameRecord`, `FlameBox`, `View`, `toTrace`) | chess-experience (also present in Chess) |
| Perf controls | `PerfPanel` buttons: Pause/Resume, Clear, "Slowest frame", "Export trace" (Chrome trace JSON), "Set baseline" (per-node diff), "Node budget" ms input (saved via `patchPrefs({perfBudget})`), "Timings on nodes" checkbox | chess-experience |
| Flamegraph zoom/pan | `PerfPanel` `drag`, `zoomTo`, `go(to: View)`, `pick`, `hover`, `hits[]`; ARIA label on canvas (wheel zoom, drag pan, dbl-click reset) | chess-experience |
| Splash | `src/ui/splash.ts` `showSplash(host, fast)`, `firstRun()`, `fromHotReload()`, `splashAge()`, `dink()`, `winkingKnight()`; `SPLASH_MS = 3000`; CSS `.splash*`, `@keyframes splash-in/tilt/wink/spark/out` in `src/ui/theme.css` (Chess) | both |
| Splash audio | `dink()` creates its own `AudioContext`, two triangle oscillators (1760 Hz, 2349 Hz), closed after the splash | both |
| Audio engine | `src/scene/audio.ts` `class AudioEngine` (`start()`, `applyMix()`, `follow(SceneState)`, `play(CueAction)`, `thunder()`, `sting()`, `thud()`); buses ambience/sfx/music into master; noise beds rain/wind/fire via `BiquadFilter` | both |
| Mixer | `src/scene/mixer.ts` (`mixer.get()`, `mixer.subscribe`, `MixState` with `muted`, `master`, `sfx`, `ambience`, `music`) | both |
| 3D: software camera renderer (off main thread) | `src/sim/render.worker.ts` (`onmessage` -> `renderLuminance` / `applySensor`, per-camera luminance cache keyed by scene key, transfers `Uint8ClampedArray`); `src/sim/render3d` | chess-experience |
| 3D: hand/arm rig | `src/hand/rig.ts` (GLTFLoader, SkeletonUtils clone), `src/hand/kinematics.ts` (Three.js vectors/quaternions) | Chess |
| Tooltips | `src/ui/tooltip.ts` `class Tooltips`, `installTooltips()`, `SHOW_DELAY = 650`, `placeTip()`, `parseTip()`, preview support | chess-experience |
| Context menu | `src/ui/contextMenu.ts` `openContextMenu`, `searchItems`, `clampToViewport`, `registerContextMenu` | chess-experience |
| Theme system | `src/ui/appTheme.ts` (`APP_THEMES`, `MODES = dark|light|system`, `resolveMode`, `watchSystemScheme`); `src/ui/boardThemes.ts` (`BOARD_THEMES`) | chess-experience |
| Mobile join screen | `src/remote/landing.ts` `wantsJoinScreen()` (pointer:coarse AND min screen side <= 600), `mountJoinLanding()`, `SKIP_KEY`; `src/remote/remote.css` (`.rm-board` uses `52dvh`, `touch-action:manipulation`) | Chess |
| Mobile/responsive CSS | `src/style.css` `@media` queries at lines ~395, 410, 431, 436, 440 (min 2000px), 455, 576, 631, 671, 687, 787 (max 480px); `(hover:none)` rule for nodes; `prefers-reduced-motion` | chess-experience |
| Bot/knight icon | `src/ui/brandIcon.ts` `knightSvg(look)`, `src/ui/botIcon.ts` `botKnightSvg` | both |
| Assistant chat panel | `src/ui/assistantPanel.ts` `AssistantPanel`, `assistantTranscript.ts` `Transcript`, `assistantKeyBox.ts` `KeyBox` | chess-experience |

## 2) How the best ones work and why they are good

**Performance panel.** Pinned on one `.perf` root with KPI cards, a frame timeline canvas, a flamegraph and a sortable node table. Throttled redraw: `frame()` redraws at most every 250 ms (`now - this.lastDraw > 250`); the table skips rows while hovered (`this.table.matches(":hover")`) and at most every 600 ms. Good: it keeps the readout steady enough to read.

**Splash.** Single 3 s timeline: knight appears, tilts, winks (`dink` sound timed to the wink), then fades out. Any `pointerdown` or `keydown` skips it. `firstRun()` gates it with localStorage, and `fromHotReload()` stops Vite's HMR reload from replaying it. Build age is shown as "built X ago" via `splashAge()`. `prefers-reduced-motion` drops the knight animation to a single fade.

**Audio.** No sample files. Rain, wind and fire are looped filtered-noise beds whose gain follows `SceneState` with `setTargetAtTime` (smooth, no clicks). Mixer changes go through `applyMix()` with a 50 ms time constant. Thunder is two decaying burst filters; stings and thuds are one-shot oscillator envelopes.

**3D (render.worker).** Camera ray-casting runs in a Web Worker; it caches clean luminance per camera and recomputes only when the scene key changes, then transfers the pixel buffer back (zero copy). The main thread never blocks.

**Mobile join.** Instead of a responsive reflow, a phone (coarse pointer, short side <= 600 px) is sent to a join-code screen first, with an opt-out key. Board height uses `dvh`, and `touch-action:manipulation` avoids double-tap zoom.

## 3) Flaws and what to avoid

- **Splash knight is built by string replacement** (`winkingKnight`: `.replace('class="brand-knight" width="24"...')`, `.replace(/<\/svg>$/...)`). Silent no-op if `KNIGHT_SVG` changes. Also hard-codes eye coordinates (34.8, 21.4).
- **Splash audio before a gesture.** `new AudioContext()` plus `resume()` runs on page load; browsers may keep it suspended, so the dink can be silent. Errors are swallowed (`catch { ctx = null }`).
- **Splash skip is global.** `keydown` on window skips for any key, including Tab or modifier keys; no focus handling for screen readers (`role="presentation"`).
- **Splash timer and CSS are duplicated.** `SPLASH_MS` in TS must match the CSS `2.4s` + `.6s` in `theme.css`. Comment says so, but nothing enforces it.
- **Perf panel uses fragile DOM mutation.** Pause button swaps `.ic` via `outerHTML`; zoom buttons use `innerHTML` with SVG strings.
- **Perf panel is large** (~540+ lines in one class, many `private` fields). Split timeline, flamegraph and table before porting.
- **Mobile detection by screen size + coarse pointer** misclassifies tablets (short side > 600) and desktops with touch; the opt-out is stored in localStorage only.
- **Three.js is only partly used** (hand rig, kinematics). The camera renderer is a CPU ray-caster, not WebGL; do not assume GPU 3D.
- **Stale dark-only defaults.** `style.css` sets `color-scheme:dark` on `:root`; light mode is a separate theme file. Keep tokens in one source.

## 4) Design tokens seen

Chess-experience `src/style.css` (dark default):
- Colors: `--ink-0 #02060d`, `--ink-1 #060f1a`, `--ink-2 #0a1827`, `--ink-3 #102237`; `--line #2a4a6e`, `--line-hi #4a85bd`; `--text #f2f8ff`, `--text-dim #bdd1e8`; `--signal #4da3ff`, `--signal-hi #cce5ff`; `--amber #ffc65c`, `--orange #ff9f43`, `--ok #74f0b3`, `--bad #ff8585`; `--paper #e8edf3`, `--paper-ink #0a1827`.
- Fonts: `--font-ui: "Chakra Petch", system-ui`; `--font-mono: "IBM Plex Mono", ui-monospace`.
- Type scale: `--t-xs 12px`, `--t-sm 13px`, `--t-md 15px`, `--t-lg 20px`, `--t-xl 28px`, all multiplied by `--u`.
- Radii: `--radius 4px`; perf panel `--pr-sm 8px`, `--pr-md 10px`, `--pr-lg 14px`.
- Spacing in perf panel: gap 16px, card padding 18px 20px, KPI padding 16px 18px.
- Shadow: `0 14px 36px #000a`; halo: `linear-gradient(170deg,#0a2038fb,#07182bfb)`.

Chess `src/ui/theme.css` (multiple themes, radii 2-10px):
- Light: `--ink-0 #e9eff6`, `--signal #1769c2`, `--text #0c1b2c`; `--radius` varies 2px, 3px, 10px across theme blocks; system stack `-apple-system, "Segoe UI", Roboto`.
- Splash: `font-size 28px` name, `14px` version, `drop-shadow(0 8px 24px ...)`.

## 5) Port to React notes

- `<PerfPanel graph profiler />` props: `hooks: { reveal(id), setHeat(on), heatOn() }`. State: mode (`window|frame`), depth (0|1|99), sort key/direction, column widths, baseline `Map`, selected frame index, view `{a,w}`, focus path, paused. Store in Zustand; draw timeline/flame with `<canvas>` refs and a rAF hook throttled to 250 ms. Table: TanStack Table or plain sortable `<th>` (project rule: sort icons, keyboard focus).
- `<Splash fast onDone />`: props `buildTime`, `skipKeys`. State: `visible`. Effect: `setTimeout(3000)`, keydown/pointerdown listeners cleaned up. Move audio into a `useAudio()` hook. Use `firstRun()`/`fromHotReload()` as selectors reading localStorage/sessionStorage.
- `<Knight wink />` as an SVG component (do not string-replace).
- `AudioEngine` port: a `useAudioEngine()` hook returning `{ play(cue), follow(scene), applyMix(mix) }`; subscribe to `mixer` via Zustand; `start()` only on user gesture.
- `<JoinScreen onJoin onApp />`: uses `wantsJoinScreen()` as a pure function of `matchMedia` and screen size; opt-out flag in localStorage.
- Render worker: `useCameraWorker()` returns an `ImageBitmap` or `Uint8ClampedArray` per camera; key on scene hash.
- Tooltips: a headless `useTooltip(ref, tip)` with 650 ms delay; `placeTip` is pure and testable.

## 6) Variants worth offering

1. **Splash: knight wink (current)** vs **plain wordmark fade** (no sound, no knight).
2. **Perf panel: full flamegraph** vs **compact KPI strip + table only** (for phones).
3. **Audio: synthesized beds (current)** vs **silent by default with a visible mixer**.
4. **Mobile entry: join-code screen (current)** vs **responsive layout with no gate**.
5. **Theme: dark-first with light mode (current, `dark|light|system`)** vs **single theme with `prefers-color-scheme` only**.

Files read (no edits): `chess-experience/src/ui/splash.ts`, `chess-experience/src/ui/perfPanel.ts` (1-120), `chess-experience/src/ui/perf.css`, `chess-experience/src/style.css` (token block), `chess-experience/src/scene/audio.ts`, `chess-experience/src/sim/render.worker.ts`, `Chess/src/scene/audio.ts` (1-60), `Chess/src/ui/theme.css` (grep), `Chess/src/remote/landing.ts` (grep), `Chess/src/hand/rig.ts` (grep), both `package.json` (grep).
