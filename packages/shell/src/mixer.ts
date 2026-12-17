/**
 * mixer.ts: the pure state and volume rules of the audio mixer, with no DOM and no React.
 *
 * Context: AudioMixer.tsx shows a fader for each sound bus of an app. The volumes and mutes are
 * data, kept here so they can be tested and saved between visits.
 * What it implements: MixerState (a master level, a master mute and a level and mute per bus),
 * defaultMixer (every bus at full level), setBusGain, setMaster, toggleMute and toggleBusMute (each
 * returns a new state), effectiveGain (the level a bus really plays at, taking the master and mutes
 * into account), and loadMixer and saveMixer (store the state in versioned storage).
 * Gotcha: the stored data carries a version number (MIXER_VERSION). A change to the shape needs a
 * new version, or old saved data would load wrongly.
 */
import { loadVersioned, saveVersioned } from './storage';

export const MIXER_KEY = 'ap.mixer';
export const MIXER_VERSION = 2;

export interface MixerState {
  master: number;
  muted: boolean;
  buses: Record<string, number>;
  mutedBuses: Record<string, boolean>;
}

export const clamp01 = (n: number): number =>
  Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;

export function defaultMixer(busIds: readonly string[]): MixerState {
  return {
    master: 0.8,
    muted: false,
    buses: Object.fromEntries(busIds.map((b) => [b, 1])),
    mutedBuses: {},
  };
}

export function setBusGain(s: MixerState, bus: string, gain: number): MixerState {
  return { ...s, buses: { ...s.buses, [bus]: clamp01(gain) } };
}

export const setMaster = (s: MixerState, gain: number): MixerState => ({
  ...s,
  master: clamp01(gain),
});

export const toggleMute = (s: MixerState): MixerState => ({ ...s, muted: !s.muted });

export const toggleBusMute = (s: MixerState, bus: string): MixerState => ({
  ...s,
  mutedBuses: { ...s.mutedBuses, [bus]: !s.mutedBuses[bus] },
});

/** The gain a sound on `bus` should actually play at. */
export function effectiveGain(s: MixerState, bus: string): number {
  if (s.muted || s.mutedBuses[bus]) return 0;
  return clamp01(s.master) * clamp01(s.buses[bus] ?? 1);
}

function sanitize(raw: unknown, busIds: readonly string[]): MixerState {
  const base = defaultMixer(busIds);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<MixerState>;
  const buses = { ...base.buses };
  for (const id of busIds) {
    const g = r.buses?.[id];
    if (typeof g === 'number') buses[id] = clamp01(g);
  }
  return {
    master: typeof r.master === 'number' ? clamp01(r.master) : base.master,
    muted: r.muted === true,
    buses,
    mutedBuses: Object.fromEntries(
      busIds.filter((b) => r.mutedBuses?.[b] === true).map((b) => [b, true]),
    ),
  };
}

export function loadMixer(busIds: readonly string[]): MixerState {
  // v1 stored { master, muted, buses } without mutedBuses: keep the levels.
  return sanitize(
    loadVersioned<unknown>(MIXER_KEY, MIXER_VERSION, null, (old) => old),
    busIds,
  );
}

export const saveMixer = (s: MixerState): boolean => saveVersioned(MIXER_KEY, MIXER_VERSION, s);
