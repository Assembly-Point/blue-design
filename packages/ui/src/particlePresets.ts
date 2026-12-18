/**
 * particlePresets.ts: the named particle effects Blue Design offers (sparkle, confetti, fireworks,
 * snow, embers, bubbles, hearts, stardust, fireflies).
 *
 * Where it lives: packages/ui, between the engine (particleEngine.ts) and the callers
 * (ParticlesCanvas.tsx, particleApi.ts). It holds the design of each effect, not the drawing code.
 *
 * What it gives you: PRESETS maps each name to a label, a short "best used for" note, a
 * burst function for one-off effects and, for some presets, an ambient function for
 * continuous ones (snow, embers...). PARTICLE_PRESETS lists the names for pickers and
 * demos, in the same order as the PRESETS map.
 *
 * Worth knowing: to add an effect, add it to the ParticlePreset union and to PRESETS, and
 * it appears in every picker that reads PARTICLE_PRESETS. Coordinates passed to burst are
 * in canvas pixels, and k is the intensity multiplier.
 */
import type { Ambient, ParticleEngine } from './particleEngine';
import { CLASSIC_PRESETS, type ClassicPreset } from './particlePresetsClassic';
import { OCCASION_PRESETS, type OccasionPreset } from './particlePresetsOccasions';
import { WEATHER_PRESETS, type WeatherPreset } from './particlePresetsWeather';

export type ParticlePreset = ClassicPreset | OccasionPreset | WeatherPreset;

export interface PresetDef {
  label: string;
  /** Best used for. */
  use: string;
  /** One-off burst at a point (px, local to the canvas). `k` is the intensity. */
  burst: (e: ParticleEngine, x: number, y: number, k: number) => void;
  /** Continuous mode, when the preset has one. */
  ambient?: Ambient;
}

export const PRESETS: Record<ParticlePreset, PresetDef> = {
  ...WEATHER_PRESETS,
  ...CLASSIC_PRESETS,
  ...OCCASION_PRESETS,
};

export const PARTICLE_PRESETS = Object.keys(PRESETS) as ParticlePreset[];
