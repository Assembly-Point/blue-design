import { scaledDt } from '@apds/tokens';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { useSceneEnv } from './env';
import { StudioFloor } from './StudioFloor';
import type { SurfaceKind } from './textures';
import { mixColors } from './tokens';
import { usePbrMaps } from './usePbr';

function Piece({
  kind,
  color,
  metalness,
  x,
  shape,
  seed,
}: {
  kind: SurfaceKind;
  color: string;
  metalness: number;
  x: number;
  shape: 'sphere' | 'box' | 'torus' | 'cone';
  seed: number;
}) {
  const maps = usePbrMaps(kind, color, 2, seed);
  return (
    <mesh position={[x, shape === 'box' ? 0.55 : 0.7, 0]} castShadow receiveShadow>
      {shape === 'sphere' && <sphereGeometry args={[0.7, 64, 48]} />}
      {shape === 'box' && <boxGeometry args={[1.1, 1.1, 1.1]} />}
      {shape === 'torus' && <torusKnotGeometry args={[0.45, 0.17, 160, 24]} />}
      {shape === 'cone' && <coneGeometry args={[0.7, 1.4, 48]} />}
      <meshStandardMaterial
        map={maps.map}
        normalMap={maps.normalMap}
        roughnessMap={maps.roughnessMap}
        metalness={metalness}
        roughness={1}
      />
    </mesh>
  );
}

/** Four generated materials on a textured studio floor: brushed metal, paper, floor stone and tiles. */
export function MaterialShowcase() {
  const { tokens, reducedMotion, active } = useSceneEnv();
  const root = useRef<Group>(null);
  useFrame((_, dt) => {
    if (root.current && active && !reducedMotion)
      root.current.rotation.y += scaledDt(Math.min(dt, 0.05)) * 0.25;
  });
  return (
    <>
      <group ref={root}>
        <Piece kind="brushed" color={tokens.mute} metalness={0.9} x={-2.4} shape="torus" seed={3} />
        <Piece
          kind="paper"
          color={mixColors(tokens.panel, tokens.fg, tokens.dark ? 0.7 : 0.14)}
          metalness={0}
          x={-0.8}
          shape="box"
          seed={5}
        />
        <Piece kind="floor" color={tokens.acc} metalness={0.1} x={0.8} shape="sphere" seed={9} />
        <Piece kind="tiles" color={tokens.ok} metalness={0.05} x={2.4} shape="cone" seed={11} />
      </group>
    </>
  );
}

/** The same turntable scene for the comparison view: the camera angle follows the clock so both halves match. */
export function ComparisonRig() {
  const { tokens } = useSceneEnv();
  useFrame(({ camera, clock }) => {
    const a = clock.elapsedTime * 0.3;
    camera.position.set(Math.sin(a) * 6, 3.2, Math.cos(a) * 6);
    camera.lookAt(0, 0.6, 0);
  });
  return (
    <>
      <StudioFloor kind="tiles" radius={9} repeat={4} />
      <Piece kind="brushed" color={tokens.mute} metalness={0.9} x={-1.6} shape="torus" seed={3} />
      <Piece kind="floor" color={tokens.acc} metalness={0.1} x={0} shape="sphere" seed={9} />
      <Piece
        kind="paper"
        color={mixColors(tokens.panel, tokens.fg, tokens.dark ? 0.7 : 0.14)}
        metalness={0}
        x={1.6}
        shape="box"
        seed={5}
      />
    </>
  );
}
