/**
 * env.ts: the shared settings every 3D component reads from its scene (colours, quality, motion).
 *
 * Where it lives: packages/three. Scene.tsx provides the values through EnvCtx, and each component
 * (lights, floors, heroes, map) reads them through useSceneEnv().
 *
 * What it gives you: SceneEnv holds the tokens (colours from the page theme), the quality settings
 * for the device and the reducedMotion flag. useSceneEnv() returns them to any child of a Scene.
 *
 * Worth knowing: this is the reason 3D components take no colour or quality props. Change the theme
 * or the quality in one place, and every model in the scene follows.
 */
import { createContext, useContext } from 'react';
import type { QualitySettings } from './quality';
import type { SceneTokens } from './tokens';

export interface SceneEnv {
  tokens: SceneTokens;
  quality: QualitySettings;
  reducedMotion: boolean;
  /** False while offscreen: animate nothing. */
  active: boolean;
}

export const EnvCtx = createContext<SceneEnv | null>(null);

/** Token, quality and motion state for the scene a component lives in. */
export function useSceneEnv(): SceneEnv {
  const v = useContext(EnvCtx);
  if (!v) throw new Error('useSceneEnv must be used inside <Scene>');
  return v;
}
