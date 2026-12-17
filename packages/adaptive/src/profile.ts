/**
 * profile.ts: the concrete settings each performance mode turns on or off
 * This is the table that says what "economy" actually means: pixel ratio cap, shadows, anti-aliasing, 3D frame loop, chart animation and polling rate.
 * PROFILES holds one fixed profile per mode, and balanced and economy are written as small changes on top of full.
 * perfProfile() returns the profile for a mode but lets the person's effect toggles switch individual effects off.
 * Each field is a plain value, so dom.ts can write it to the page and adapters.ts can translate it for three.js and charts.
 * Change a number here and every app's behaviour changes with it, so review the effect on mobile before merging.
 */

import {
  DEFAULT_EFFECTS,
  type EffectKey,
  type EffectToggles,
  type PerfMode,
  type PerfProfile,
} from './types';

const FULL: PerfProfile = {
  mode: 'full',
  pixelRatioCap: 2,
  shadows: true,
  ao: true,
  aa: 'smaa',
  targetFps: 60,
  particles: 1,
  animationScale: 1,
  threeEnabled: true,
  threePaused: false,
  threeFrameloop: 'always',
  chartAnimation: true,
  pollingMultiplier: 1,
  blur: true,
};

export const PROFILES: Record<PerfMode, PerfProfile> = {
  full: FULL,
  balanced: {
    ...FULL,
    mode: 'balanced',
    pixelRatioCap: 1.5,
    ao: false,
    aa: 'msaa',
    targetFps: 45,
    particles: 0.6,
    animationScale: 0.6,
    pollingMultiplier: 1.5,
  },
  economy: {
    ...FULL,
    mode: 'economy',
    pixelRatioCap: 1,
    shadows: false,
    ao: false,
    aa: 'none',
    targetFps: 30,
    particles: 0.25,
    animationScale: 0,
    threeFrameloop: 'demand',
    chartAnimation: false,
    pollingMultiplier: 3,
    blur: false,
  },
};

/** The fields each switchable effect group controls. */
const GROUPS: Record<EffectKey, (keyof PerfProfile)[]> = {
  motion: ['animationScale'],
  blur: ['blur'],
  shadows: ['shadows'],
  three: [
    'pixelRatioCap',
    'ao',
    'aa',
    'targetFps',
    'particles',
    'threeEnabled',
    'threePaused',
    'threeFrameloop',
  ],
  charts: ['chartAnimation'],
  polling: ['pollingMultiplier'],
};

/**
 * The numbers for a mode. A group the person switched off keeps its Full values, so
 * "do not reduce blur" works even in economy.
 */
export function perfProfile(mode: PerfMode, effects: EffectToggles = DEFAULT_EFFECTS): PerfProfile {
  const p: PerfProfile = { ...PROFILES[mode] };
  const target = p as unknown as Record<string, unknown>;
  for (const key of Object.keys(GROUPS) as EffectKey[]) {
    if (effects[key]) continue;
    for (const f of GROUPS[key]) target[f] = FULL[f];
  }
  return p;
}
