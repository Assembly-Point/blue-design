import { ContactShadows } from '@react-three/drei';
import { useSceneEnv } from './env';
import type { SurfaceKind } from './textures';
import { usePbrMaps } from './usePbr';

export interface StudioFloorProps {
  y?: number;
  radius?: number;
  kind?: SurfaceKind;
  /** Re-render the contact shadows every frame (needed when things move). */
  animated?: boolean;
  /** Texture repeats across the floor. */
  repeat?: number;
}

/** A round floor with a generated PBR texture that receives shadows, plus soft contact shadows underneath. */
export function StudioFloor({
  y = 0,
  radius = 12,
  kind = 'floor',
  animated = true,
  repeat = 6,
}: StudioFloorProps) {
  const { tokens, quality } = useSceneEnv();
  const maps = usePbrMaps(kind, tokens.panel, repeat);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial
          map={maps.map}
          normalMap={maps.normalMap}
          roughnessMap={maps.roughnessMap}
          roughness={1}
          metalness={kind === 'brushed' ? 0.5 : 0.05}
        />
      </mesh>
      {quality.contactShadows && (
        <ContactShadows
          position={[0, 0.005, 0]}
          opacity={0.55}
          scale={radius}
          blur={2.4}
          far={4}
          resolution={quality.tier === 'medium' ? 256 : 512}
          color={tokens.dark ? '#000000' : '#1b2430'}
          frames={animated ? Number.POSITIVE_INFINITY : 1}
        />
      )}
    </group>
  );
}
