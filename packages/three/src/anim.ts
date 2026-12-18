/**
 * anim.ts: animation time and wind for the blueberry scenes.
 *
 * Where it lives: packages/three. The heroes, the bush and the orchard read time from useAnimTime and
 * make their leaves sway with windSway.
 * What it gives you: useAnimTime() is a ref of seconds that stops advancing for reduced motion and while
 * the scene is offscreen (scaledDt, so the global timescale applies). windSway(amount) is an
 * onBeforeCompile hook for a material: it bends instanced vertices in the vertex shader, more the higher
 * they are, so thousands of bushes sway at no CPU cost. useWind() feeds the shared wind clock.
 * Worth knowing: the wind clock is shared by every material, and each scene writes it just before it
 * renders, so two canvases on one page never fight. Reduced motion freezes the clock, so the pose is static.
 */
import { scaledDt } from '@blue-design/tokens';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { WebGLProgramParametersWithUniforms } from 'three';
import { useSceneEnv } from './env';

/** Seconds of animation time that stops advancing for reduced motion and offscreen. */
export function useAnimTime(): React.MutableRefObject<number> {
  const { reducedMotion, active } = useSceneEnv();
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!reducedMotion && active) t.current += scaledDt(Math.min(dt, 0.05));
  });
  return t;
}

/** The wind clock every swaying material reads. */
const WIND_TIME = { value: 0 };

/** Call once per swaying component: copies its animation time into the shared wind clock each frame. */
export function useWind(): React.MutableRefObject<number> {
  const t = useAnimTime();
  useFrame(() => {
    WIND_TIME.value = t.current;
  });
  return t;
}

/**
 * An onBeforeCompile hook that sways a mesh in the wind. The bend grows with height (the instance's
 * own height plus the vertex height), and each instance gets a phase from where it stands.
 */
export function windSway(amount = 0.05) {
  return (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uWindTime = WIND_TIME;
    shader.uniforms.uWindAmp = { value: amount };
    shader.vertexShader = `uniform float uWindTime;\nuniform float uWindAmp;\n${shader.vertexShader.replace(
      '#include <begin_vertex>',
      () => `#include <begin_vertex>
float swPh = 0.0;
float swH = max(position.y, 0.0);
#ifdef USE_INSTANCING
swPh = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.29;
swH += max(instanceMatrix[3].y, 0.0);
#endif
float swB = swH * swH * uWindAmp;
transformed.x += sin(uWindTime * 1.7 + swPh) * swB;
transformed.z += cos(uWindTime * 1.3 + swPh * 1.4) * swB * 0.7;`,
    )}`;
  };
}
