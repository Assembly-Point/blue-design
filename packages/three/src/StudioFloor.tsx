/**
 * StudioFloor.tsx: the large floor plane a 3D scene stands on, with a generated surface texture.
 *
 * Where it lives: packages/three. Viewers and showcases place it under their objects so models
 * have something to sit on and to catch shadows.
 *
 * What it gives you: <StudioFloor y radius kind repeat /> draws a round floor at height y with a
 * surface of the chosen kind (floor, brushed, paper or tiles). Its colour comes from the theme
 * tokens, and its maps are made by usePbrMaps (usePbr.ts) at the size the quality tier allows.
 *
 * Worth knowing: the maps are generated in the browser, so there are no image files to load.
 */
import { useSceneEnv } from './env';
import type { SurfaceKind } from './textures';
import { mixColors } from './tokens';
import { usePbrMaps } from './usePbr';

export interface StudioFloorProps {
  y?: number;
  radius?: number;
  kind?: SurfaceKind;
  /** Texture repeats across the floor. */
  repeat?: number;
}

/** A round floor with a generated PBR texture that receives shadows, (depth comes from the shadow map and ambient occlusion). */
export function StudioFloor({ y = 0, radius = 12, kind = 'floor', repeat = 6 }: StudioFloorProps) {
  const { tokens } = useSceneEnv();
  const maps = usePbrMaps(
    kind,
    mixColors(tokens.panel, tokens.mute, tokens.dark ? 0.4 : 0.12),
    repeat,
  );
  return (
    <group position={[0, y, 0]} userData={{ blueDesignKeep: true }}>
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
    </group>
  );
}
