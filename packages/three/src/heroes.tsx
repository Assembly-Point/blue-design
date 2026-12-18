/**
 * heroes.tsx: three animated 3D visuals for the top of a landing page (dots, a folding card, a hex terrain).
 *
 * Where it lives: packages/three. Apps use them as decoration behind a headline; they carry no
 * information, so they must never be the only way to read something.
 *
 * What it gives you: DotHero (concentric rings of dots), FoldCardHero (a card that folds and
 * unfolds) and HexTerrainHero (a hex grid whose height moves). Each one is a React component that
 * takes a few shape options (rings, period, radius) and runs inside a Scene.
 *
 * Worth knowing: animation time comes from scaledDt in @blue-design/tokens, so it follows the global
 * timescale. The animation freezes when the person prefers reduced motion or when the hero is off
 * screen, which saves battery on economy devices.
 */
import { scaledDt } from '@blue-design/tokens';
import { useFrame } from '@react-three/fiber';
import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSceneEnv } from './env';
import { foldAngle, hexPatch, terrainHeight } from './geo';

/** Seconds of animation time that stops advancing for reduced motion and offscreen. */
function useAnimTime(): React.MutableRefObject<number> {
  const { reducedMotion, active } = useSceneEnv();
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!reducedMotion && active) t.current += scaledDt(Math.min(dt, 0.05));
  });
  return t;
}

/* ------------------------------------------------------------------ */
/* 1. The Assembly Point dot: a living circle, squares and triangles   */
/* ------------------------------------------------------------------ */

/** The philosophy as a scene: a pulsing circle holds squares and triangles in orbit. */
export function DotHero({ rings = 3 }: { rings?: number }) {
  const { tokens, quality } = useSceneEnv();
  const t = useAnimTime();
  const core = useRef<THREE.Mesh>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const perRing = Math.max(3, Math.round(6 * quality.detail));
  const colors = [tokens.acc, tokens.fg, tokens.ok, tokens.warn];

  useFrame(() => {
    const time = t.current;
    if (core.current) core.current.scale.setScalar(1 + Math.sin(time * 1.6) * 0.06);
    groups.current.forEach((g, i) => {
      if (!g) return;
      const dir = i % 2 === 0 ? 1 : -1;
      g.rotation.y = time * 0.35 * dir * (1 - i * 0.18);
      g.rotation.x = 0.35 * Math.sin(i * 1.7);
    });
  });

  return (
    <group>
      <mesh ref={core} castShadow>
        <sphereGeometry args={[0.9, Math.round(24 + 24 * quality.detail), 24]} />
        <meshStandardMaterial
          color={tokens.acc}
          emissive={tokens.acc}
          emissiveIntensity={0.45}
          roughness={0.35}
        />
      </mesh>
      {Array.from({ length: rings }, (_, ring) => {
        const radius = 1.7 + ring * 0.9;
        return (
          <group
            key={`ring-${radius}`}
            ref={(g) => {
              groups.current[ring] = g;
            }}
          >
            {Array.from({ length: perRing }, (_, i) => {
              const a = (i / perRing) * Math.PI * 2 + ring;
              const isSquare = (i + ring) % 2 === 0;
              return (
                <mesh
                  key={`s-${radius}-${a}`}
                  position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}
                  rotation={[0, -a, 0]}
                  castShadow
                  receiveShadow
                >
                  {isSquare ? (
                    <boxGeometry args={[0.32, 0.32, 0.32]} />
                  ) : (
                    <coneGeometry args={[0.24, 0.42, 3]} />
                  )}
                  <meshStandardMaterial
                    color={colors[(i + ring) % colors.length]}
                    roughness={0.5}
                    metalness={0.1}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Folding card: paper model with an animated fold                  */
/* ------------------------------------------------------------------ */

/** A three-panel card (like Card Studio) that folds and unfolds on its hinges. */
export function FoldCardHero({ period = 6 }: { period?: number }) {
  const { tokens, reducedMotion } = useSceneEnv();
  const t = useAnimTime();
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const w = 1.6;
  const h = 2.2;

  useFrame(() => {
    const a = reducedMotion ? Math.PI * 0.35 : foldAngle(t.current, period);
    if (left.current) left.current.rotation.y = a;
    if (right.current) right.current.rotation.y = -a;
    if (root.current)
      root.current.rotation.y = reducedMotion ? -0.4 : -0.4 + Math.sin(t.current * 0.4) * 0.25;
  });

  const panel = (color: string, key: string) => (
    <mesh key={key} position={[0, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, h, 0.03]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );

  return (
    <group ref={root}>
      {panel(tokens.mute, 'mid')}
      <group ref={left} position={[-w / 2, 0, 0]}>
        <group position={[-w / 2, 0, 0]}>{panel(tokens.acc, 'l')}</group>
      </group>
      <group ref={right} position={[w / 2, 0, 0]}>
        <group position={[w / 2, 0, 0]}>{panel(tokens.fg, 'r')}</group>
      </group>
      {/* crease hint lines */}
      {[-w / 2, w / 2].map((x) => (
        <mesh key={x} position={[x, 0, 0.02]}>
          <boxGeometry args={[0.012, h, 0.004]} />
          <meshBasicMaterial color={tokens.line} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Hex terrain like Hexalt                                          */
/* ------------------------------------------------------------------ */

const _m = new THREE.Matrix4();
const _c = new THREE.Color();

/** Instanced hex-prism terrain; height and colour come from a smooth field and the tokens. */
export function HexTerrainHero({ radius }: { radius?: number }) {
  const { tokens, quality, reducedMotion } = useSceneEnv();
  const t = useAnimTime();
  const ref = useRef<THREE.InstancedMesh>(null);
  const r = radius ?? Math.max(3, Math.round(8 * quality.detail));
  const cells = useMemo(() => hexPatch(r, 0.52), [r]);
  const lo = useMemo(() => new THREE.Color(tokens.panel), [tokens.panel]);
  const mid = useMemo(() => new THREE.Color(tokens.acc), [tokens.acc]);
  const hi = useMemo(() => new THREE.Color(tokens.fg), [tokens.fg]);
  const last = useRef(-1);

  const fill = useCallback(
    (time: number) => {
      const mesh = ref.current;
      if (!mesh) return;
      cells.forEach((c, i) => {
        const hgt = terrainHeight(c.x, c.z, time);
        const y = 0.12 + hgt * 1.4;
        _m.makeScale(1, y, 1).setPosition(c.x, y / 2, c.z);
        mesh.setMatrixAt(i, _m);
        _c.copy(
          hgt < 0.5 ? lo.clone().lerp(mid, hgt * 2) : mid.clone().lerp(hi, (hgt - 0.5) * 1.4),
        );
        mesh.setColorAt(i, _c);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    [cells, lo, mid, hi],
  );

  useLayoutEffect(() => {
    fill(0);
    last.current = 0;
  }, [fill]);

  useFrame(() => {
    if (reducedMotion) return;
    // Refill at ~20 Hz: cheap enough for a few hundred cells.
    if (t.current - last.current < 0.05) return;
    last.current = t.current;
    fill(t.current * 0.6);
  });

  return (
    <group rotation={[0, 0.3, 0]}>
      <instancedMesh
        key={cells.length}
        ref={ref}
        args={[undefined, undefined, cells.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.5, 0.5, 1, 6]} />
        <meshStandardMaterial roughness={0.7} metalness={0.05} flatShading />
      </instancedMesh>
    </group>
  );
}
