/**
 * Lighting.tsx: the default light rig every 3D scene in Blue Design starts from.
 *
 * Where it lives: packages/three. Scene.tsx mounts it (it is exported there as SceneLights), so
 * an app gets a sensible studio light without writing any lighting code.
 *
 * What it gives you: <Lighting extent intensity /> adds a key light whose shadow covers an area of
 * half-size "extent", plus an environment reflection built from drei's Environment and Lightformer
 * shapes. intensity is an overall multiplier.
 *
 * Worth knowing: the shadow area is only as big as extent, so a bigger scene needs a bigger value
 * or its shadows will stop at the edge. The lights read the quality tier through useSceneEnv, so
 * shadow and environment detail drop on economy devices.
 */
import { Environment, Lightformer } from '@react-three/drei';
import { useSceneEnv } from './env';

export interface LightingProps {
  /** Half-size of the area the key light shadow covers. */
  extent?: number;
  /** Overall multiplier. */
  intensity?: number;
}

/**
 * Studio rig, all colours from the tokens: warm key with a tuned shadow map, cool fill, accent rim,
 * a hemisphere for ambient, and a generated environment (softboxes drawn into a cube map, no file, no network)
 * for reflections and image based lighting.
 */
export function Lighting({ extent = 8, intensity = 1 }: LightingProps) {
  const { tokens, quality } = useSceneEnv();
  const k = (tokens.dark ? 1 : 1.25) * intensity;
  const size = quality.shadowMapSize;
  return (
    <>
      <hemisphereLight args={[tokens.fg, tokens.panel, (tokens.dark ? 0.35 : 0.6) * intensity]} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.5 * k}
        color={tokens.dark ? '#ffe9d0' : '#fff6e8'}
        castShadow={quality.shadows}
        shadow-mapSize={[size, size]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.03}
        shadow-radius={quality.shadowSoft ? 4 : 1.5}
        shadow-camera-near={0.5}
        shadow-camera-far={extent * 4}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
      />
      <directionalLight position={[-6, 3, 2]} intensity={0.45 * k} color="#bcd4ff" />
      <directionalLight position={[-2, 4, -6]} intensity={0.9 * k} color={tokens.acc} />
      {quality.ibl && (
        <Environment
          resolution={128}
          frames={1}
          environmentIntensity={(tokens.dark ? 0.55 : 0.8) * intensity}
        >
          <Lightformer
            form="rect"
            intensity={2.2}
            color={tokens.fg}
            position={[0, 5, 0]}
            rotation-x={Math.PI / 2}
            scale={[10, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#ffffff"
            position={[-5, 2, 3]}
            rotation-y={Math.PI / 2.5}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color={tokens.acc}
            position={[5, 1, -4]}
            rotation-y={-Math.PI / 2.5}
            scale={[6, 2, 1]}
          />
          <Lightformer
            form="ring"
            intensity={0.8}
            color={tokens.panel}
            position={[0, -2, 0]}
            rotation-x={-Math.PI / 2}
            scale={8}
          />
        </Environment>
      )}
    </>
  );
}
