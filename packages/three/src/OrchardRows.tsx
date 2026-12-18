/**
 * OrchardRows.tsx: thousands of blueberry bushes in rows, drawn with two instanced meshes.
 *
 * Where it lives: packages/three. The orchard demo, the hex orchard hero and the field views use it.
 * What it gives you: <BushInstances spots ripeness /> draws any list of bush spots as one foliage mesh and
 * one berry mesh, however many bushes there are. <OrchardRows rows perRow ripeness /> lays the spots out in
 * planted rows with grass alleys. Berries recolour from green through red to deep blue with `ripeness`,
 * each bush a little apart, and the whole orchard sways in the wind in the vertex shader (no CPU cost).
 * Worth knowing: the quality tier thins the rows (never under a third) and the berry detail, and shadows
 * only render where the tier allows them. Colours are rewritten only when the ripeness moves.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  type BufferGeometry,
  Color,
  Euler,
  IcosahedronGeometry,
  type InstancedMesh,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useWind, windSway } from './anim';
import { BerrySkin } from './Blueberry';
import {
  type BushSpot,
  berryRipeness,
  orchardDensity,
  orchardLayout,
  ripenColor,
  thinSpots,
} from './berries';
import { useSceneEnv } from './env';

const _m = new Matrix4();
const _q = new Quaternion();
const _e = new Euler();
const _p = new Vector3();
const _s = new Vector3();
const _c = new Color();

/** Ripening colours at 65 steps, so recolouring thousands of bushes never parses a string. */
const lut = (): Color[] => Array.from({ length: 65 }, (_, i) => new Color(ripenColor(i / 64)));

/** Foliage of one bush: three overlapping leafy blobs, about 1 wide and 0.8 tall. */
function foliageGeometry(): BufferGeometry {
  const blob = (x: number, y: number, z: number, r: number) => {
    const g = new IcosahedronGeometry(r, 1);
    g.scale(1, 0.85, 1);
    g.translate(x, y, z);
    return g;
  };
  const merged = mergeGeometries([
    blob(0, 0.42, 0, 0.42),
    blob(0.22, 0.34, 0.12, 0.3),
    blob(-0.2, 0.36, -0.14, 0.3),
  ]);
  return merged ?? blob(0, 0.4, 0, 0.4);
}

/** A crowd of berries on the surface of the foliage, as one geometry so a bush costs one instance. */
function berryCrowd(detail: number): BufferGeometry {
  const seg = Math.max(5, Math.round(8 * detail));
  const spots: [number, number, number][] = [
    [0.3, 0.62, 0.15],
    [-0.28, 0.58, 0.2],
    [0.05, 0.78, -0.2],
    [0.18, 0.5, -0.35],
    [-0.15, 0.45, -0.38],
    [-0.38, 0.4, -0.05],
    [0.42, 0.42, -0.08],
    [0.02, 0.55, 0.4],
  ];
  const parts = spots.map(([x, y, z], i) => {
    const g = new SphereGeometry(0.1 + (i % 3) * 0.012, seg, Math.max(4, seg - 2));
    g.translate(x, y, z);
    return g;
  });
  return mergeGeometries(parts) ?? parts[0] ?? new SphereGeometry(0.08);
}

export interface BushInstancesProps {
  spots: BushSpot[];
  /** 0 green, 0.3 red, 1 deep blue. A spot's own `ripe` wins. */
  ripeness?: number;
  /** Cast shadows from the bushes. Off by default: the instanced bushes are many and small. */
  shadows?: boolean;
}

/** Any list of bush spots as two instanced meshes (foliage and berries). */
export function BushInstances({ spots, ripeness = 1, shadows = false }: BushInstancesProps) {
  const { quality } = useSceneEnv();
  const t = useWind();
  const sway = useMemo(() => windSway(0.06), []);
  const foliage = useMemo(foliageGeometry, []);
  const crowd = useMemo(() => berryCrowd(quality.detail), [quality.detail]);
  const colors = useMemo(lut, []);
  const leafA = useMemo(() => new Color('#2c6535'), []);
  const leafB = useMemo(() => new Color('#5d9a46'), []);
  const leaves = useRef<InstancedMesh>(null);
  const berries = useRef<InstancedMesh>(null);
  const last = useRef(Number.NaN);
  void t;

  useEffect(
    () => () => {
      foliage.dispose();
      crowd.dispose();
    },
    [foliage, crowd],
  );

  const paint = useMemo(
    () => (r: number) => {
      const mesh = berries.current;
      if (!mesh) return;
      spots.forEach((s, i) => {
        const v = berryRipeness(s.ripe ?? r, s.offset);
        mesh.setColorAt(i, colors[Math.round(v * 64)] ?? colors[64] ?? _c);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    [spots, colors],
  );

  useLayoutEffect(() => {
    const l = leaves.current;
    const b = berries.current;
    if (!l || !b) return;
    spots.forEach((s, i) => {
      _q.setFromEuler(_e.set(0, s.rot, 0));
      _m.compose(_p.set(s.x, s.y ?? 0, s.z), _q, _s.set(s.scale, s.scale, s.scale));
      l.setMatrixAt(i, _m);
      b.setMatrixAt(i, _m);
      l.setColorAt(i, _c.copy(leafA).lerp(leafB, (s.offset * 7) % 1));
    });
    l.instanceMatrix.needsUpdate = true;
    b.instanceMatrix.needsUpdate = true;
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
    // The bounding sphere of an instanced mesh is cached from its first matrices: refresh it.
    l.computeBoundingSphere();
    b.computeBoundingSphere();
    paint(ripeness);
    last.current = ripeness;
  }, [spots, paint, ripeness, leafA, leafB]);

  useFrame(() => {
    if (Math.abs(ripeness - last.current) < 0.004) return;
    last.current = ripeness;
    paint(ripeness);
  });

  return (
    <group>
      <instancedMesh
        key={`l${spots.length}`}
        ref={leaves}
        args={[foliage, undefined, spots.length]}
        castShadow={shadows}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.75} onBeforeCompile={sway} />
      </instancedMesh>
      <instancedMesh
        key={`b${spots.length}`}
        ref={berries}
        args={[crowd, undefined, spots.length]}
        castShadow={shadows}
        frustumCulled={false}
      >
        <BerrySkin onBeforeCompile={sway as never} />
      </instancedMesh>
    </group>
  );
}

export interface OrchardRowsProps {
  rows?: number;
  perRow?: number;
  spacing?: number;
  seed?: number;
  ripeness?: number;
}

/** Rows of blueberry bushes with grass alleys; the tier thins the rows on weak devices. */
export function OrchardRows({
  rows = 30,
  perRow = 70,
  spacing = 1.3,
  seed = 5,
  ripeness = 1,
}: OrchardRowsProps) {
  const { quality } = useSceneEnv();
  const density = orchardDensity(quality.detail);
  const spots = useMemo(
    () => thinSpots(orchardLayout(rows, perRow, spacing, seed), density),
    [rows, perRow, spacing, seed, density],
  );
  return (
    <BushInstances spots={spots} ripeness={ripeness} shadows={quality.shadows && density > 0.7} />
  );
}
