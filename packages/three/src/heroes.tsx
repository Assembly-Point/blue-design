/**
 * heroes.tsx: animated blueberry visuals for the top of a landing page (a bush and an orchard of hex fields).
 *
 * Where it lives: packages/three. Apps use them as decoration behind a headline; they carry no
 * information, so they must never be the only way to read something. The pie hero lives in PieHero.tsx.
 * What it gives you: BushHero (a bush on a mound of soil that slowly turns while the season ripens its
 * berries from green through red to deep blue, or follows a `ripeness` you pass) and OrchardHexHero (a hex
 * patch of fields, each prism shaded soil to leaf to berry by yield and topped with a bush; richer fields
 * ripen first).
 * Worth knowing: animation time comes from scaledDt in @blue-design/tokens, so it follows the global
 * timescale. The animation freezes when the person prefers reduced motion or when the hero is off
 * screen, which saves battery on economy devices.
 */
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAnimTime } from './anim';
import { Blueberry } from './Blueberry';
import { BlueberryBush } from './BlueberryBush';
import { type BushSpot, hexOrchard } from './berries';
import { useSceneEnv } from './env';
import { BushInstances } from './OrchardRows';

/** A round mound of dark soil with a few fallen berries, the base of the bush hero. */
export function SoilMound({ radius = 1.5 }: { radius?: number }) {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} scale={[1, 0.22, 1]} receiveShadow castShadow>
        <sphereGeometry args={[radius, 32, 16]} />
        <meshStandardMaterial color="#4a3426" roughness={0.95} />
      </mesh>
      {[
        [0.7, 0.1, 0.5, 0.6],
        [-0.55, 0.1, 0.75, 0.9],
        [0.2, 0.12, -0.9, 0.8],
      ].map(([x, y, z, r]) => (
        <Blueberry
          key={`${x}-${z}`}
          position={[x ?? 0, y ?? 0, z ?? 0]}
          radius={0.11}
          ripeness={r}
        />
      ))}
    </group>
  );
}

/** A blueberry bush that turns slowly. Without `ripeness` it plays a looping season. */
export function BushHero({ ripeness }: { ripeness?: number }) {
  const t = useAnimTime();
  const root = useRef<THREE.Group>(null);
  useFrame(() => {
    if (root.current) root.current.rotation.y = -0.5 + t.current * 0.22;
  });
  return (
    <group ref={root} position={[0, -1.1, 0]}>
      <SoilMound />
      <BlueberryBush
        seed={4}
        scale={1.65}
        ripeness={ripeness ?? 1}
        autoRipen={ripeness === undefined}
      />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Orchard of hex fields                                               */
/* ------------------------------------------------------------------ */

const _m = new THREE.Matrix4();
const _c = new THREE.Color();
const SOIL = new THREE.Color('#5a4130');
const LEAF = new THREE.Color('#4f8a3f');
const BERRY = new THREE.Color('#2d4a8c');
const TOP = 0.7;

/** Soil to leaf to berry blue by yield. */
function yieldColor(y: number, out: THREE.Color): THREE.Color {
  return y < 0.5 ? out.copy(SOIL).lerp(LEAF, y * 2) : out.copy(LEAF).lerp(BERRY, (y - 0.5) * 2);
}

/**
 * An orchard of hex fields: instanced prisms in a hexagonal patch, higher and bluer where the yield is
 * richer, each topped with a bush that ripens with `ripeness` (richer fields first).
 */
export function OrchardHexHero({
  radius,
  ripeness = 0.85,
}: {
  radius?: number;
  ripeness?: number;
}) {
  const { quality } = useSceneEnv();
  const t = useAnimTime();
  const root = useRef<THREE.Group>(null);
  const prisms = useRef<THREE.InstancedMesh>(null);
  const r = radius ?? Math.max(3, Math.round(6 * quality.detail));
  const cells = useMemo(() => hexOrchard(r), [r]);
  const heights = useMemo(() => cells.map((c) => 0.12 + c.yield * TOP), [cells]);
  const spots = useMemo<BushSpot[]>(
    () =>
      cells.map((c, i) => ({
        x: c.x,
        z: c.z,
        y: heights[i] ?? 0.1,
        scale: 0.4 + c.yield * 0.35,
        rot: i * 1.7,
        // Rich fields ripen first: the offset is how late a bush is.
        offset: 1 - c.yield,
      })),
    [cells, heights],
  );

  useLayoutEffect(() => {
    const mesh = prisms.current;
    if (!mesh) return;
    cells.forEach((c, i) => {
      const h = heights[i] ?? 0.1;
      _m.makeScale(1, h, 1).setPosition(c.x, h / 2, c.z);
      mesh.setMatrixAt(i, _m);
      mesh.setColorAt(i, yieldColor(c.yield, _c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cells, heights]);

  useFrame(() => {
    if (root.current) root.current.rotation.y = 0.3 + t.current * 0.08;
  });

  return (
    <group ref={root}>
      <instancedMesh
        key={cells.length}
        ref={prisms}
        args={[undefined, undefined, cells.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.5, 0.5, 1, 6]} />
        <meshStandardMaterial roughness={0.85} flatShading />
      </instancedMesh>
      <BushInstances spots={spots} ripeness={ripeness} />
    </group>
  );
}
