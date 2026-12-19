/**
 * Scene.tsx: the 3D canvas every Blue Design 3D view is built on.
 *
 * Where it lives: packages/three, the entry point most apps use. Hero visuals, viewers and demos
 * all render a Scene and place their objects inside it.
 *
 * What it gives you: <Scene> wraps react-three-fiber's Canvas and does the setup for you: it picks
 * a quality tier for the device (useQuality, with the person's overrides), passes the scene tokens,
 * quality and reduced-motion flag to children through EnvCtx, adds the lights (SceneLights, from
 * Lighting.tsx) and the post-processing chain (Effects.tsx) when the tier needs it, and pauses
 * rendering while the canvas is off screen. QualityToast is mounted here too.
 *
 * Worth knowing: children read their settings with useSceneEnv(), not props, so a new component
 * gets the theme and the quality for free. Re-exports useSceneEnv for that reason.
 */
import { useReducedMotion } from '@blue-design/ui';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { DisplayLayerApplier } from './applyLayers';
import { useT } from './catalog';
import { DisplayLayerBar } from './DisplayLayerBar';
import {
  type DisplayLayers,
  effectiveAo,
  toggleLayer as flipLayer,
  type LayerKey,
} from './displayLayers';
import { Effects, needsComposer } from './Effects';
import { EnvCtx, type SceneEnv, useSceneEnv } from './env';
import { useInView, useQuality, useSceneTokens } from './hooks';
import { Lighting } from './Lighting';
import { QualityToast } from './QualityPanel';
import type { QualityTier } from './quality';
import { ADVISOR_START, advise } from './qualityPrefs';
import { applyAutoDowngrade, useQualityState } from './qualityStore';
import { StatsOverlay, StatsProbe, useStatsState } from './stats';
import { useDisplayLayers } from './useDisplayLayers';

export type { SceneEnv };
export { useSceneEnv };
/** Kept for older imports: the light rig is now <Lighting>. */
export const SceneLights = Lighting;

/** Material programs keep their shadow chunks, so a shadow on/off flip needs one recompile (Hexalt lesson). */
function ShadowSync({ enabled }: { enabled: boolean }) {
  const scene = useThree((s) => s.scene);
  const first = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `enabled` is the trigger, not a value read inside
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scene.traverse((obj) => {
      const mat = (obj as { material?: unknown }).material as
        | { needsUpdate: boolean }
        | { needsUpdate: boolean }[]
        | undefined;
      if (!mat) return;
      for (const m of Array.isArray(mat) ? mat : [mat]) m.needsUpdate = true;
    });
  }, [enabled, scene]);
  return null;
}

/** Chess-style advisor: if frames stay slow for 4 s, drop one tier (the toast offers Undo). */
function FpsAdvisor({ tier, active }: { tier: QualityTier; active: boolean }) {
  const state = useRef({ ...ADVISOR_START });
  const smooth = useRef(16);
  const born = useRef(performance.now());
  useFrame((_, dt) => {
    const now = performance.now();
    // Skip shader compilation at start and long pauses (tab switches).
    if (!active || now - born.current < 3000 || dt > 0.25) return;
    smooth.current += (dt * 1000 - smooth.current) * 0.1;
    const out = advise(state.current, smooth.current, now, tier);
    state.current = out.state;
    if (out.step) applyAutoDowngrade(tier);
  });
  return null;
}

export interface SceneProps {
  children: ReactNode;
  /** 'auto' follows the GPU probe, the player's Quality panel and the fps advisor. A tier is fixed. */
  quality?: QualityTier | 'auto';
  camera?: { position: [number, number, number]; fov?: number };
  /** Stay transparent over the page instead of drawing the --ap-bg colour (no post effects). */
  transparent?: boolean;
  /** Show the fps and draw-call overlay. */
  stats?: boolean;
  /** Text for assistive tech. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Use the built-in <Lighting> rig. */
  lights?: boolean;
  /** Show the 3D display layer buttons (textures, X-ray, wireframe, scene, lights, shadows, AO). */
  displayLayers?: boolean;
  /** Controlled display layers. Without it the scene keeps its own state. */
  layers?: DisplayLayers;
  onLayersChange?: (next: DisplayLayers) => void;
}

/**
 * The canvas wrapper every Blue Design 3D piece uses: quality tier, shadows, post effects (AO, SMAA, bloom),
 * reduced motion, offscreen pause, context-lost recovery, token-driven lighting.
 * Fills its parent (give the parent a height).
 */
export function Scene({
  children,
  quality: qualitySetting = 'auto',
  camera = { position: [0, 2, 6], fov: 45 },
  transparent = false,
  stats = false,
  label = '3D view',
  className,
  style,
  lights = true,
  displayLayers = false,
  layers,
  onLayersChange,
}: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const tokens = useSceneTokens();
  const quality = useQuality(qualitySetting);
  const [ownLayers, , setOwnLayers] = useDisplayLayers();
  const layerState = layers ?? ownLayers;
  const setLayerState = onLayersChange ?? setOwnLayers;
  const toggleLayerKey = (key: LayerKey) => setLayerState(flipLayer(layerState, key));
  // AO is a post pass: the quality tier decides whether the chain exists, the layer decides whether it draws.
  const effQuality = { ...quality, ao: effectiveAo(layerState, quality.ao) };
  const { prefs } = useQualityState();
  const reducedMotion = useReducedMotion();
  const inView = useInView(host);
  const [generation, setGeneration] = useState(0);
  const [lost, setLost] = useState(false);
  const t = useT();
  const [perf, setPerf] = useStatsState();

  const onCreated = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    const el = gl.domElement;
    el.addEventListener('webglcontextlost', (ev) => {
      // A quality change remounts the canvas and R3F then force-loses the old, detached context:
      // not a real GPU loss (same lesson as Hexalt's graphics panel).
      if (!el.isConnected) return;
      ev.preventDefault();
      setLost(true);
    });
    el.addEventListener('webglcontextrestored', () => {
      setLost(false);
      setGeneration((g) => g + 1); // remount so every GPU resource is rebuilt
    });
  }, []);

  const active = inView && !lost;
  const env: SceneEnv = { tokens, quality, reducedMotion, active };
  const post = !transparent && needsComposer(effQuality);
  const auto = qualitySetting === 'auto';
  // An explicit preset is the player's choice: the advisor only steps in while the preset is Auto.
  const advisor = auto && prefs.preset === 'auto';

  return (
    <div
      ref={host}
      role="group"
      aria-label={label}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 160, ...style }}
    >
      <Canvas
        // MSAA and power preference are context attributes: only they force a remount.
        key={`${generation}-${quality.antialias}-${quality.powerPreference}`}
        frameloop={active ? 'always' : 'never'}
        dpr={quality.dpr}
        shadows={quality.shadows ? 'percentage' : false}
        camera={camera}
        gl={{
          antialias: quality.antialias,
          powerPreference: quality.powerPreference,
          alpha: transparent,
        }}
        onCreated={onCreated}
      >
        <EnvCtx.Provider value={env}>
          {!transparent && <color attach="background" args={[tokens.bg]} />}
          {lights && <Lighting />}
          {children}
          <DisplayLayerApplier layers={layerState} shadowsAllowed={quality.shadows} />
          <ShadowSync enabled={quality.shadows} />
          {post && <Effects quality={effQuality} exposure={tokens.dark ? 1 : 0.9} />}
          {advisor && <FpsAdvisor tier={quality.tier} active={active} />}
          {stats && <StatsProbe onStats={setPerf} />}
        </EnvCtx.Provider>
      </Canvas>
      {stats && <StatsOverlay stats={perf} />}
      {displayLayers && (
        <div
          style={{
            position: 'absolute',
            right: 8,
            bottom: 8,
            zIndex: 2,
            maxWidth: 'calc(100% - 16px)',
          }}
        >
          <DisplayLayerBar
            layers={layerState}
            onToggle={toggleLayerKey}
            unavailable={{ ao: !quality.ao, shadows: !quality.shadows }}
          />
        </div>
      )}
      {auto && <QualityToast />}
      {lost && (
        <div
          role="status"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            color: 'var(--ap-text-muted)',
            font: '13px system-ui, sans-serif',
          }}
        >
          {t('Three.Scene.Restoring.Loading')}
        </div>
      )}
    </div>
  );
}
