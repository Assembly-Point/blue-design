/**
 * settings.ts: the mixer settings as plain data, with parsing and volume curves
 * All the audio state (channel volumes, mutes, equaliser, tempo, sync grid, music style) is described here as one object.
 * sanitize() takes whatever was stored or sent and clamps every value to a safe range, so a bad save can never break the audio.
 * sliderToGain turns a slider position into loudness on a squared curve, which feels even to the ear.
 * loadSettings and saveSettings read and write the object under SETTINGS_KEY in the browser storage, and patchSettings merges a partial change.
 * The file has no browser or React code, so the rules can be tested in plain Node.
 * Add a setting here first, then its default in DEFAULT_SETTINGS, then its clamp in sanitize.
 */
import { registerKey } from '@blue-design/core/storage';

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
  /** Route to the main bus (SFX, music, narrator only). Off means it is heard only through its sends. */
  toMain: boolean;
  /** How much goes to send A and send B, 0..1. */
  send: [number, number];
}

/** One parametric band: frequency Hz, gain dB, Q. Band 0 is a low shelf, the last a high shelf, the rest peaking. */
export interface EqBand {
  f: number;
  g: number;
  q: number;
}
export const EQ_BANDS = 5;

export type SendEffect = 'reverb' | 'echo';
export const SEND_EFFECTS: SendEffect[] = ['reverb', 'echo'];
export const SEND_COUNT = 2;

/** An effect bus: channels feed it with their send knobs, it runs its effect, then its own EQ, then returns to main. */
export interface SendState {
  effect: SendEffect;
  /** Return level 0..1. */
  level: number;
  /** Reverb room size, or echo time, 0..1. */
  size: number;
  eq: EqBand[];
}

export interface AudioSettings {
  main: ChannelState;
  sfx: ChannelState;
  music: ChannelState;
  narrator: ChannelState;
  eq: EqBand[]; // master EQ, EQ_BANDS bands
  sends: SendState[]; // SEND_COUNT sends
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

export const EQ_FREQS = [60, 250, 1000, 4000, 12000];
export const EQ_FREQ_MIN = 20;
export const EQ_FREQ_MAX = 20000;
export const EQ_Q_MIN = 0.3;
export const EQ_Q_MAX = 8;
const flatEq = (): EqBand[] =>
  EQ_FREQS.map((f, i) => ({ f, g: 0, q: i === 0 || i === EQ_BANDS - 1 ? 0.7 : 1 }));

export const DEFAULT_SETTINGS: AudioSettings = {
  main: { volume: 0.8, muted: false, toMain: true, send: [0, 0] },
  sfx: { volume: 0.8, muted: false, toMain: true, send: [0.18, 0] },
  music: { volume: 0.5, muted: false, toMain: true, send: [0.18, 0] },
  narrator: { volume: 1, muted: false, toMain: true, send: [0, 0] },
  eq: flatEq(),
  sends: [
    { effect: 'reverb', level: 1, size: 0.4, eq: flatEq() },
    { effect: 'echo', level: 0.7, size: 0.4, eq: flatEq() },
  ],
  sync: 'off',
  bpm: 96,
  sfxSource: 'synth',
  musicStyle: 'chill',
  duck: true,
};

/** Gains per band (dB); a preset keeps the band's frequency and Q. */
export const EQ_PRESETS: Record<string, number[]> = {
  flat: [0, 0, 0, 0, 0],
  warm: [5, 2, -1, -2, -4],
  bright: [-2, 0, 1, 3, 6],
  voice: [-8, -2, 4, 3, 0],
  'small speaker': [-10, -3, 3, 3, 0],
};

export const applyPreset = (eq: EqBand[], gains: number[]): EqBand[] =>
  eq.map((b, i) => ({ ...b, g: gains[i] ?? 0 }));

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Loudness is perceived roughly logarithmically: a squared slider feels even, a linear one is loud too soon. */
export const sliderToGain = (v: number) => clamp(v, 0, 1) ** 2;

/** Effective gain of a channel (mute wins). */
export const channelGain = (c: Pick<ChannelState, 'volume' | 'muted'>) =>
  c.muted ? 0 : sliderToGain(c.volume);

const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;

function channel(v: unknown, d: ChannelState): ChannelState {
  const o = (v ?? {}) as Partial<ChannelState>;
  const send = Array.isArray(o.send) ? o.send : [];
  return {
    volume: num(o.volume, d.volume, 0, 1),
    muted: typeof o.muted === 'boolean' ? o.muted : d.muted,
    toMain: typeof o.toMain === 'boolean' ? o.toMain : d.toMain,
    send: [num(send[0], d.send[0], 0, 1), num(send[1], d.send[1], 0, 1)],
  };
}

/** Accepts the current band list, or the old {low, mid, high} gains, and always returns EQ_BANDS safe bands. */
function eqBands(v: unknown): EqBand[] {
  const base = flatEq();
  if (Array.isArray(v)) {
    return base.map((d, i) => {
      const b = (v[i] ?? {}) as Partial<EqBand>;
      return {
        f: num(b.f, d.f, EQ_FREQ_MIN, EQ_FREQ_MAX),
        g: num(b.g, d.g, -EQ_RANGE, EQ_RANGE),
        q: num(b.q, d.q, EQ_Q_MIN, EQ_Q_MAX),
      };
    });
  }
  const old = (v ?? {}) as { low?: number; mid?: number; high?: number };
  const gains = [old.low, 0, old.mid, 0, old.high];
  return base.map((d, i) => ({ ...d, g: num(gains[i], 0, -EQ_RANGE, EQ_RANGE) }));
}

function send(v: unknown, d: SendState): SendState {
  const o = (v ?? {}) as Partial<SendState>;
  return {
    effect: SEND_EFFECTS.includes(o.effect as SendEffect) ? (o.effect as SendEffect) : d.effect,
    level: num(o.level, d.level, 0, 1),
    size: num(o.size, d.size, 0, 1),
    eq: eqBands(o.eq),
  };
}

/** Anything unknown or out of range falls back to the default; never throws. */
export function sanitize(raw: unknown): AudioSettings {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const sends = Array.isArray(o.sends) ? o.sends : [];
  return {
    main: channel(o.main, d.main),
    sfx: channel(o.sfx, d.sfx),
    music: channel(o.music, d.music),
    narrator: channel(o.narrator, d.narrator),
    eq: eqBands(o.eq),
    sends: d.sends.map((ds, i) => send(sends[i], ds)),
    sync: SYNC_GRIDS.includes(o.sync as SyncGrid) ? (o.sync as SyncGrid) : d.sync,
    bpm: Math.round(num(o.bpm, d.bpm, BPM_MIN, BPM_MAX)),
    sfxSource: o.sfxSource === 'samples' ? 'samples' : 'synth',
    musicStyle: MUSIC_STYLES.includes(o.musicStyle as MusicStyle)
      ? (o.musicStyle as MusicStyle)
      : d.musicStyle,
    duck: typeof o.duck === 'boolean' ? o.duck : d.duck,
  };
}

export const SETTINGS_KEY = 'blue-design-audio';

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
    [K in keyof AudioSettings]?: AudioSettings[K] extends unknown[]
      ? AudioSettings[K]
      : AudioSettings[K] extends object
        ? Partial<AudioSettings[K]>
        : AudioSettings[K];
  },
): AudioSettings {
  const next: Record<string, unknown> = { ...cur };
  for (const [k, v] of Object.entries(p)) {
    const old = (cur as unknown as Record<string, unknown>)[k];
    const plain = v && typeof v === 'object' && !Array.isArray(v) && old && !Array.isArray(old);
    next[k] = plain ? { ...(old as object), ...v } : v;
  }
  return sanitize(next);
}
