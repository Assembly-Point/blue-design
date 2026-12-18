/**
 * settings.ts: the types and the saved settings of the mouse drawing page.
 *
 * Where it lives: apps/site/src/inputs/mouse. Every other file in the folder reads these types.
 * What it does: names the points a stroke is made of (Pt), the choices for smoothing, interpolation
 * and prediction, and the brush settings with their allowed ranges. normalizeSettings turns anything
 * read from storage into a valid settings object, so a bad or old saved value never reaches the canvas.
 * Gotcha: ranges live in RANGES only. The sliders, the clamp and the tests all read it.
 */
import { registerKey } from '@blue-design/core/storage';

/** One sample of the pointer: position in CSS pixels, time in ms, pressure (or speed width) 0 to 1. */
export interface Pt {
  x: number;
  y: number;
  t: number;
  p: number;
}

export const TOOLS = ['pen', 'eraser'] as const;
export const SMOOTH_KINDS = ['off', 'ema', 'average', 'oneEuro', 'string'] as const;
export const INTERP_KINDS = ['off', 'linear', 'quadratic', 'catmull'] as const;
export const PREDICT_KINDS = ['off', 'velocity', 'acceleration', 'native'] as const;
export const WIDTH_KINDS = ['fixed', 'pressure', 'speed'] as const;

export type Tool = (typeof TOOLS)[number];
export type SmoothKind = (typeof SMOOTH_KINDS)[number];
export type InterpKind = (typeof INTERP_KINDS)[number];
export type PredictKind = (typeof PREDICT_KINDS)[number];
export type WidthKind = (typeof WIDTH_KINDS)[number];

/** Allowed [min, max] of every number setting. */
export const RANGES = {
  size: [1, 64],
  opacity: [0.05, 1],
  widthMin: [0.05, 1],
  smoothAmount: [0, 1],
  minCutoff: [0.05, 10],
  beta: [0, 0.1],
  spacing: [0.5, 12],
  lookahead: [0, 120],
  damping: [0, 1],
} as const;

export interface BrushSettings {
  tool: Tool;
  /** A #rrggbb colour, or "auto" for the text colour of the page at the moment the stroke starts. */
  color: string;
  size: number;
  opacity: number;
  widthBy: WidthKind;
  /** The thinnest width, as a share of size, when pressure or speed is at its lowest. */
  widthMin: number;
  smooth: SmoothKind;
  smoothAmount: number;
  /** One Euro filter: cut-off in Hz at rest, and how much speed opens it up. */
  minCutoff: number;
  beta: number;
  interp: InterpKind;
  /** Distance in px between the samples that interpolation adds. */
  spacing: number;
  predict: PredictKind;
  /** How far ahead the prediction looks, in ms. */
  lookahead: number;
  /** How fast the predicted motion fades out, 0 (never) to 1 (quickly). */
  damping: number;
  /** Read every pointer position the browser batched between two frames. */
  coalesced: boolean;
  showRaw: boolean;
  showControl: boolean;
  showPrediction: boolean;
}

export const DEFAULT_SETTINGS: BrushSettings = {
  tool: 'pen',
  color: 'auto',
  size: 8,
  opacity: 1,
  widthBy: 'fixed',
  widthMin: 0.25,
  smooth: 'oneEuro',
  smoothAmount: 0.5,
  minCutoff: 1.5,
  beta: 0.02,
  interp: 'catmull',
  spacing: 2,
  predict: 'velocity',
  lookahead: 40,
  damping: 0.3,
  coalesced: true,
  showRaw: false,
  showControl: false,
  showPrediction: false,
};

export const PRESET_IDS = ['raw', 'smooth', 'ink'] as const;
export type PresetId = (typeof PRESET_IDS)[number];

/** Quick starts for the filters. They leave the brush (colour, size, opacity) alone. */
export const PRESETS: Record<PresetId, Partial<BrushSettings>> = {
  raw: { smooth: 'off', interp: 'off', predict: 'off', widthBy: 'fixed' },
  smooth: {
    smooth: 'oneEuro',
    minCutoff: 1.5,
    beta: 0.02,
    interp: 'catmull',
    spacing: 2,
    predict: 'velocity',
    lookahead: 40,
    damping: 0.3,
    widthBy: 'fixed',
  },
  ink: {
    smooth: 'ema',
    smoothAmount: 0.55,
    interp: 'quadratic',
    spacing: 1.5,
    predict: 'acceleration',
    lookahead: 30,
    damping: 0.5,
    widthBy: 'speed',
    widthMin: 0.2,
  },
};

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;

const num = (key: keyof typeof RANGES, v: unknown, fallback: number): number => {
  const [lo, hi] = RANGES[key];
  return typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
};

const flag = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

const HEX = /^#[0-9a-f]{6}$/i;

/** Turns any stored value into valid settings; unknown or out of range fields fall back to the default. */
export function normalizeSettings(raw: unknown): BrushSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    tool: pick(TOOLS, r.tool, d.tool),
    color:
      typeof r.color === 'string' && (r.color === 'auto' || HEX.test(r.color)) ? r.color : d.color,
    size: num('size', r.size, d.size),
    opacity: num('opacity', r.opacity, d.opacity),
    widthBy: pick(WIDTH_KINDS, r.widthBy, d.widthBy),
    widthMin: num('widthMin', r.widthMin, d.widthMin),
    smooth: pick(SMOOTH_KINDS, r.smooth, d.smooth),
    smoothAmount: num('smoothAmount', r.smoothAmount, d.smoothAmount),
    minCutoff: num('minCutoff', r.minCutoff, d.minCutoff),
    beta: num('beta', r.beta, d.beta),
    interp: pick(INTERP_KINDS, r.interp, d.interp),
    spacing: num('spacing', r.spacing, d.spacing),
    predict: pick(PREDICT_KINDS, r.predict, d.predict),
    lookahead: num('lookahead', r.lookahead, d.lookahead),
    damping: num('damping', r.damping, d.damping),
    coalesced: flag(r.coalesced, d.coalesced),
    showRaw: flag(r.showRaw, d.showRaw),
    showControl: flag(r.showControl, d.showControl),
    showPrediction: flag(r.showPrediction, d.showPrediction),
  };
}

/** Saved on this device, listed in "export my data" and removed by "delete my data". */
const settingsKey = registerKey<BrushSettings>({
  key: 'ap.inputs.mouse',
  version: 1,
  label: 'Mouse drawing settings',
  fallback: DEFAULT_SETTINGS,
  migrate: (old) => normalizeSettings(old),
});

export const loadSettings = (): BrushSettings => normalizeSettings(settingsKey.get());

export const saveSettings = (s: BrushSettings): void => {
  settingsKey.set(s);
};
