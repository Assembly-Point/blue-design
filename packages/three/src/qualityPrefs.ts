/**
 * qualityPrefs.ts: the person's graphics choices (tier, anti-aliasing, resolution, shadows) and how
 * they are saved.
 *
 * Where it lives: packages/three, between quality.ts (the presets) and qualityStore.ts (the live
 * state). It is pure logic, so the save format can be tested without a browser canvas.
 *
 * What it gives you: QualityPrefs holds each choice, where 'auto' means "let the device decide" (see
 * Auto and Toggle). DEFAULT_PREFS is all-auto. parseStored() reads what was saved, falling back to the
 * defaults for anything missing or broken. advise() holds the rule that suggests a lower tier.
 *
 * Worth knowing: the saved value lives under PREFS_KEY with PREFS_VERSION. Bump the version when the
 * shape changes, so an old save never crashes a new build (it is ignored, not migrated).
 */
import { registerKey } from '@blue-design/core/storage';
import {
  type AaMode,
  QUALITY_PRESETS,
  type QualitySettings,
  type QualityTier,
  TIERS,
} from './quality';

export const PREFS_KEY = 'apds.three.quality';
export const PREFS_VERSION = 1;

// Written by serializePrefs (its own versioned text), read by parseStored; the registry makes it exportable.
registerKey({
  key: PREFS_KEY,
  version: PREFS_VERSION,
  label: '3D quality preferences',
  fallback: null,
  format: 'json',
});

export type Auto<T> = 'auto' | T;
export type Toggle = Auto<'on' | 'off'>;

export interface QualityPrefs {
  preset: Auto<QualityTier>;
  shadows: Toggle;
  ao: Toggle;
  aa: Auto<AaMode>;
  bloom: Toggle;
  /** Max pixel ratio. 0 keeps the tier default. */
  resolution: 0 | 0.75 | 1 | 1.5 | 2;
}

export const DEFAULT_PREFS: QualityPrefs = {
  preset: 'auto',
  shadows: 'auto',
  ao: 'auto',
  aa: 'auto',
  bloom: 'auto',
  resolution: 0,
};

export const RESOLUTIONS = [0, 0.75, 1, 1.5, 2] as const;
const TOGGLES: readonly Toggle[] = ['auto', 'on', 'off'];
const AAS: readonly Auto<AaMode>[] = ['auto', 'none', 'msaa', 'smaa'];
const PRESETS: readonly Auto<QualityTier>[] = ['auto', ...TIERS];

function pick<T>(list: readonly T[], raw: unknown, fallback: T): T {
  return list.includes(raw as T) ? (raw as T) : fallback;
}

/** Unknown or missing keys fall back to defaults, so old or hand-edited storage never breaks a page. */
export function normalizePrefs(raw: unknown): QualityPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFS };
  const o = raw as Record<string, unknown>;
  return {
    preset: pick(PRESETS, o.preset, 'auto'),
    shadows: pick(TOGGLES, o.shadows, 'auto'),
    ao: pick(TOGGLES, o.ao, 'auto'),
    aa: pick(AAS, o.aa, 'auto'),
    bloom: pick(TOGGLES, o.bloom, 'auto'),
    resolution: pick(RESOLUTIONS, o.resolution, 0),
  };
}

/** Stored shape is `{ v, prefs }`; a different version is dropped, not migrated blindly. */
export function parseStored(json: string | null): QualityPrefs {
  if (!json) return { ...DEFAULT_PREFS };
  try {
    const parsed = JSON.parse(json) as { v?: unknown; prefs?: unknown };
    if (parsed.v !== PREFS_VERSION) return { ...DEFAULT_PREFS };
    return normalizePrefs(parsed.prefs);
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function serializePrefs(prefs: QualityPrefs): string {
  return JSON.stringify({ v: PREFS_VERSION, prefs });
}

const on = (t: Toggle, auto: boolean) => (t === 'auto' ? auto : t === 'on');

/**
 * Merge a base tier with the player's per-key overrides.
 * Asking for AA smaa/ao needs the post chain; msaa is a context attribute.
 */
export function applyPrefs(base: QualitySettings, prefs: QualityPrefs): QualitySettings {
  const tier = prefs.preset === 'auto' ? base.tier : prefs.preset;
  const start = prefs.preset === 'auto' ? base : QUALITY_PRESETS[tier];
  const aa = prefs.aa === 'auto' ? start.aa : prefs.aa;
  const shadows = on(prefs.shadows, start.shadows);
  const ao = on(prefs.ao, start.ao);
  const bloom = on(prefs.bloom, start.bloom);
  const dpr: [number, number] =
    prefs.resolution === 0 ? start.dpr : [Math.min(1, prefs.resolution), prefs.resolution];
  return {
    ...start,
    aa,
    antialias: aa === 'msaa',
    shadows,
    ao,
    aoSamples: ao ? Math.max(start.aoSamples, 8) : 0,
    bloom,
    dpr,
    reason: prefs.preset === 'auto' ? start.reason : `user-${tier}`,
  };
}

/** Frame time above which a page is slow (about 42 fps). */
export const SLOW_MS = 24;
/** The slowness must last this long before anything changes (model: Chess perfAdvisor). */
export const SUSTAIN_MS = 4000;
/** Minimum gap between two automatic changes. */
export const GAP_MS = 45000;

export interface AdvisorState {
  slowSince: number | null;
  lastChange: number;
}

export const ADVISOR_START: AdvisorState = {
  slowSince: null,
  lastChange: Number.NEGATIVE_INFINITY,
};

/**
 * Feed one smoothed frame time at time `now` (ms). Returns the next state and whether to step down.
 * Never steps below `low`; speaks at most once per GAP_MS; a fast frame resets the clock.
 */
export function advise(
  state: AdvisorState,
  frameMs: number,
  now: number,
  tier: QualityTier,
): { state: AdvisorState; step: boolean } {
  if (tier === 'low' || frameMs <= SLOW_MS) {
    return { state: { ...state, slowSince: null }, step: false };
  }
  const since = state.slowSince ?? now;
  const sustained = now - since >= SUSTAIN_MS;
  const gapOk = now - state.lastChange >= GAP_MS;
  if (sustained && gapOk) return { state: { slowSince: null, lastChange: now }, step: true };
  return { state: { ...state, slowSince: since }, step: false };
}
