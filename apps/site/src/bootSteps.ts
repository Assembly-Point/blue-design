/**
 * bootSteps.ts: which start-up steps the splash shows, and in what state, for each phase of loading.
 *
 * Where it lives: apps/site/src. main.tsx calls it on every phase change.
 * What it does: maps the phase ("code" while the app chunk downloads, "page" while the services start,
 * "failed" when the chunk did not load) to the steps list SplashScreen draws. No timers: a step is
 * done only when its work really finished.
 */
import type { SplashStep } from '@apds/ui';

export type BootPhase = 'code' | 'page' | 'failed';

export interface BootLabels {
  code: string;
  page: string;
}

export function bootSteps(phase: BootPhase, labels: BootLabels): SplashStep[] {
  return [
    {
      id: 'code',
      label: labels.code,
      state: phase === 'code' ? 'running' : phase === 'failed' ? 'error' : 'done',
    },
    { id: 'page', label: labels.page, state: phase === 'page' ? 'running' : 'pending' },
  ];
}
