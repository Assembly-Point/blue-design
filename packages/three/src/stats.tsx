/**
 * stats.tsx: the performance numbers (frames per second, frame time, draw calls) for a 3D scene.
 *
 * Where it lives: packages/three. The perf panel of the apps and the demo pages show these numbers, so
 * a person (or a developer) can see whether a scene runs smoothly on this device.
 *
 * What it gives you: StatsProbe sits inside the Canvas and measures every frame. usePerfStats(onStats)
 * sends the averaged result out, and foldFrames() turns a list of frame times into fps and ms. StatsOverlay
 * draws the numbers on screen. EMPTY_STATS is the value shown before the first measurement.
 *
 * Worth knowing: the numbers are averages over recent frames, so they settle after a second or two. The
 * math in foldFrames is tested in stats.test.ts.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';

export interface PerfStats {
  fps: number;
  /** Average frame time in ms. */
  ms: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export const EMPTY_STATS: PerfStats = {
  fps: 0,
  ms: 0,
  calls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
};

/** Rolling fps from frame deltas. Pure so it can be tested. */
export function foldFrames(deltas: number[]): { fps: number; ms: number } {
  if (deltas.length === 0) return { fps: 0, ms: 0 };
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  return { fps: avg > 0 ? Math.round(1 / avg) : 0, ms: Math.round(avg * 1000 * 10) / 10 };
}

/** Inside <Canvas>: samples renderer.info twice a second and reports through `onStats`. */
export function usePerfStats(onStats: (s: PerfStats) => void, enabled = true): void {
  const deltas = useRef<number[]>([]);
  const last = useRef(0);
  const cb = useRef(onStats);
  cb.current = onStats;
  useFrame(({ gl, clock }, delta) => {
    if (!enabled) return;
    deltas.current.push(delta);
    if (deltas.current.length > 120) deltas.current.shift();
    if (clock.elapsedTime - last.current < 0.5) return;
    last.current = clock.elapsedTime;
    const { render, memory } = gl.info;
    cb.current({
      ...foldFrames(deltas.current),
      calls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
    });
  });
}

/** Mount inside <Canvas>; forwards stats to the DOM overlay via a callback. */
export function StatsProbe({ onStats }: { onStats: (s: PerfStats) => void }) {
  usePerfStats(onStats);
  return null;
}

/** DOM overlay. Render outside the canvas and feed it with StatsProbe. */
export function StatsOverlay({ stats }: { stats: PerfStats }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 8,
        left: 8,
        padding: '4px 8px',
        font: '11px/1.4 ui-monospace, monospace',
        color: 'var(--ap-text)',
        background: 'color-mix(in srgb, var(--ap-surface) 80%, transparent)',
        border: '1px solid var(--ap-border)',
        borderRadius: 6,
        pointerEvents: 'none',
        whiteSpace: 'pre',
      }}
    >
      {`${stats.fps} fps  ${stats.ms} ms\n${stats.calls} calls  ${stats.triangles} tris\n${stats.geometries} geo  ${stats.textures} tex`}
    </div>
  );
}

/** Convenience: state holder for the stats pair. */
export function useStatsState(): [PerfStats, (s: PerfStats) => void] {
  const [s, setS] = useState(EMPTY_STATS);
  useEffect(() => () => setS(EMPTY_STATS), []);
  return [s, setS];
}
