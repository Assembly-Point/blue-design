/**
 * showcase.tsx: side-by-side material and comparison displays for the wiki, all made of farm things.
 *
 * Where it lives: packages/three. It is shown by the 3D demos and by the design wiki, so a designer
 * can compare surfaces (berry skin, leaf, soil, pie crust, wooden crate) and see how the lights treat them.
 * What it gives you: MaterialShowcase lays out five generated surfaces in a row, each with its own maps
 * from textures.ts and a label. ComparisonRig arranges a berry, a crust and a crate on a kitchen-tile
 * floor for the Low and Ultra comparison. Both use scaledDt for their animation time.
 * Worth knowing: this is a display component, not a production building block. Keep it out of the
 * apps' runtime path. The surface colours are fixed hex: a berry is blue in every theme.
 */
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { DoubleSide, type Group } from 'three';
import { useAnimTime } from './anim';
import { useT } from './catalog';
import { StudioFloor } from './StudioFloor';
import type { SurfaceKind } from './textures';
import { usePbrMaps } from './usePbr';

type Shape = 'berry' | 'leaf' | 'soil' | 'crust' | 'crate';

const LABEL: Record<Shape, string> = {
  berry: 'Three.Material.Berry.Label',
  leaf: 'Three.Material.Leaf.Label',
  soil: 'Three.Material.Soil.Label',
  crust: 'Three.Material.Crust.Label',
  crate: 'Three.Material.Crate.Label',
};

interface Surface {
  kind: SurfaceKind;
  color: string;
  roughness: number;
  seed: number;
}

const SURFACE: Record<Shape, Surface> = {
  berry: { kind: 'paper', color: '#27407e', roughness: 0.5, seed: 3 },
  leaf: { kind: 'paper', color: '#4f8a3f', roughness: 0.6, seed: 5 },
  soil: { kind: 'floor', color: '#4a3426', roughness: 1, seed: 9 },
  crust: { kind: 'paper', color: '#d9a85b', roughness: 0.9, seed: 11 },
  // Brushed streaks run along the grain, so they read as wood.
  crate: { kind: 'brushed', color: '#9a6b3d', roughness: 1, seed: 13 },
};

function Geometry({ shape }: { shape: Shape }) {
  switch (shape) {
    case 'berry':
      return <sphereGeometry args={[0.66, 64, 48]} />;
    case 'leaf':
      return <sphereGeometry args={[0.5, 48, 24]} />;
    case 'soil':
      return <sphereGeometry args={[0.8, 48, 24]} />;
    case 'crust':
      return <cylinderGeometry args={[0.78, 0.66, 0.32, 48]} />;
    default:
      return <boxGeometry args={[1.05, 0.9, 1.05]} />;
  }
}

function Piece({ shape, x, labelled = true }: { shape: Shape; x: number; labelled?: boolean }) {
  const t = useT();
  const s = SURFACE[shape];
  const maps = usePbrMaps(s.kind, s.color, 2, s.seed);
  const ref = useRef<Group>(null);
  const time = useAnimTime();
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = time.current * 0.5 + x;
  });
  const sheen = shape === 'berry';
  const scale: [number, number, number] =
    shape === 'berry'
      ? [1, 0.9, 1]
      : shape === 'leaf'
        ? [1.5, 0.07, 0.95]
        : shape === 'soil'
          ? [1, 0.5, 1]
          : [1, 1, 1];
  const y =
    shape === 'berry'
      ? 0.62
      : shape === 'leaf'
        ? 0.7
        : shape === 'soil'
          ? 0.2
          : shape === 'crust'
            ? 0.2
            : 0.46;
  return (
    <group position={[x, 0, 0]}>
      <group ref={ref}>
        <mesh
          position={[0, y, 0]}
          scale={scale}
          rotation={shape === 'leaf' ? [0.35, 0, 0.18] : [0, 0, 0]}
          castShadow
          receiveShadow
        >
          <Geometry shape={shape} />
          {sheen ? (
            <meshPhysicalMaterial
              map={maps.map}
              normalMap={maps.normalMap}
              roughnessMap={maps.roughnessMap}
              roughness={s.roughness}
              clearcoat={0.25}
              clearcoatRoughness={0.45}
              sheen={1}
              sheenColor="#c3cff0"
              sheenRoughness={0.55}
            />
          ) : (
            <meshStandardMaterial
              map={maps.map}
              normalMap={maps.normalMap}
              roughnessMap={maps.roughnessMap}
              roughness={s.roughness}
              metalness={0}
              side={shape === 'leaf' ? DoubleSide : undefined}
            />
          )}
        </mesh>
        {shape === 'berry' && (
          <mesh position={[0, 0.0, 0]} rotation={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.24, 0.15, 0.1, 5]} />
            <meshStandardMaterial color="#1b2142" roughness={0.8} />
          </mesh>
        )}
        {shape === 'crust' && (
          <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.72, 0.1, 16, 48]} />
            <meshStandardMaterial map={maps.map} roughness={0.9} />
          </mesh>
        )}
      </group>
      {labelled && (
        <Html position={[0, -0.12, 0.9]} center style={{ pointerEvents: 'none' }}>
          <span
            style={{
              padding: '2px 8px',
              font: '12px system-ui, sans-serif',
              color: 'var(--ap-text)',
              background: 'color-mix(in srgb, var(--ap-surface) 88%, transparent)',
              border: '1px solid var(--ap-border)',
              borderRadius: 6,
              whiteSpace: 'nowrap',
            }}
          >
            {t(LABEL[shape] as 'Three.Material.Berry.Label')}
          </span>
        </Html>
      )}
    </group>
  );
}

/** Five farm surfaces on a textured floor: berry skin, leaf, soil, pie crust and a wooden crate. */
export function MaterialShowcase() {
  return (
    <group>
      {(['berry', 'leaf', 'soil', 'crust', 'crate'] as const).map((shape, i) => (
        <Piece key={shape} shape={shape} x={(i - 2) * 1.8} />
      ))}
    </group>
  );
}

/** The same turntable scene for the comparison view: the camera angle follows the clock so both halves match. */
export function ComparisonRig() {
  useFrame(({ camera, clock }) => {
    const a = clock.elapsedTime * 0.3;
    camera.position.set(Math.sin(a) * 6, 3.2, Math.cos(a) * 6);
    camera.lookAt(0, 0.6, 0);
  });
  return (
    <>
      <StudioFloor kind="tiles" radius={9} repeat={4} />
      <Piece shape="berry" x={-1.8} labelled={false} />
      <Piece shape="crust" x={0} labelled={false} />
      <Piece shape="crate" x={1.8} labelled={false} />
    </>
  );
}
