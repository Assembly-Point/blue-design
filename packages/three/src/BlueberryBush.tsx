/**
 * BlueberryBush.tsx: one blueberry bush with woody canes, leaves and clusters of berries.
 *
 * Where it lives: packages/three. The hero, the viewport and picker demos and the potted plants use it.
 * What it gives you: <BlueberryBush seed ripeness autoRipen /> builds the whole bush from the numbers of
 * bushModel() as four instanced meshes (canes, leaves, berries, crowns), so a bush costs four draw calls
 * however many berries it has. `ripeness` (0 to 1) recolours the berries from green through red to deep
 * blue, each berry a little apart. `autoRipen` plays a looping season instead. The leaves and berries
 * sway in the wind, and the quality tier thins leaves and berries on weak devices.
 * Worth knowing: berry colours are rewritten only when the ripeness moves, not every frame.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  type InstancedMesh,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three';
import { useWind, windSway } from './anim';
import { BerrySkin, CrownMaterial, useBerryGeometries } from './Blueberry';
import { berryRipeness, ripenColor, seasonLoop } from './berries';
import { type BushShape, bushModel, type V3 } from './bushModel';
import { useSceneEnv } from './env';

const UP = new Vector3(0, 1, 0);
const _m = new Matrix4();
const _q = new Quaternion();
const _e = new Euler();
const _p = new Vector3();
const _s = new Vector3();
const _mid = new Vector3();
const _c = new Color();
const DARK_LEAF = new Color('#2c6535');
const LIGHT_LEAF = new Color('#68a24a');

/** Writes the canes as tapered cylinders between their three points (two segments each). */
function placeCanes(mesh: InstancedMesh, shape: BushShape) {
  let i = 0;
  for (const cane of shape.canes) {
    for (let s = 0; s < 2; s++) {
      const a = cane.pts[s] as V3;
      const b = cane.pts[s + 1] as V3;
      const dir = _p.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = dir.length();
      _q.setFromUnitVectors(UP, dir.normalize());
      const r = cane.radius * (s === 0 ? 1 : 0.7);
      _m.compose(
        _mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2),
        _q,
        _s.set(r, len, r),
      );
      mesh.setMatrixAt(i++, _m);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function placeLeaves(mesh: InstancedMesh, shape: BushShape) {
  shape.leaves.forEach((l, i) => {
    _e.set(l.roll, -l.yaw, -l.pitch, 'YZX');
    _q.setFromEuler(_e);
    _m.compose(_p.set(...l.pos), _q, _s.set(l.size, l.size, l.size));
    mesh.setMatrixAt(i, _m);
    mesh.setColorAt(i, _c.copy(DARK_LEAF).lerp(LIGHT_LEAF, l.shade));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function placeBerries(berries: InstancedMesh, crowns: InstancedMesh, shape: BushShape) {
  shape.berries.forEach((b, i) => {
    _e.set(b.offset * 0.5, b.offset * 6, b.offset * 0.4);
    _m.compose(_p.set(...b.pos), _q.setFromEuler(_e), _s.set(b.radius, b.radius, b.radius));
    berries.setMatrixAt(i, _m);
    crowns.setMatrixAt(i, _m);
  });
  berries.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
}

function paintBerries(mesh: InstancedMesh, shape: BushShape, r: number) {
  shape.berries.forEach((b, i) => {
    mesh.setColorAt(i, _c.set(ripenColor(berryRipeness(r, b.offset))));
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

export interface BlueberryBushProps {
  seed?: number;
  /** 0 green, 0.3 red, 1 deep blue. Ignored while `autoRipen` plays a looping season. */
  ripeness?: number;
  autoRipen?: boolean;
  position?: [number, number, number];
  scale?: number;
}

/** A blueberry bush: canes, leaves and berry clusters, swaying in the wind. */
export function BlueberryBush({
  seed = 3,
  ripeness = 1,
  autoRipen = false,
  position,
  scale = 1,
}: BlueberryBushProps) {
  const { quality } = useSceneEnv();
  const shape = useMemo(() => bushModel(seed, quality.detail), [seed, quality.detail]);
  const t = useWind();
  const sway = useMemo(() => windSway(0.03), []);
  const geo = useBerryGeometries();
  const leafGeo = useMemo(() => {
    const g = new SphereGeometry(0.5, 8, 4);
    g.scale(1, 0.1, 0.5);
    g.translate(0.5, 0, 0);
    return g;
  }, []);
  const caneGeo = useMemo(() => new CylinderGeometry(0.7, 1, 1, 6, 1), []);
  useEffect(
    () => () => {
      leafGeo.dispose();
      caneGeo.dispose();
    },
    [leafGeo, caneGeo],
  );

  const canes = useRef<InstancedMesh>(null);
  const leaves = useRef<InstancedMesh>(null);
  const berries = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const last = useRef(-1);

  useLayoutEffect(() => {
    if (canes.current) placeCanes(canes.current, shape);
    if (leaves.current) placeLeaves(leaves.current, shape);
    if (berries.current && crowns.current) {
      placeBerries(berries.current, crowns.current, shape);
      const r = autoRipen ? seasonLoop(t.current) : ripeness;
      paintBerries(berries.current, shape, r);
      last.current = r;
    }
  }, [shape, autoRipen, ripeness, t]);

  useFrame(() => {
    const r = autoRipen ? seasonLoop(t.current) : ripeness;
    if (!berries.current || Math.abs(r - last.current) < 0.004) return;
    last.current = r;
    paintBerries(berries.current, shape, r);
  });

  const nc = shape.canes.length * 2;
  const nl = shape.leaves.length;
  const nb = shape.berries.length;
  return (
    <group position={position} scale={scale}>
      <instancedMesh key={`c${nc}`} ref={canes} args={[caneGeo, undefined, nc]} castShadow>
        <meshStandardMaterial color="#6a4638" roughness={0.85} onBeforeCompile={sway} />
      </instancedMesh>
      <instancedMesh
        key={`l${nl}`}
        ref={leaves}
        args={[leafGeo, undefined, nl]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.6}
          side={DoubleSide}
          onBeforeCompile={sway}
        />
      </instancedMesh>
      <instancedMesh
        key={`b${nb}`}
        ref={berries}
        args={[geo.berry, undefined, nb]}
        castShadow
        receiveShadow
      >
        <BerrySkin onBeforeCompile={sway as never} />
      </instancedMesh>
      <instancedMesh key={`k${nb}`} ref={crowns} args={[geo.crown, undefined, nb]}>
        <CrownMaterial onBeforeCompile={sway as never} />
      </instancedMesh>
    </group>
  );
}
