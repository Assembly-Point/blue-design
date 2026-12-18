/**
 * index.ts: the public door of @blue-design/adaptive
 * Apps import everything from this file, so it is the list of what the package promises to keep stable.
 * It re-exports the React components (BatteryLeaf, EconomyBadge, the panel pieces), the hooks and the feedback connector.
 * It also re-exports core.ts, which holds the React-free rules and types.
 * Do not import from the other files directly in an app: that would tie the app to internal names that may change.
 * When you add a component or a hook, add it here or no app can reach it.
 */

export { BatteryLeaf } from './BatteryLeaf';
export * from './core';
export { EconomyBadge, EconomyButton } from './EconomyBadge';
export { connectAdaptiveToFeedback } from './feedback';
export { useAdaptive, usePerfMode, usePerfProfile } from './hooks';
export {
  AdaptivePerformancePanel,
  DeviceSimulator,
  EffectToggles as EffectTogglesList,
  ModeIcon,
  ModeSwitch,
  PerformanceSettings,
  SignalList,
  UndoStrip,
  WhyList,
} from './Panel';
export {
  connectAdaptiveToParticles,
  PARTICLE_QUALITY,
  particleQualityFor,
} from './particleQuality';
