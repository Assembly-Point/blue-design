/**
 * ViewCube.tsx: the React wrapper of view-cube.ts, with the Iso / Persp pill under the cube.
 *
 * Where it lives: packages/three. Place it in a corner of a 3D viewport (Card Studio puts it top
 * right, bottom right and at 90% on phones). Feed it the main camera's rotation as a quaternion.
 * The pill stays a dark chip in every theme: it floats over the 3D scene, not over the page.
 */
import { Box, Grid3x3 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Quaternion, type Vector3 } from 'three';
import { useT } from './catalog';
import { createViewCube, VIEW_CUBE_SIZE } from './view-cube';

export interface ViewCubeProps {
  /** Rotation of the main camera. */
  quaternion: readonly [x: number, y: number, z: number, w: number];
  onSnap: (direction: Vector3) => void;
  /** Leave out to hide the projection pill. */
  perspective?: boolean;
  onPerspectiveChange?: (perspective: boolean) => void;
  className?: string;
}

export function ViewCube({
  quaternion,
  onSnap,
  perspective,
  onPerspectiveChange,
  className,
}: ViewCubeProps) {
  const t = useT();
  const holder = useRef<HTMLDivElement>(null);
  const cube = useRef<ReturnType<typeof createViewCube> | null>(null);
  // Kept in a ref so a new callback does not rebuild the WebGL scene.
  const snap = useRef(onSnap);
  snap.current = onSnap;

  const labels = [
    t('Three.ViewCube.Right.Label'),
    t('Three.ViewCube.Left.Label'),
    t('Three.ViewCube.Top.Label'),
    t('Three.ViewCube.Bottom.Label'),
    t('Three.ViewCube.Front.Label'),
    t('Three.ViewCube.Back.Label'),
  ] as const;
  const labelKey = labels.join('|');

  useEffect(() => {
    let made: ReturnType<typeof createViewCube>;
    try {
      made = createViewCube({
        labels: labelKey.split('|') as [string, string, string, string, string, string],
        onSnap: (direction) => snap.current(direction),
      });
    } catch {
      // No WebGL (old hardware, a test runner): the editor keeps working without the cube.
      return;
    }
    cube.current = made;
    holder.current?.append(made.canvas);
    return () => {
      made.canvas.remove();
      made.dispose();
      cube.current = null;
    };
  }, [labelKey]);

  const [x, y, z, w] = quaternion;
  // biome-ignore lint/correctness/useExhaustiveDependencies: labelKey redraws a rebuilt cube
  useEffect(() => {
    cube.current?.update(new Quaternion(x, y, z, w));
  }, [x, y, z, w, labelKey]);

  return (
    <div
      className={className}
      style={{ width: VIEW_CUBE_SIZE, height: VIEW_CUBE_SIZE, position: 'relative' }}
    >
      <div ref={holder} />
      {perspective !== undefined && (
        <button
          type="button"
          aria-pressed={perspective}
          onClick={() => onPerspectiveChange?.(!perspective)}
          className="absolute left-1/2 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-neutral-700/90 px-3 py-1 text-[11px] font-semibold text-white hover:bg-neutral-600 active:bg-neutral-500"
          style={{ top: VIEW_CUBE_SIZE - 8 }}
        >
          {perspective ? (
            <Box className="size-3.5" aria-hidden />
          ) : (
            <Grid3x3 className="size-3.5" aria-hidden />
          )}
          {t(perspective ? 'Three.ViewCube.Persp.Label' : 'Three.ViewCube.Iso.Label')}
        </button>
      )}
    </div>
  );
}
