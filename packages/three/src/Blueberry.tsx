/**
 * Blueberry.tsx: one blueberry, a small cluster of them, and the shared berry skin.
 *
 * Where it lives: packages/three. The bush, the orchard, the pie, the picker crates and the spinner all
 * draw berries with these pieces, so a berry looks the same everywhere.
 * What it gives you: <Blueberry ripeness /> is a slightly squashed sphere with a small dark crown (the
 * calyx) at the bottom and the waxy blue-grey bloom of a real berry. <BerryCluster> hangs a handful of
 * them from one stem. <BerrySkin> is the material (physical with a soft sheen from the medium tier up,
 * plain standard on the low tier) and berryGeometries() builds the shared geometry for instanced berries.
 * Worth knowing: the bloom is a sheen layer, not a texture, so it costs nothing extra. Colours come from
 * ripenColor in berries.ts, so a slider can drive them. Berry colours are hex on purpose: a berry is blue
 * in every theme.
 */
import { useEffect, useMemo } from 'react';
import { type BufferGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { berryRipeness, ripenColor } from './berries';
import { useSceneEnv } from './env';

/** Bottom of a berry in unit-radius coordinates (the berry is squashed to 0.9 of its width). */
const CROWN_Y = -0.86;

export interface BerryGeometries {
  berry: BufferGeometry;
  crown: BufferGeometry;
}

/** Unit-radius berry and crown geometry; `detail` thins the sphere segments on weak devices. */
export function berryGeometries(detail = 1): BerryGeometries {
  const w = Math.max(14, Math.round(24 * detail));
  const berry = new SphereGeometry(1, w, Math.max(6, Math.round(w * 0.7)));
  berry.scale(1, 0.9, 1);
  const crown = new CylinderGeometry(0.36, 0.22, 0.16, 5, 1);
  crown.translate(0, CROWN_Y, 0);
  return { berry, crown };
}

/** Berry and crown geometry for the current quality tier, disposed on unmount. */
export function useBerryGeometries(): BerryGeometries {
  const { quality } = useSceneEnv();
  const geo = useMemo(() => berryGeometries(quality.detail), [quality.detail]);
  useEffect(
    () => () => {
      geo.berry.dispose();
      geo.crown.dispose();
    },
    [geo],
  );
  return geo;
}

/**
 * The berry skin: soft, slightly waxy, with a pale blue-grey sheen at grazing angles (the bloom).
 * Give `color` for a single berry, or leave it white and set instance colours.
 */
export function BerrySkin({
  color = '#ffffff',
  onBeforeCompile,
}: {
  color?: string;
  onBeforeCompile?: (shader: never) => void;
}) {
  const { quality } = useSceneEnv();
  if (quality.tier === 'low')
    return (
      <meshStandardMaterial color={color} roughness={0.55} onBeforeCompile={onBeforeCompile} />
    );
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.5}
      clearcoat={0.25}
      clearcoatRoughness={0.45}
      sheen={1}
      sheenColor="#c3cff0"
      sheenRoughness={0.55}
      onBeforeCompile={onBeforeCompile}
    />
  );
}

/** The dark five-sided crown of a berry, one colour. */
export function CrownMaterial({ onBeforeCompile }: { onBeforeCompile?: (shader: never) => void }) {
  return <meshStandardMaterial color="#1b2142" roughness={0.8} onBeforeCompile={onBeforeCompile} />;
}

export interface BlueberryProps {
  /** 0 hard and green, 0.3 red, 1 deep blue. */
  ripeness?: number;
  /** Berry radius in scene units. */
  radius?: number;
  position?: [number, number, number];
  /** Tilt in radians, so a handful of berries do not all point the same way. */
  tilt?: [number, number, number];
}

/** One blueberry. Its crown is at the bottom, where the flower was. */
export function Blueberry({
  ripeness = 1,
  radius = 0.5,
  position,
  tilt = [0, 0, 0],
}: BlueberryProps) {
  const geo = useBerryGeometries();
  return (
    <group position={position} rotation={tilt} scale={radius}>
      <mesh geometry={geo.berry} castShadow receiveShadow>
        <BerrySkin color={ripenColor(ripeness)} />
      </mesh>
      <mesh geometry={geo.crown} castShadow>
        <CrownMaterial />
      </mesh>
    </group>
  );
}

/** Berry positions of a cluster of n: a loose bunch hanging below the origin. Pure, so it is stable. */
export function clusterSpots(n: number): { pos: [number, number, number]; r: number; o: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const d = 0.95 * Math.sqrt((i + 0.5) / n);
    return {
      pos: [Math.cos(a) * d, -0.1 - (i % 3) * 0.55 - d * 0.1, Math.sin(a) * d] as [
        number,
        number,
        number,
      ],
      r: 0.42 - (i % 3) * 0.03,
      o: (i * 0.37) % 1,
    };
  });
}

/** A bunch of berries on one stem, each ripening slightly apart. */
export function BerryCluster({
  count = 7,
  ripeness = 1,
  scale = 1,
  position,
}: {
  count?: number;
  ripeness?: number;
  scale?: number;
  position?: [number, number, number];
}) {
  const spots = useMemo(() => clusterSpots(count), [count]);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, 0.5, 6]} />
        <meshStandardMaterial color="#6b4a3a" roughness={0.9} />
      </mesh>
      {spots.map((s) => (
        <Blueberry
          key={`${s.pos[0]}-${s.pos[2]}`}
          position={s.pos}
          radius={s.r}
          ripeness={berryRipeness(ripeness, s.o)}
          tilt={[s.o * 0.4, s.o * 3, s.o * 0.3]}
        />
      ))}
    </group>
  );
}
