# W13: Hexalt-1 study (3D visuals, quality, experimental switch, credits, audio, splash)

Scope: `C:\Users\demersa\Documents\GitHub\Hexalt-1` only. Read-only. Ignores `Hexalt-1\Hexalt-1\` (nested duplicate) and worktree copies. Only facts seen in files below. Not run in a browser.

## 1) Inventory

| Feature | File | Key names |
|---|---|---|
| Graphics quality panel | `src/components/sim/play-graphics-settings.tsx` | `PlayGraphicsSettings`, presets `auto/low/medium/high`, toggles `auto/on/off`, motion `full/reduced/off`, status line (reason, AA, shadows) |
| Graphics prefs store | `src/lib/play-graphics-prefs.ts` | `PLAY_GRAPHICS_STORAGE_KEY = "hexalt.play.graphics.v1"`, `DEFAULT_PLAY_GRAPHICS`, `resolvePlayGl`, `PLAY_GRAPHICS_RESOLUTIONS [0,0.5,0.75,1,1.5,2]`, `PLAY_GRAPHICS_FPS_CAPS [0,30,60,120,144]` |
| GPU tier probe | `src/lib/play-gl-quality.ts` | `PlayGlQuality`, `CONSERVATIVE`, `MID`, `BEEFY`, `PLAY_GL_PRESETS`, `BEEFY_GPU` and `WEAK_GPU` regexes, `choosePlayGlQuality`, `getPlayGlQuality` |
| Graphics prefs hook | `src/components/sim/use-play-graphics-prefs.ts` | `usePlayGraphicsPrefs` |
| 3D canvas | `src/components/sim/play-webgl-canvas.tsx` | `PlayWebglCanvas`, `PlayWebglBoundary` (catches WebGL/context loss), `initialPlayCamera` (fov 42, far 6000) |
| 3D board | `src/components/sim/HexBoard3D.tsx`, `play-reactor.tsx`, `play-boat.tsx`, `play-cooling-tower.tsx` | board and scene meshes |
| Quality helpers | `src/components/sim/play-frame-limiter`, `play-shadow-sync`, `play-anim-quality-sync`, `play-render-debug-stats.tsx`, `PerformancePanel.tsx` | frame cap, shadows, debug stats |
| Experimental switch | `src/lib/feature-flags/registry.ts` | `FEATURE_REGISTRY`, `FeatureStage = stable/beta/experimental/internal`, `featuresByStage`, `featureForPath`, `STAGE_LABEL`. Rows: `kiosk` (stable, default on), `play` (experimental, default off, routes `/play /simulate /join`), `builder` (experimental), `train` (beta) |
| Flags store and hook | `src/lib/site-feature-flags`, `src/components/layout/use-site-feature-flags.ts` | `useSiteFeatureFlags` (useSyncExternalStore) |
| Settings page | `src/components/settings/settings-page.tsx` | uses `useSiteFeatureFlags` (line 6, 75); `Switch` rows for trails, acrylic ocean, player color, win odds, cozy |
| Credits roll | `src/components/credits/CreditsRoll.tsx` | `CreditsRoll`, `AUTO_SCROLL_PX_PER_SEC = 22`, `USER_SCROLL_PAUSE_MS = 4200`, `END_TO_CAROUSEL_DELAY_MS = 1800`, `END_PX_SLACK = 64`, playtester invite via `endpaperContent === "testers"` |
| Credits carousel | `src/components/credits/CreditsCarousel.tsx` | `CreditsCarousel`, `AUTO_ADVANCE_MS = 5600`, touch swipe, pause on interaction, `CREDITS_PHOTO_META` |
| Credits pieces | `CreditsLogoLine.tsx`, `PlaytesterInviteSlip.tsx`, `emphasize-play-url.tsx` | logo line, invite slip, URL emphasis |
| Credits styles | `src/app/credits.css` | pills and cards, radii 999px and 0.65rem |
| Music volume | `src/lib/music/play-music-volume.ts` | `PLAY_MUSIC_VOLUME_LEVELS = mute/quiet/normal`, `PLAY_MUSIC_VOLUME_GAIN` (0 / 0.08 / 0.28), `PLAY_MUSIC_VOLUME_STORAGE_KEY = "hexalt.play-music-volume"`, `cyclePlayMusicVolume`, `subscribePlayMusicVolume`, `hydratePlayMusicVolume` |
| Music button | `src/components/sim/play-music-volume-button.tsx` | `PlayMusicVolumeButton`, `MusicVolumeIcon` (quiet = 55% opacity, mute = diagonal bar) |
| SFX | `src/components/sim/PlaySfx.tsx`, `PlayMusic.tsx` | separate from music volume (per comment in play-music-volume.ts) |
| Kiosk splash | `src/components/kiosk/kiosk-splash.tsx`, `kiosk-splash.css` | `KioskSplash`, `KIOSK_SPLASH_HOLD_MS = 1400`, `KIOSK_SPLASH_FADE_MS = 900`, phases `hold/fading/gone` |
| Play intro and ocean splashes | `src/components/sim/play-intro-splash.tsx`, `play-ocean-splash.tsx`, `play-ocean-sink.tsx`, `play-shader-reveal.tsx` | in-game splash variants (not opened in depth) |
| Booklet experimental flags | `src/lib/booklet-experimental.ts`, `src/components/print/ExperimentalPanelView.tsx` | `subscribeBookletExperimentalFlags`, `getBookletExperimentalFlagsSnapshot` |

## 2) How the best ones work, and why they are good

- **Graphics quality (`play-graphics-settings.tsx`)**: a preset segmented control (auto/low/medium/high) with a live status line (`reason · AA on/off · shadows on/off`), a Reset button disabled while prefs equal defaults, and per-item auto/on/off overrides. Auto shows the probed tier in its label. Good: the user sees what the auto choice resolved to.
- **GPU probe (`play-gl-quality.ts`)**: pure `choosePlayGlQuality(input)` picks CONSERVATIVE, MID or BEEFY from renderer string regexes, deviceMemory, hardwareConcurrency and devicePixelRatio. Testable with no WebGL context. Good: separation of pure logic from the browser.
- **Kiosk splash (`kiosk-splash.tsx`)**: a two-timer state machine (hold, then fade, then unmount) with `aria-hidden`, and `pointer-events: none` while fading so it never blocks a tap. CSS `prefers-reduced-motion` removes the transition and the logo animation. Good: it unmounts itself, so it costs nothing afterwards.
- **Credits roll to carousel (`CreditsRoll.tsx`)**: auto-scroll at 22 px/s, a 4.2 s pause after user scroll, and an end-of-roll detector (`END_PX_SLACK`) that hands off to `CreditsCarousel` after 1.8 s. Good: the viewer can take over at any time and the transition is automatic.
- **Music volume (`play-music-volume.ts`)**: a three-step cycle (mute, quiet, normal) with a pub/sub listener set and localStorage hydrate. Icon-only button with aria-label and title. Good: one tap, no sheet.

## 3) Flaws and what to avoid

- `PlayGraphicsSettings` derives the auto label from `active.dpr[1]` thresholds (>=2 high, >=1.5 medium, else low). That is a mapping of the DPR clamp, not a measured frame-rate test. The label can say "high" on a slow GPU that the probe marked BEEFY on regex alone.
- `PlayWebglBoundary` returns `null` on a lost context. The user sees a blank area unless `onLost` shows something. Check the copy before copying this pattern.
- `kiosk-splash.tsx` keeps its 1400 ms hold and 900 ms timers even with reduced motion on. Only the CSS animation is removed. Fine for a brief logo, but it is not a skip.
- `play-music-volume.ts` cycles with no slider. There is no real mixer (no separate music/SFX sliders in what was read). Do not call it a "mixer" in the port.
- `CreditsRoll` and `CreditsCarousel` both use `prefers-reduced-motion` checks and `requestAnimationFrame` loops. Keep one loop per view.
- Radii are mixed: `999px`, `0.65rem`, `0.4rem`, `0.5rem`, `6px` (diy.css), `2px` (diy blueprint). Pick one scale for the port.
- A nested `Hexalt-1\Hexalt-1\src\...` path appears in search results (e.g. `play-webgl-canvas.tsx`). Not checked for duplication; do not port from it without confirming it is the live copy.

## 4) Design tokens seen

- Colors: CSS variables `var(--background)`, `var(--foreground)` (kiosk-splash.css). Tailwind classes `text-muted-foreground` and `divide-border/40` (settings-page). No hex palette was read in this pass.
- Fonts: `--font-sans: var(--font-ui)` (`src/app/globals.css`), `ui-sans-serif, system-ui, sans-serif` (`board-fab.css`), `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` (`diy.css`).
- Radii: 999px (pills), 0.65rem (cards in credits.css), 0.5rem, 0.4rem, 6px (diy), 2px (blueprint).
- Z-index: 1000 for the kiosk splash.
- Motion timings: 700 ms logo-in, 900 ms fade, 1400 ms hold, 5600 ms carousel advance, 4200 ms user-scroll pause.
- Spacing: the settings panel uses `space-y-3`, `gap-3`, `divide-y divide-border/40`.

## 5) Port to React notes

- `PlayGraphicsSettings`: props none. State: `usePlayGraphicsPrefs()` (prefs), `usePlayCozy()`, `usePlayWinOddsPref()`, `useSyncExternalStore(subscribePlayAnimMotion, getPlayAnimMotion)`. Needs `getPlayGlQuality()` and `resolvePlayGl(quality, prefs)`. Store: Zustand or a small external store with a localStorage key.
- `choosePlayGlQuality(input)`: pure function, port as is. Inputs: `renderer`, `deviceMemory`, `hardwareConcurrency`, `devicePixelRatio`.
- `KioskSplash({ fade?: boolean })`: state `"hold" | "fading" | "gone"`, two `setTimeout`s in `useEffect`. Needs `LogoMark` and locale.
- `CreditsRoll()`: refs for scroll root, content, rAF id, last frame, user-pause deadline. State: `atEnd`, `phase: "roll" | "carousel"`, `reduceMotion`. Needs `CREDITS_SECTIONS` and `creditsSectionLines`.
- `CreditsCarousel()`: state `index`, `paused`, `progress`. Props none. Needs photo meta list and captions.
- `PlayMusicVolumeButton()`: state `level`. Needs `cyclePlayMusicVolume`, `subscribePlayMusicVolume`, `hydratePlayMusicVolume`. Render an icon with `opacity` and a diagonal line for mute.
- Feature switch: `FEATURE_REGISTRY` as a const array, `useSiteFeatureFlags()` returns the flags, `STAGE_LABEL[stage]` for the badge. Settings row per flag with a `Switch`.

## 6) Variants worth offering (owner to veto)

1. **Stage-badged feature switch**: each flag row shows a stage pill (stable, beta, experimental) from `STAGE_LABEL`, and a warning line only for experimental.
2. **Probe-reason quality ladder**: keep the presets, but show the probe reason ("beefy: discrete GPU") next to the auto label instead of only the DPR-derived tier.
3. **Kiosk splash with skip**: same two-phase fade, plus a tap or key to dismiss at any time, and a reduced-motion path that shortens the hold.
4. **Credits scroll-then-carousel (one-way)**: the roll ends on the carousel with no return, or the carousel auto-plays only after the roll is read.
5. **Three-step volume as a slider**: replace the mute, quiet, normal cycle with a continuous slider over the same gain map (0, 0.08, 0.28), keeping the icon states.
