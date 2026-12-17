/** React-free entry: what other packages (three, charts) import. */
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
