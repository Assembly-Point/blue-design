/**
 * core.ts: the React-free entry point of the adaptive performance package
 * Some packages only need the numbers and rules, not the React components, so they import from here.
 * Examples are the three.js scenes and the chart code, which both need the quality tier and the profile but nothing visual.
 * Everything exported here must stay free of React and DOM dependencies, so it can run in Node tests and in workers.
 * index.ts re-exports this file and adds the React pieces, so apps usually import from the package root instead.
 * Keep this list short and deliberate: each new export becomes a promise to every consumer.
 */

export {
  type ThreeTier,
  toChartMotion,
  toPollInterval,
  toThreeQuality,
} from './adapters';
export {
  getAdaptive,
  getPerfMode,
  resetAdaptive,
  startAdaptive,
  subscribePerfMode,
} from './adaptive';
export * from './controller';
export { applyToRoot, type RootLike, syncAutoplay } from './dom';
export { browserEnv, probeGpuRenderer } from './env';
export { FrameSampler } from './frames';
export * from './messages';
export { PROFILES, perfProfile } from './profile';
export * from './signals';
export * from './storage';
export * from './types';
