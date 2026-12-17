/**
 * settings.ts: the mixer settings as plain data, with parsing and volume curves
 * All the audio state (channel volumes, mutes, equaliser, tempo, sync grid, music style) is described here as one object.
 * sanitize() takes whatever was stored or sent and clamps every value to a safe range, so a bad save can never break the audio.
 * sliderToGain turns a slider position into loudness on a squared curve, which feels even to the ear.
 * loadSettings and saveSettings read and write the object under SETTINGS_KEY in the browser storage, and patchSettings merges a partial change.
 * The file has no browser or React code, so the rules can be tested in plain Node.
 * Add a setting here first, then its default in DEFAULT_SETTINGS, then its clamp in sanitize.
 */
import { registerKey } from '@apds/core/storage';

export type BusName = 'sfx' | 'music' | 'narrator';
export type MixerChannel = 'main' | BusName;
export const CHANNELS: MixerChannel[] = ['main', 'sfx', 'music', 'narrator'];

/** Rhythm sync grid for sound effects: off plays at once, the others wait for the next grid line. */
export type SyncGrid = 'off' | '1/16' | '1/8' | '1/4' | 'bar';
export const SYNC_GRIDS: SyncGrid[] = ['off', '1/16', '1/8', '1/4', 'bar'];

export type SfxSource = 'synth' | 'samples';
export type MusicStyle = 'chill' | 'ambient' | 'pulse';
export const MUSIC_STYLES: MusicStyle[] = ['chill', 'ambient', 'pulse'];

export interface ChannelState {
  volume: number; // slider position 0..1
  muted: boolean;
}

export interface AudioSettings {
  main: ChannelState;
  sfx: ChannelState;
  music: ChannelState;
  narrator: ChannelState;
  eq: { low: number; mid: number; high: number }; // dB, -12..12
  reverb: { mix: number; size: number }; // 0..1 each
  sync: SyncGrid;
  bpm: number;
  sfxSource: SfxSource;
  musicStyle: MusicStyle;
  /** Lower SFX and music while the narrator speaks. */
  duck: boolean;
}

export const EQ_RANGE = 12;
export const BPM_MIN = 60;
export const BPM_MAX = 180;

export const DEFAULT_SETTINGS: AudioSettings = {
  main: { volume: 0.8, muted: false },
  sfx: { volume: 0.8, muted: false },
  music: { volume: 0.5, muted: false },
  narrator: { volume: 1, muted: false },
  eq: { low: 0, mid: 0, high: 0 },
  reverb: { mix: 0.18, size: 0.4 },
  sync: 'off',
  bpm: 96,
  sfxSource: 'synth',
  musicStyle: 'chill',
  duck: true,
};

export const EQ_PRESETS: Record<string, AudioSettings['eq']> = {
  flat: { low: 0, mid: 0, high: 0 },
  warm: { low: 5, mid: -1, high: -4 },
  bright: { low: -2, mid: 1, high: 6 },
  voice: { low: -6, mid: 4, high: 1 },
  'small speaker': { low: -10, mid: 3, high: 2 },
};

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Loudness is perceived roughly logarithmically: a squared slider feels even, a linear one is loud too soon. */
export const sliderToGain = (v: number) => clamp(v, 0, 1) ** 2;

/** Effective gain of a channel (mute wins). */
export const channelGain = (c: ChannelState) => (c.muted ? 0 : sliderToGain(c.volume));

const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;

function channel(v: unknown, d: ChannelState): ChannelState {
  const o = (v ?? {}) as Partial<ChannelState>;
  return {
    volume: num(o.volume, d.volume, 0, 1),
    muted: typeof o.muted === 'boolean' ? o.muted : d.muted,
  };
}

/** Anything unknown or out of range falls back to the default; never throws. */
export function sanitize(raw: unknown): AudioSettings {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const eq = (o.eq ?? {}) as Partial<AudioSettings['eq']>;
  const rv = (o.reverb ?? {}) as Partial<AudioSettings['reverb']>;
  return {
    main: channel(o.main, d.main),
    sfx: channel(o.sfx, d.sfx),
    music: channel(o.music, d.music),
    narrator: channel(o.narrator, d.narrator),
    eq: {
      low: num(eq.low, d.eq.low, -EQ_RANGE, EQ_RANGE),
      mid: num(eq.mid, d.eq.mid, -EQ_RANGE, EQ_RANGE),
      high: num(eq.high, d.eq.high, -EQ_RANGE, EQ_RANGE),
    },
    reverb: { mix: num(rv.mix, d.reverb.mix, 0, 1), size: num(rv.size, d.reverb.size, 0, 1) },
    sync: SYNC_GRIDS.includes(o.sync as SyncGrid) ? (o.sync as SyncGrid) : d.sync,
    bpm: Math.round(num(o.bpm, d.bpm, BPM_MIN, BPM_MAX)),
    sfxSource: o.sfxSource === 'samples' ? 'samples' : 'synth',
    musicStyle: MUSIC_STYLES.includes(o.musicStyle as MusicStyle)
      ? (o.musicStyle as MusicStyle)
      : d.musicStyle,
    duck: typeof o.duck === 'boolean' ? o.duck : d.duck,
  };
}

export const SETTINGS_KEY = 'apds-audio';

registerKey({
  key: SETTINGS_KEY,
  version: 1,
  label: 'Audio mixer and music settings',
  fallback: null,
  format: 'json',
});

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export function loadSettings(storage?: StorageLike): AudioSettings {
  try {
    const raw = storage?.getItem(SETTINGS_KEY);
    return sanitize(raw ? JSON.parse(raw) : null);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: AudioSettings, storage?: StorageLike) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // Private mode or a full disk: the mixer still works, it just forgets.
  }
}

/** Deep-ish merge of a partial change onto the current settings, then sanitised. */
export function patchSettings(
  cur: AudioSettings,
  p: {
    [K in keyof AudioSettings]?: AudioSettings[K] extends object
      ? Partial<AudioSettings[K]>
      : AudioSettings[K];
  },
): AudioSettings {
  const next: Record<string, unknown> = { ...cur };
  for (const [k, v] of Object.entries(p)) {
    const old = (cur as unknown as Record<string, unknown>)[k];
    next[k] = v && typeof v === 'object' && old && typeof old === 'object' ? { ...old, ...v } : v;
  }
  return sanitize(next);
}
