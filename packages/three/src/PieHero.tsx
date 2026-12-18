/**
 * PieHero.tsx: a blueberry pie that assembles itself, then bakes, in a loop.
 *
 * Where it lives: packages/three. A landing hero, and the bridge between the orchard and the pie tables
 * of the Bleuet site.
 * What it gives you: <PieHero /> shows a crust in a tin on a wooden board. Berries drop in one after
 * another, a woven lattice slides on strip by strip, then the dough bakes from pale to golden. The
 * timeline comes from pieBerryFall, pieLattice and pieBake in berries.ts (pure, tested).
 * Worth knowing: with reduced motion the pie stays finished and baked. The berries are one instanced
 * mesh and the lattice is twelve boxes, so the whole hero is a handful of draw calls.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAnimTime } from './anim';
import { BerrySkin, CrownMaterial, useBerryGeometries } from './Blueberry';
import { PIE_PERIOD, pieBake, pieBerryFall, pieLattice, ripenColor, smooth } from './berries';
import { useSceneEnv } from './env';
import { mulberry32 } from './textures';

const N_BERRIES = 64;
const STRIPS = 6;
const LATTICE_Y = 0.78;
const R_FILL = 1.32;
const DOUGH = new THREE.Color('#e8cb94');
const GOLD = new THREE.Color('#c0803a');

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Tin and crust profile, revolved: bottom, wall, a rolled rim, then the inside back down. */
function crustGeometry(segments: number): THREE.LatheGeometry {
  const pts = [
    [0, 0.02],
    [1.18, 0.02],
    [1.5, 0.44],
    [1.62, 0.52],
    [1.72, 0.5],
    [1.74, 0.42],
    [1.6, 0.36],
    [1.34, 0.2],
    [0, 0.2],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, segments);
}

/** Where each berry lands in the filling and the point it drops from. */
function berrySpots(n: number) {
  const rnd = mulberry32(21);
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const d = Math.sqrt((i + 0.5) / n) * (R_FILL - 0.12);
    const heap = 1 - d / R_FILL;
    return {
      land: [Math.cos(a) * d, 0.3 + heap * 0.22 + rnd() * 0.04, Math.sin(a) * d] as const,
      from: [Math.cos(a) * d * 0.4, 3.4 + rnd() * 0.8, Math.sin(a) * d * 0.4] as const,
      spin: rnd() * 6,
      ripe: 0.82 + rnd() * 0.18,
    };
  });
}

/** One lattice strip: its fixed offset across the pie and its length, clipped to the circle. */
function strips() {
  const out: { axis: 'x' | 'z'; off: number; len: number; j: number }[] = [];
  for (let j = 0; j < STRIPS; j++) {
    const off = (j - (STRIPS - 1) / 2) * 0.4;
    const len = 2 * Math.sqrt(Math.max(0.05, R_FILL * R_FILL - off * off)) + 0.12;
    out.push({ axis: 'x', off, len, j });
    out.push({ axis: 'z', off, len, j: j + 0.5 });
  }
  return out;
}

/** A pie that assembles itself (berries, then lattice) and bakes, over and over. */
export function PieHero() {
  const { quality, reducedMotion } = useSceneEnv();
  const t = useAnimTime();
  const geo = useBerryGeometries();
  const crust = useMemo(
    () => crustGeometry(Math.round(24 + 24 * quality.detail)),
    [quality.detail],
  );
  const spots = useMemo(() => berrySpots(N_BERRIES), []);
  const lattice = useMemo(strips, []);
  const root = useRef<THREE.Group>(null);
  const berries = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  // One dough material shared by the tin and the lattice, so they bake together.
  const dough = useMemo(
    () => new THREE.MeshStandardMaterial({ color: DOUGH, roughness: 0.85, side: THREE.DoubleSide }),
    [],
  );
  useEffect(() => () => dough.dispose(), [dough]);
  const strip = useRef<(THREE.Mesh | null)[]>([]);
  const color = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const b = berries.current;
    if (!b) return;
    spots.forEach((s, i) => {
      b.setColorAt(i, color.set(ripenColor(s.ripe)));
    });
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  }, [spots, color]);

  useFrame(() => {
    // Reduced motion keeps the finished, baked pie on the board.
    const time = reducedMotion ? PIE_PERIOD - 0.5 : t.current;
    if (root.current) root.current.rotation.y = reducedMotion ? 0.4 : 0.4 + t.current * 0.18;
    const b = berries.current;
    const c = crowns.current;
    if (b && c) {
      spots.forEach((s, i) => {
        const p = smooth(pieBerryFall(time, i, N_BERRIES));
        const y = s.from[1] + (s.land[1] - s.from[1]) * p * p;
        const x = s.from[0] + (s.land[0] - s.from[0]) * p;
        const z = s.from[2] + (s.land[2] - s.from[2]) * p;
        _q.setFromEuler(_e.set(0.4 * Math.sin(s.spin), s.spin, 0.3 * Math.cos(s.spin)));
        _m.compose(_p.set(x, y, z), _q, _s.setScalar(0.17));
        b.setMatrixAt(i, _m);
        c.setMatrixAt(i, _m);
      });
      b.instanceMatrix.needsUpdate = true;
      c.instanceMatrix.needsUpdate = true;
    }
    const bake = pieBake(time);
    dough.color.copy(DOUGH).lerp(GOLD, bake);
    lattice.forEach((l, i) => {
      const m = strip.current[i];
      if (!m) return;
      const p = smooth(pieLattice(time, l.j, STRIPS));
      m.visible = p > 0;
      m.position.set(
        l.axis === 'x' ? 0 : l.off,
        LATTICE_Y + (1 - p) * 2.2 + (l.axis === 'x' ? 0 : 0.045),
        l.axis === 'x' ? l.off : 0,
      );
    });
  });

  return (
    <group ref={root}>
      <mesh position={[0, -0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.3, 2.3, 0.14, 48]} />
        <meshStandardMaterial color="#8a6238" roughness={0.8} />
      </mesh>
      <mesh geometry={crust} material={dough} castShadow receiveShadow />
      <mesh position={[0, 0.26, 0]} receiveShadow>
        <cylinderGeometry args={[R_FILL, R_FILL, 0.06, 40]} />
        <meshStandardMaterial color="#3a2f6a" roughness={0.35} />
      </mesh>
      <instancedMesh ref={berries} args={[geo.berry, undefined, N_BERRIES]} castShadow>
        <BerrySkin />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[geo.crown, undefined, N_BERRIES]}>
        <CrownMaterial />
      </instancedMesh>
      {lattice.map((l, i) => (
        <mesh
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed, ordered set of strips
          key={i}
          ref={(m) => {
            strip.current[i] = m;
          }}
          visible={false}
          material={dough}
          rotation={[0, l.axis === 'x' ? 0 : Math.PI / 2, 0]}
          castShadow
        >
          <boxGeometry args={[l.len, 0.06, 0.22]} />
        </mesh>
      ))}
    </group>
  );
}
