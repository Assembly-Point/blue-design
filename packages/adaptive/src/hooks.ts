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
