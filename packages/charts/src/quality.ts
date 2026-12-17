/**
 * quality.ts: graphics quality settings for 3D and canvas charts, with an automatic choice.
 *
 * Context: APDS apps run on phones and laptops alike, so the same scene needs different render
 * costs. GraphicsQuality.tsx shows these settings to the user, and the PerfPanel can step them
 * down automatically (see advisor.ts).
 * Problem it solves: pick a sensible default with no user action, while letting the user override
 * any single setting (resolution, fps cap, antialiasing, shadows, effects).
 * What it implements: three tiers (low, medium, high) with preset values in PRESETS, probeTier
 * (guesses a tier from the GPU name, memory, cores and pixel ratio, with a plain-language reason),
 * resolveQuality (combines the preset with per-key overrides into concrete settings), and
 * parsePrefs (reads the stored preferences and falls back to defaults if the data is invalid).
 * Gotcha: "auto" means "use what the probe or the advisor picked", and a manual override always
 * wins over the preset.
 */
/** Graphics quality: probe a tier, resolve "auto" plus per-key overrides into concrete settings. */

export type Tier = 'low' | 'medium' | 'high';
export interface GfxSettings {
  /** Render resolution scale. */
  resolution: number;
  /** 0 = uncapped. */
  fpsCap: number;
  antialias: boolean;
  shadows: boolean;
  effects: boolean;
}
export type Preset = 'auto' | Tier;
export type Override<T> = 'auto' | T;
export interface GfxPrefs {
  preset: Preset;
  overrides: { [K in keyof GfxSettings]: Override<GfxSettings[K]> };
}

export const PRESETS: Record<Tier, GfxSettings> = {
  low: { resolution: 0.75, fpsCap: 30, antialias: false, shadows: false, effects: false },
  medium: { resolution: 1, fpsCap: 60, antialias: true, shadows: false, effects: true },
  high: { resolution: 1.5, fpsCap: 0, antialias: true, shadows: true, effects: true },
};
export const RESOLUTIONS = [0.5, 0.75, 1, 1.5, 2];
export const FPS_CAPS = [0, 30, 60, 120];
export const DEFAULT_PREFS: GfxPrefs = {
  preset: 'auto',
  overrides: {
    resolution: 'auto',
    fpsCap: 'auto',
    antialias: 'auto',
    shadows: 'auto',
    effects: 'auto',
  },
};

export interface ProbeInput {
  renderer?: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  devicePixelRatio?: number;
}
const WEAK_GPU =
  /swiftshader|llvmpipe|software|mali-4|adreno \(tm\) [23]\d\d|intel.*(hd|uhd) graphics [2-4]/i;
const BEEFY_GPU = /rtx|radeon rx [5-9]|geforce (gtx )?(16|20|30|40|50)|apple m\d|arc a\d/i;

/** Pick a tier from what the browser reveals, with a human reason. Pure, no WebGL needed. */
export function probeTier(i: ProbeInput): { tier: Tier; reason: string } {
  const r = i.renderer ?? '';
  if (WEAK_GPU.test(r)) return { tier: 'low', reason: 'software or weak GPU' };
  if ((i.deviceMemory ?? 8) <= 2 || (i.hardwareConcurrency ?? 8) <= 2)
    return { tier: 'low', reason: 'limited memory or cores' };
  if (BEEFY_GPU.test(r) && (i.deviceMemory ?? 8) >= 8)
    return { tier: 'high', reason: 'discrete GPU' };
  if ((i.devicePixelRatio ?? 1) >= 3 && !BEEFY_GPU.test(r))
    return { tier: 'medium', reason: 'dense screen, unknown GPU' };
  return { tier: 'medium', reason: 'default for this device' };
}

export interface Resolved {
  settings: GfxSettings;
  tier: Tier;
  reason: string;
  /** keys whose value comes from a manual override */
  overridden: Array<keyof GfxSettings>;
}

/** Resolve prefs: preset (auto uses the probed tier or the advisor's level), then per-key overrides. */
export function resolveQuality(prefs: GfxPrefs, probed: { tier: Tier; reason: string }): Resolved {
  const tier = prefs.preset === 'auto' ? probed.tier : prefs.preset;
  const settings: GfxSettings = { ...PRESETS[tier] };
  const overridden: Array<keyof GfxSettings> = [];
  for (const k of Object.keys(prefs.overrides) as Array<keyof GfxSettings>) {
    const o = prefs.overrides[k];
    if (o !== 'auto') {
      (settings as unknown as Record<string, unknown>)[k] = o;
      overridden.push(k);
    }
  }
  return {
    settings,
    tier,
    reason: prefs.preset === 'auto' ? probed.reason : 'chosen by you',
    overridden,
  };
}

export const isDefaultPrefs = (p: GfxPrefs) =>
  p.preset === 'auto' && Object.values(p.overrides).every((v) => v === 'auto');

/** Parse stored prefs defensively; anything invalid falls back to the default. */
export function parsePrefs(raw: string | null): GfxPrefs {
  try {
    const j = JSON.parse(raw ?? '') as Partial<GfxPrefs>;
    const preset: Preset = ['auto', 'low', 'medium', 'high'].includes(j.preset as string)
      ? (j.preset as Preset)
      : 'auto';
    const o = { ...DEFAULT_PREFS.overrides };
    const src = (j.overrides ?? {}) as Record<string, unknown>;
    if (src.resolution === 'auto' || RESOLUTIONS.includes(src.resolution as number))
      o.resolution = src.resolution as Override<number>;
    if (src.fpsCap === 'auto' || FPS_CAPS.includes(src.fpsCap as number))
      o.fpsCap = src.fpsCap as Override<number>;
    for (const k of ['antialias', 'shadows', 'effects'] as const)
      if (src[k] === 'auto' || typeof src[k] === 'boolean') o[k] = src[k] as Override<boolean>;
    return { preset, overrides: o };
  } catch {
    return DEFAULT_PREFS;
  }
}
