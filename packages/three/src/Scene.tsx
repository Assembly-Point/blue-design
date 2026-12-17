import { Canvas } from '@react-three/fiber';
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { useInView, useQuality, useReducedMotion, useSceneTokens } from './hooks';
import type { QualitySettings, QualityTier } from './quality';
import { StatsOverlay, StatsProbe, useStatsState } from './stats';
import type { SceneTokens } from './tokens';

export interface SceneEnv {
  tokens: SceneTokens;
  quality: QualitySettings;
  reducedMotion: boolean;
  /** False while offscreen: animate nothing. */
  active: boolean;
}

const EnvCtx = createContext<SceneEnv | null>(null);

/** Token, quality and motion state for the scene a component lives in. */
export function useSceneEnv(): SceneEnv {
  const v = useContext(EnvCtx);
  if (!v) throw new Error('useSceneEnv must be used inside <Scene>');
  return v;
}

/** Token-driven light rig: hemisphere sky from fg/panel, key light, accent rim. */
export function SceneLights() {
  const { tokens, quality } = useSceneEnv();
  return (
    <>
      <hemisphereLight args={[tokens.fg, tokens.panel, tokens.dark ? 0.55 : 0.8]} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={tokens.dark ? 1.1 : 1.4}
        castShadow={quality.shadows}
      />
      <pointLight position={[-4, 2, -3]} color={tokens.acc} intensity={tokens.dark ? 18 : 8} />
    </>
  );
}

export interface SceneProps {
  children: ReactNode;
  /** 'auto' probes the GPU once. */
  quality?: QualityTier | 'auto';
  camera?: { position: [number, number, number]; fov?: number };
  /** Stay transparent over the page instead of drawing the --apds-bg colour. */
  transparent?: boolean;
  /** Show the fps and draw-call overlay. */
  stats?: boolean;
  /** Text for assistive tech. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  lights?: boolean;
}

/**
 * The canvas wrapper every APDS 3D piece uses: quality tier, reduced motion, offscreen pause,
 * context-lost recovery, token-driven lighting. Fills its parent (give the parent a height).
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
}: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const tokens = useSceneTokens();
  const quality = useQuality(qualitySetting);
  const reducedMotion = useReducedMotion();
  const inView = useInView(host);
  const [generation, setGeneration] = useState(0);
  const [lost, setLost] = useState(false);
  const [perf, setPerf] = useStatsState();

  const onCreated = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    const el = gl.domElement;
    el.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      setLost(true);
    });
    el.addEventListener('webglcontextrestored', () => {
      setLost(false);
      setGeneration((g) => g + 1); // remount so every GPU resource is rebuilt
    });
  }, []);

  const env: SceneEnv = { tokens, quality, reducedMotion, active: inView && !lost };

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 160, ...style }}
    >
      <Canvas
        key={`${generation}-${quality.tier}`}
        frameloop={env.active ? 'always' : 'never'}
        dpr={quality.dpr}
        shadows={quality.shadows}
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
          {lights && <SceneLights />}
          {children}
          {stats && <StatsProbe onStats={setPerf} />}
        </EnvCtx.Provider>
      </Canvas>
      {stats && <StatsOverlay stats={perf} />}
      {lost && (
        <div
          role="status"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            color: 'var(--apds-mute, #8b949e)',
            font: '13px system-ui, sans-serif',
          }}
        >
          Restoring the 3D view
        </div>
      )}
    </div>
  );
}
