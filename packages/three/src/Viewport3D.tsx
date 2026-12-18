/**
 * Viewport3D.tsx: an interactive 3D viewer where a person can orbit, zoom and fit a model.
 *
 * Where it lives: packages/three. It is the "3D panel" used by the wiki and by apps that show a
 * model next to their controls. It is a Scene with the camera controls already set up.
 *
 * What it gives you: <Viewport3D> adds OrbitControls (drag to orbit, wheel to zoom), drei Bounds so
 * the view fits the contents on load, an optional ground grid, and a GizmoHelper view cube in the
 * corner that snaps the camera to a side. Every prop of Scene is accepted except children.
 *
 * Worth knowing: the grid and the view cube are visual aids, switch them off for a clean product
 * screen. The viewer keeps the default Scene behaviour, so it also pauses off screen.
 */
import {
  Bounds,
  GizmoHelper,
  GizmoViewcube,
  Grid,
  OrbitControls,
  useBounds,
} from '@react-three/drei';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useT } from './catalog';
import { QualityPanel } from './QualityPanel';
import { Scene, type SceneProps, useSceneEnv } from './Scene';
import { StudioFloor, type StudioFloorProps } from './StudioFloor';

type FitFn = () => void;

/** Registers the Bounds fit function so the DOM toolbar and the F key can call it. */
function FitBridge({ register }: { register: (fn: FitFn) => void }) {
  const bounds = useBounds();
  useEffect(() => {
    register(() => bounds.refresh().clip().fit());
  }, [bounds, register]);
  return null;
}

function Furniture({ grid }: { grid: boolean }) {
  const { tokens, quality } = useSceneEnv();
  return (
    <group userData={{ apdsKeep: true }}>
      {grid && (
        <Grid
          args={[20, 20]}
          cellSize={0.5}
          sectionSize={2.5}
          cellColor={tokens.line}
          sectionColor={tokens.mute}
          fadeDistance={quality.tier === 'low' ? 14 : 24}
          fadeStrength={1.5}
          infiniteGrid
        />
      )}
      <GizmoHelper alignment="top-right" margin={[56, 56]}>
        <GizmoViewcube
          color={tokens.panel}
          textColor={tokens.fg}
          strokeColor={tokens.line}
          hoverColor={tokens.acc}
          opacity={1}
        />
      </GizmoHelper>
    </group>
  );
}

export interface Viewport3DProps extends Omit<SceneProps, 'children'> {
  children: ReactNode;
  /** Show the ground grid. */
  grid?: boolean;
  /** Show the Fit / Grid toolbar. */
  toolbar?: boolean;
  /** Show the Quality panel (auto, presets and per-key overrides). */
  qualityPanel?: boolean;
  /** A textured studio floor under the content. Kept out of the fit-to-content bounds. */
  floor?: StudioFloorProps;
  height?: number | string;
  /** Room around the content when it fits to the view: above 1 leaves air, below 1 crops tight (default 1.3). */
  fitMargin?: number;
}

/**
 * A 3D viewport frame: orbit, pan and zoom, a view cube, a grid, and fit-to-content
 * (toolbar button or the F key).
 */
export function Viewport3D({
  children,
  grid: gridProp = true,
  toolbar = true,
  qualityPanel = true,
  floor,
  height = 360,
  fitMargin = 1.3,
  ...scene
}: Viewport3DProps) {
  const t = useT();
  const fit = useRef<FitFn | null>(null);
  const [grid, setGrid] = useState(gridProp);
  const register = useCallback((fn: FitFn) => {
    fit.current = fn;
  }, []);
  const doFit = () => fit.current?.();

  return (
    <div
      role="application"
      aria-label={t('Three.Viewport.Label')}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: application role hosts keyboard shortcuts
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'f' || e.key === 'F') doFit();
        if (e.key === 'g' || e.key === 'G') setGrid((g) => !g);
      }}
      style={{
        position: 'relative',
        height,
        border: '1px solid var(--ap-border)',
        borderRadius: 'var(--ap-radius-md)',
        overflow: 'hidden',
      }}
    >
      <Scene {...scene}>
        <Bounds fit clip observe margin={fitMargin}>
          <FitBridge register={register} />
          {children}
        </Bounds>
        {floor && <StudioFloor {...floor} />}
        <Furniture grid={grid} />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.1}
          minDistance={1.5}
          maxDistance={40}
        />
      </Scene>
      {qualityPanel && scene.quality === undefined && <QualityPanel />}
      {toolbar && (
        <div style={{ position: 'absolute', left: 8, bottom: 8, display: 'flex', gap: 6 }}>
          <ToolButton label={t('Three.Viewport.Fit.Label')} onClick={doFit}>
            {t('Three.Viewport.Fit.Action')}
          </ToolButton>
          <ToolButton
            label={t('Three.Viewport.Grid.Label')}
            pressed={grid}
            onClick={() => setGrid((g) => !g)}
          >
            {t('Three.Viewport.Grid.Action')}
          </ToolButton>
        </div>
      )}
    </div>
  );
}

function ToolButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      style={{
        padding: '4px 10px',
        font: '12px system-ui, sans-serif',
        color: pressed ? 'var(--ap-accent-text)' : 'var(--ap-text)',
        background: pressed ? 'var(--ap-accent-solid)' : 'var(--ap-surface)',
        border: '1px solid var(--ap-border)',
        borderRadius: 'var(--ap-radius-sm)',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
