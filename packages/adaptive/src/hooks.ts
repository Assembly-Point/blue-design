/**
 * hooks.ts: React hooks that let components follow the adaptive performance state
 * Components should not poll for the mode, so this file gives them React hooks that re-render exactly when something changes.
 * useAdaptive returns the whole AdaptiveState, usePerfMode returns only the current mode, and usePerfProfile returns the full profile.
 * They all read the shared controller from adaptive.ts through useSyncExternalStore, which is the safe React 18 way to read outside state.
 * The first hook to mount starts the controller, so an app that never uses these hooks never starts the sampling loop.
 * Use the narrowest hook you need, because a component that reads the whole state re-renders on every change.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { getAdaptive, startAdaptive } from './adaptive';
import { perfProfile } from './profile';
import type { AdaptiveState, PerfMode, PerfProfile } from './types';

/** Starts frame sampling and device watching for as long as something on the page uses adaptive performance. */
let users = 0;
let stopAll: (() => void) | null = null;
function useRunning(): void {
  useEffect(() => {
    users += 1;
    if (users === 1) stopAll = startAdaptive();
    return () => {
      users -= 1;
      if (users === 0) {
        stopAll?.();
        stopAll = null;
      }
    };
  }, []);
}

const serverState = (): AdaptiveState => getAdaptive().getState();

/** Everything: mode, signals, fps, undo. For the panel and badge. */
export function useAdaptive(): AdaptiveState {
  useRunning();
  const c = getAdaptive();
  return useSyncExternalStore(c.subscribe, c.getState, serverState);
}

/** The mode in force: 'full', 'balanced' or 'economy'. Re-renders only when it changes. */
export function usePerfMode(): PerfMode {
  useRunning();
  const c = getAdaptive();
  return useSyncExternalStore(
    c.subscribe,
    () => c.getState().mode,
    () => 'full',
  );
}

/** The numbers for the current mode (pixel ratio cap, shadows, particle count, polling multiplier...). */
export function usePerfProfile(): PerfProfile {
  const s = useAdaptive();
  return perfProfile(s.mode, s.effects);
}
