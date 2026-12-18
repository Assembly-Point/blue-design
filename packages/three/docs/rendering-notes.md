# Rendering notes: what Cards, Hexalt and Chess really do

Read from the real code on 2026-12-17 (read only). Paths are relative to `Documents\GitHub`.

## Cards (`Cards/src/preview3d/scene.ts`, `Cards/src/manufacture/anim/StepAnimation.tsx`)

- Plain three.js, no React Three Fiber, no postprocessing, no shadows, no AO, no environment map.
- `new WebGLRenderer({ antialias: true, alpha: true })` (hardware MSAA), `setPixelRatio(Math.min(devicePixelRatio, 2))` (scene.ts:97-98). StepAnimation uses the raw devicePixelRatio.
- Lighting is two lights: `AmbientLight(0xffffff, 0.9)` plus one `DirectionalLight(0xffffff, 1.4)` at (300, 600, 900) (scene.ts:101-103).
- Materials are `MeshStandardMaterial` with flat colours and page textures (`roughness: 0.9` for card edges). No tone mapping set (three default: none), no anisotropy.
- Lesson: Cards is "soft and bright, cheap": MSAA + 2x DPR cap + ambient-heavy lighting. We keep that as the `low`/`medium` look.

## Hexalt (`Hexalt-1/src`)

- R3F canvas, `components/sim/play-webgl-canvas.tsx`: `gl={{ antialias, alpha: false, stencil: false, powerPreference }}`, `dpr` clamp from the quality tier, `shadows={{ enabled, type: PCFShadowMap }}`. The canvas is remounted by `key` when antialias or power preference changes, because context attributes are fixed at creation (lines ~140-160). `gl.debug.checkShaderErrors` only in dev.
- Quality tiers, `lib/play-gl-quality.ts`: three tiers (conservative: no MSAA, dpr [1,1], default power; mid: MSAA, dpr [1,1.5]; beefy: MSAA, dpr [1,2]). Probe = `WEBGL_debug_renderer_info` renderer string (regex for beefy: GeForce/RTX/Radeon/Apple M/Arc...; weak: Intel HD/UHD/Iris, SwiftShader, llvmpipe), plus `deviceMemory >= 8` or `hardwareConcurrency >= 8`; iOS is always conservative. The probe context is released at once (`WEBGL_lose_context`). `playIblEnabled(reason)` turns image-based lighting off for ios, conservative and weak GPUs.
- Player overrides, `lib/play-graphics-prefs.ts` + `components/sim/play-graphics-settings.tsx`: prefs object `{ preset: auto|low|medium|high, shadows: auto|on|off, antialias: auto|on|off, resolution (dpr cap), motion, fpsCap }`, normalised on read (unknown values fall back to defaults), stored in localStorage, exposed through `useSyncExternalStore` listeners. `resolvePlayGl(probed, prefs)` is a pure merge: "auto" keeps the probe, anything else wins, iOS clamps stay (no MSAA, dpr 1) even when the player picks High. The settings panel shows "Auto · <what auto picked>" on each row.
- Shadows, `HexBoard3D.tsx:4226-4241`: one `directionalLight` at (8,14,6), intensity 1.25, `castShadow`, map 512x512, `shadow-bias -0.0002`, `shadow-normalBias 0.04`, `shadow-radius 2`, orthographic frustum +-18 (near 1, far 48). `PCFShadowMap`. `components/sim/play-shadow-sync.tsx`: when shadows flip, every material gets `needsUpdate = true` because compiled programs keep their shadow chunks.
- Environment, `components/ControlRoomEnvironment.tsx`: an LDR equirect JPEG (`/env/control-room.jpg`) loaded with `useTexture`, `colorSpace = SRGBColorSpace`, `PMREMGenerator.fromEquirectangular`, assigned to `scene.environment` with `environmentIntensity 2.1` and a rotation; disposed on cleanup. Plus `ambientLight 0.58`. Note in the file: drei `Environment files={jpg}` uses the gain-map HDR loader, so an LDR jpg made IBL almost black; they load it themselves.
- Textures: canvas generated, `CanvasTexture`, `colorSpace = SRGBColorSpace`, `anisotropy = 8` (HexBoard3D.tsx:1756) or 4 for roughness noise; `components/print/rules-diagrams/acrylic-roughness-noise.ts` builds a seeded 256px canvas of blotches and scratches as a roughness map, `RepeatWrapping`, cached once.
- Not used anywhere: EffectComposer, SSAO/N8AO/GTAO, SMAA/FXAA, explicit tone mapping. Hexalt gets depth from shadows + IBL + PBR materials only.

## Chess (`Chess/src/core/perfAdvisor.ts`)

- Pure `suggestions(sample)` ranks fixes by milliseconds saved; `PerfAdvisor` only speaks after the page is slow for `SUSTAIN_MS` (4000, frame over 24 ms), at most once per `GAP_MS` (45000). Fixes marked `auto` are applied by the app, which then shows a toast with Undo.

## What Blue Design adds on top (nobody else has it)

- Ambient occlusion and SMAA need a post-processing chain; we use the `three/examples/jsm/postprocessing` passes that ship with three (`GTAOPass`, `SMAAPass`, `UnrealBloomPass`, `OutputPass`), so no new dependency. Neither Cards nor Hexalt ships a library for it.
- Tone mapping (ACES) and sRGB output are set explicitly per scene.
- Environment lighting is generated at runtime (drei `Environment` with `Lightformer` panels, no file, no network), so it follows the `--ap-*` tokens.
- Four tiers (low, medium, high, ultra) in one table; auto = probe, then a Chess-style fps advisor steps down with Undo.
