/**
 * HarvestCrate.tsx: a wooden picking crate heaped with blueberries, and a potted bush.
 *
 * Where it lives: packages/three. The picker demo uses them as the things you click, and any scene about
 * harvest can drop them in.
 * What it gives you: <HarvestCrate ripeness outline /> is a wooden box with a heap of instanced berries on
 * top (one draw call for the heap). <PottedBush> is a nursery pot with a small bush. Both take an `outline`
 * node, so a Pickable can draw its selection outline on the wooden body.
 * Worth knowing: the wood is a generated brushed texture (the streaks read as grain), so no image loads.
 */
import { type ReactNode, useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Euler, type InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { BerrySkin, CrownMaterial, useBerryGeometries } from './Blueberry';
import { BlueberryBush } from './BlueberryBush';
import { berryRipeness, ripenColor } from './berries';
import { useSceneEnv } from './env';
import { mulberry32 } from './textures';
import { usePbrMaps } from './usePbr';

const _m = new Matrix4();
const _q = new Quaternion();
const _e = new Euler();
const _p = new Vector3();
const _s = new Vector3();
const _c = new Color();

/** Berry positions in a low dome over a w by d crate: rings of berries, higher in the middle. */
export function heapSpots(
  n: number,
  w: number,
  d: number,
  seed = 3,
): { x: number; y: number; z: number; r: number; o: number }[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const f = Math.sqrt((i + 0.5) / n);
    const x = Math.cos(a) * f * (w / 2 - 0.08);
    const z = Math.sin(a) * f * (d / 2 - 0.08);
    return { x, y: 0.09 * (1 - f * f) + rnd() * 0.02, z, r: 0.085 + rnd() * 0.02, o: rnd() };
  });
}

export interface HarvestCrateProps {
  ripeness?: number;
  position?: [number, number, number];
  rotationY?: number;
  /** The selection outline from <Pickable>, drawn on the wooden body. */
  outline?: ReactNode;
  /** Berries in the heap before the quality tier thins them. */
  berries?: number;
}

const W = 1.1;
const D = 0.8;
const H = 0.4;

/** A wooden crate with a heap of berries poking out of the top. */
export function HarvestCrate({
  ripeness = 1,
  position,
  rotationY = 0,
  outline,
  berries = 70,
}: HarvestCrateProps) {
  const { quality } = useSceneEnv();
  const geo = useBerryGeometries();
  const maps = usePbrMaps('brushed', '#9a6b3d', 2, 13);
  const n = Math.max(20, Math.round(berries * Math.min(1, quality.detail + 0.2)));
  const spots = useMemo(() => heapSpots(n, W, D), [n]);
  const heap = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const b = heap.current;
    const c = crowns.current;
    if (!b || !c) return;
    spots.forEach((s, i) => {
      _q.setFromEuler(_e.set(s.o * 0.6, s.o * 9, s.o * 0.5));
      _m.compose(_p.set(s.x, H + s.y, s.z), _q, _s.setScalar(s.r));
      b.setMatrixAt(i, _m);
      c.setMatrixAt(i, _m);
      b.setColorAt(i, _c.set(ripenColor(berryRipeness(ripeness, s.o * 0.5))));
    });
    b.instanceMatrix.needsUpdate = true;
    c.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  }, [spots, ripeness]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial
          map={maps.map}
          normalMap={maps.normalMap}
          roughnessMap={maps.roughnessMap}
          roughness={1}
        />
        {outline}
      </mesh>
      {/* two darker slat lines make the box read as a crate rather than a block */}
      {[0.12, 0.28].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[W + 0.012, 0.018, D + 0.012]} />
          <meshStandardMaterial color="#5e4025" roughness={1} />
        </mesh>
      ))}
      <instancedMesh
        key={`h${n}`}
        ref={heap}
        args={[geo.berry, undefined, n]}
        castShadow
        receiveShadow
      >
        <BerrySkin />
      </instancedMesh>
      <instancedMesh key={`k${n}`} ref={crowns} args={[geo.crown, undefined, n]}>
        <CrownMaterial />
      </instancedMesh>
    </group>
  );
}

/** A nursery pot with a small blueberry bush. */
export function PottedBush({
  ripeness = 0.9,
  position,
  seed = 7,
  outline,
}: {
  ripeness?: number;
  position?: [number, number, number];
  seed?: number;
  outline?: ReactNode;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.3, 0.4, 24]} />
        <meshStandardMaterial color="#b86a3c" roughness={0.9} />
        {outline}
      </mesh>
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.02, 24]} />
        <meshStandardMaterial color="#4a3426" roughness={1} />
      </mesh>
      <BlueberryBush seed={seed} ripeness={ripeness} scale={0.85} position={[0, 0.4, 0]} />
    </group>
  );
}
