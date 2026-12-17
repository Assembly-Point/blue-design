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
