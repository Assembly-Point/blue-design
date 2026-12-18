/**
 * index.ts: public entry point of the onboarding system (the first-run tour of an app)
 *
 * Context: a new person opening a Blue Design app should get a short, skippable tour that remembers where
 * they stopped, and that can be replayed from Settings. Apps import the tour from '@blue-design/systems' and
 * never from these files.
 * What it exposes: the step model (model), the tour screens (Onboarding and OnboardingFlow), the
 * first-run helpers for a cold start (coldStart), the saved progress (progress) and the step list
 * helpers (steps), which read and write the ?step= value in the URL.
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */

export * from './coldStart';
export * from './model';
export * from './Onboarding';
export * from './OnboardingFlow';
export * from './progress';
export * from './steps';
