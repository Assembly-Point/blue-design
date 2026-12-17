import { localAdapter } from '@apds/core/storage';
import { useCallback, useSyncExternalStore } from 'react';
import { type BlueFilter, filterOpacity } from './blueFilter';
import { createThemeStore, type Mode, resolveMode, type Store, type ThemeState } from './theme';
import { installTimescale } from './timescale';
import { createUnitsStore, type UnitsState } from './units';

const browser = typeof window !== 'undefined';
const storage = browser ? localAdapter() : undefined;

export const themeStore: Store<ThemeState> = createThemeStore(
  storage,
  browser ? document.documentElement : undefined,
);
export const unitsStore: Store<UnitsState> = createUnitsStore(storage);
if (browser) installTimescale();

function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

function useSystemDark(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(DARK_QUERY);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
}

export function useTheme() {
  const state = useStore(themeStore);
  const systemDark = useSystemDark();
  const set = useCallback((patch: Partial<ThemeState>) => themeStore.set(patch), []);
  const setMode = useCallback((mode: Mode) => themeStore.set({ mode }), []);
  const setBlue = useCallback(
    (patch: Partial<BlueFilter>) =>
      themeStore.set((s) => ({ ...s, blue: { ...s.blue, ...patch } })),
    [],
  );
  return { ...state, resolvedMode: resolveMode(state.mode, systemDark), set, setMode, setBlue };
}

export function useUnits() {
  const { units } = useStore(unitsStore);
  return { units, setUnits: (u: UnitsState['units']) => unitsStore.set({ units: u }) };
}

/** Current overlay opacity; re-evaluated every 30 s so the automatic window switches on its own. */
export function useFilterOpacity(): number {
  const { blue } = useTheme();
  // Subscribing re-renders every 30 s, which re-evaluates the automatic window.
  useSyncExternalStore(
    (cb) => {
      const id = setInterval(cb, 30_000);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / 30_000),
    () => 0,
  );
  return filterOpacity(new Date(), blue);
}
