/**
 * theme.ts: the theme of every Blue Design app: the skins, the light, dark or automatic mode, and the text scale.
 *
 * Context: the same app can look different for each person (a skin, a mode, a bigger text). The
 * choice is stored in the browser and written onto <html> as attributes, so the token CSS, written
 * once for the whole suite, does the rest. firstPaint.ts applies the saved choice before first paint.
 * What it implements: the lists of valid values (SKINS, MODES, SCALES) and their types, the theme
 * state, the stored key names (THEME_KEY and the older LEGACY_THEME_KEY), and createThemeStore and
 * resolveMode (the store that keeps the choice and the function that turns "auto" into light or dark
 * from the system setting). The blue-light filter settings are kept alongside the theme.
 * Gotcha: a value outside these lists is never written to <html>. Add a new skin here and in the CSS
 * together, or it will silently fall back to the default.
 */
import { registerKey } from '@blue-design/core/storage';
import { type BlueFilter, DEFAULT_FILTER, normalizeFilter } from './blueFilter';
import { type CustomColors, NO_CUSTOM_COLORS, normalizeCustom } from './customColors';

export const SKINS = [
  'default',
  'retro',
  'glass',
  'soft',
  'candy',
  'arctic',
  'sable',
  'violet',
  'rose',
  'foret',
  // App skins: the looks of the owner's apps, for a port that keeps its face.
  'folding',
  'storage',
  'bluelist',
  'hexalt',
  'chess',
  'assembly-point',
] as const;
export type Skin = (typeof SKINS)[number];

export const MODES = ['light', 'dark', 'auto'] as const;
export type Mode = (typeof MODES)[number];

export const SCALES = [50, 60, 70, 80, 90, 100, 115, 130] as const;
export type Scale = (typeof SCALES)[number];

/** 'system' follows the OS reduced-motion setting; 'reduce' turns the motion off in this app. */
export const MOTIONS = ['system', 'reduce'] as const;
export type Motion = (typeof MOTIONS)[number];

export const DENSITIES = ['comfortable', 'compact'] as const;
export type Density = (typeof DENSITIES)[number];

export interface ThemeState {
  skin: Skin;
  mode: Mode;
  scale: Scale;
  motion: Motion;
  density: Density;
  blue: BlueFilter;
  /** The person's own colours, per mode (see customColors.ts). */
  custom: CustomColors;
}

export const THEME_KEY = 'ap.theme';

/** Older storage key of the former @blue-design/ui store: zustand persist, `{ state: { theme: 'light' | 'dark' } }`. */
export const LEGACY_THEME_KEY = 'apds:theme';

export const DEFAULT_THEME: ThemeState = {
  skin: 'default',
  mode: 'auto',
  scale: 100,
  motion: 'system',
  density: 'comfortable',
  blue: DEFAULT_FILTER,
  custom: NO_CUSTOM_COLORS,
};

// Bare JSON, not an envelope: the first-paint script in <head> reads this key with no library.
registerKey({
  key: THEME_KEY,
  version: 1,
  label: 'Theme (skin, mode, scale, blue-light filter)',
  fallback: DEFAULT_THEME,
  format: 'json',
});
registerKey({
  key: LEGACY_THEME_KEY,
  version: 1,
  label: 'Theme (older key)',
  fallback: null,
  format: 'json',
  exportable: false,
});

const pick = <T extends string | number>(list: readonly T[], v: unknown, fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;

/** Validate untrusted stored data field by field. */
export function normalizeTheme(raw: unknown): ThemeState {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    skin: pick(SKINS, r.skin, DEFAULT_THEME.skin),
    mode: pick(MODES, r.mode, DEFAULT_THEME.mode),
    scale: pick(SCALES, r.scale, DEFAULT_THEME.scale),
    motion: pick(MOTIONS, r.motion, DEFAULT_THEME.motion),
    density: pick(DENSITIES, r.density, DEFAULT_THEME.density),
    blue: normalizeFilter(r.blue),
    custom: normalizeCustom(r.custom),
  };
}

export function resolveMode(mode: Mode, systemDark: boolean): 'light' | 'dark' {
  return mode === 'auto' ? (systemDark ? 'dark' : 'light') : mode;
}

/** The subset of Element that applyTheme needs, so it can be tested without a DOM. */
export interface ThemeTarget {
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  /** Present on a real element: lets a later switch fade instead of snap. */
  classList?: { add(c: string): void; remove(c: string): void };
}

const FADE_CLASS = 'ap-theme-fade';
const FADE_MS = 600; // must exceed --ap-theme-fade-dur, or removing the class cuts the fade short

/** Adds a short-lived class so every colour change eases (see tokens.css), then removes it. */
function fadeTheme(target: ThemeTarget): void {
  if (!target.classList) return;
  target.classList.add(FADE_CLASS);
  setTimeout(() => target.classList?.remove(FADE_CLASS), FADE_MS);
}

/**
 * Writes data-skin, data-mode (absent for auto, so the OS decides), data-scale, and the motion and
 * density choices. Motion and density are absent at their defaults, so the CSS only has to answer
 * the non-default case.
 */
export function applyTheme(target: ThemeTarget, state: ThemeState): void {
  target.setAttribute('data-skin', state.skin);
  if (state.mode === 'auto') target.removeAttribute('data-mode');
  else target.setAttribute('data-mode', state.mode);
  target.setAttribute('data-scale', String(state.scale));
  if (state.motion === 'reduce') target.setAttribute('data-motion', 'reduce');
  else target.removeAttribute('data-motion');
  if (state.density === 'compact') target.setAttribute('data-density', 'compact');
  else target.removeAttribute('data-density');
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Reads the mode saved under the old key, so people keep their choice after the stores merged. */
function legacyMode(storage: KeyValueStorage | undefined): Mode | null {
  try {
    const old = storage?.getItem(LEGACY_THEME_KEY);
    const mode = old ? JSON.parse(old)?.state?.theme : null;
    return mode === 'light' || mode === 'dark' ? mode : null;
  } catch {
    return null;
  }
}

export function loadTheme(storage: KeyValueStorage | undefined): ThemeState {
  try {
    const text = storage?.getItem(THEME_KEY);
    if (!text) {
      const mode = legacyMode(storage);
      return normalizeTheme(mode ? { mode } : null);
    }
    return normalizeTheme(JSON.parse(text));
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(storage: KeyValueStorage | undefined, state: ThemeState): void {
  try {
    storage?.setItem(THEME_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the theme still applies for this session.
  }
}

export interface Store<T> {
  get(): T;
  set(patch: Partial<T> | ((s: T) => T)): void;
  subscribe(fn: () => void): () => void;
}

/** Tiny external store, compatible with useSyncExternalStore. */
export function createStore<T extends object>(
  initial: T,
  normalize: (v: unknown) => T,
  onChange?: (s: T) => void,
): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      const next = normalize(typeof patch === 'function' ? patch(state) : { ...state, ...patch });
      state = next;
      onChange?.(next);
      for (const fn of listeners) fn();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function createThemeStore(
  storage?: KeyValueStorage,
  target?: ThemeTarget,
): Store<ThemeState> {
  const initial = loadTheme(storage);
  if (target) applyTheme(target, initial);
  return createStore(initial, normalizeTheme, (s) => {
    saveTheme(storage, s);
    if (target) {
      fadeTheme(target);
      applyTheme(target, s);
    }
  });
}
