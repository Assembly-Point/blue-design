/**
 * synth.ts: the sounds the package makes itself, with no audio files
 * Every effect and music voice is a small function that schedules WebAudio oscillators and noise at a given time.
 * tone() and noise() are the two building blocks, and SYNTH_SOUNDS maps each effect name (click, hover and so on) to its recipe.
 * MUSIC_VOICES maps each instrument (kick, snare, hat, bass, chord, pad, arp) to the function that plays it in the music player.
 * A shared noise buffer is cached per audio context, so repeated hits do not allocate memory again and again.
 * Each function takes a velocity and a pitch offset, so the same recipe can play soft or loud and higher or lower.
 * Because the sounds are generated, they cost no download, which matters on slow connections.
 */

import { midiToHz, type Voice } from './patterns';

/** Generated-on-the-fly sounds: every effect is a function that schedules WebAudio nodes at time t. */
export interface SynthOpts {
  /** 0..1 loudness of this hit. */
  vel: number;
  /** Semitones above the sound's natural pitch. */
  pitch: number;
}
export type SynthFn = (c: BaseAudioContext, out: AudioNode, t: number, o: SynthOpts) => void;

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(c: BaseAudioContext): AudioBuffer {
  let b = noiseCache.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(c, b);
  }
  return b;
}

const MIN = 0.0001;

interface ToneSpec {
  type?: OscillatorType;
  f: number;
  /** Glide the frequency to this over the sound's length. */
  to?: number;
  attack?: number;
  decay: number;
  peak: number;
  detune?: number;
  lowpass?: number;
}

/** One enveloped oscillator. Returns the node the oscillator is wired through. */
export function tone(c: BaseAudioContext, out: AudioNode, t: number, s: ToneSpec) {
  const o = c.createOscillator();
  const g = c.createGain();
  const a = s.attack ?? 0.003;
  o.type = s.type ?? 'sine';
  o.frequency.setValueAtTime(s.f, t);
  if (s.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, s.to), t + a + s.decay);
  if (s.detune) o.detune.value = s.detune;
  g.gain.setValueAtTime(MIN, t);
  g.gain.exponentialRampToValueAtTime(Math.max(MIN, s.peak), t + a);
  g.gain.exponentialRampToValueAtTime(MIN, t + a + s.decay);
  if (s.lowpass) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = s.lowpass;
    o.connect(f).connect(g);
  } else o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + a + s.decay + 0.05);
}

interface NoiseSpec {
  type?: BiquadFilterType;
  f: number;
  /** Sweep the filter to this frequency. */
  to?: number;
  q?: number;
  attack?: number;
  decay: number;
  peak: number;
}

export function noise(c: BaseAudioContext, out: AudioNode, t: number, s: NoiseSpec) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const f = c.createBiquadFilter();
  const g = c.createGain();
  const a = s.attack ?? 0.002;
  f.type = s.type ?? 'bandpass';
  f.Q.value = s.q ?? 1;
  f.frequency.setValueAtTime(s.f, t);
  if (s.to) f.frequency.exponentialRampToValueAtTime(Math.max(20, s.to), t + a + s.decay);
  g.gain.setValueAtTime(MIN, t);
  g.gain.exponentialRampToValueAtTime(Math.max(MIN, s.peak), t + a);
  g.gain.exponentialRampToValueAtTime(MIN, t + a + s.decay);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + a + s.decay + 0.05);
}

const rate = (semi: number) => 2 ** (semi / 12);

export const SYNTH_SOUNDS: Record<string, SynthFn> = {
  click: (c, out, t, { vel, pitch }) => {
    tone(c, out, t, { f: 950 * rate(pitch), to: 520 * rate(pitch), decay: 0.05, peak: 0.28 * vel });
    noise(c, out, t, { type: 'highpass', f: 3500, decay: 0.012, peak: 0.1 * vel });
  },
  tap: (c, out, t, { vel, pitch }) => {
    tone(c, out, t, {
      type: 'triangle',
      f: 320 * rate(pitch),
      to: 250 * rate(pitch),
      decay: 0.06,
      peak: 0.4 * vel,
    });
    noise(c, out, t, { f: 1400, q: 2, decay: 0.02, peak: 0.12 * vel });
  },
  hover: (c, out, t, { vel, pitch }) => {
    tone(c, out, t, { f: 1500 * rate(pitch), decay: 0.025, peak: 0.07 * vel });
  },
  tick: (c, out, t, { vel, pitch }) => {
    noise(c, out, t, { f: 3200 * rate(pitch), q: 3, decay: 0.014, peak: 0.16 * vel });
  },
  type: (c, out, t, { vel, pitch }) => {
    noise(c, out, t, {
      f: (1800 + Math.random() * 900) * rate(pitch),
      q: 2.5,
      decay: 0.02,
      peak: 0.16 * vel,
    });
    tone(c, out, t, { type: 'triangle', f: 200 * rate(pitch), decay: 0.02, peak: 0.1 * vel });
  },
  toggleOn: (c, out, t, { vel }) => {
    tone(c, out, t, { f: 620, decay: 0.07, peak: 0.25 * vel });
    tone(c, out, t + 0.06, { f: 930, decay: 0.1, peak: 0.25 * vel });
  },
  toggleOff: (c, out, t, { vel }) => {
    tone(c, out, t, { f: 930, decay: 0.07, peak: 0.25 * vel });
    tone(c, out, t + 0.06, { f: 620, decay: 0.1, peak: 0.22 * vel });
  },
  open: (c, out, t, { vel }) => {
    tone(c, out, t, { f: 380, to: 760, decay: 0.16, peak: 0.2 * vel });
    noise(c, out, t, { f: 600, to: 3000, decay: 0.16, peak: 0.07 * vel });
  },
  close: (c, out, t, { vel }) => {
    tone(c, out, t, { f: 700, to: 340, decay: 0.14, peak: 0.2 * vel });
    noise(c, out, t, { f: 2800, to: 500, decay: 0.14, peak: 0.06 * vel });
  },
  success: (c, out, t, { vel }) => {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      tone(c, out, t + i * 0.08, { type: 'triangle', f, decay: 0.35, peak: 0.22 * vel });
    });
  },
  error: (c, out, t, { vel }) => {
    tone(c, out, t, { type: 'sawtooth', f: 233, decay: 0.16, peak: 0.2 * vel, lowpass: 900 });
    tone(c, out, t + 0.12, {
      type: 'sawtooth',
      f: 175,
      decay: 0.28,
      peak: 0.2 * vel,
      lowpass: 800,
    });
  },
  notify: (c, out, t, { vel }) => {
    tone(c, out, t, { f: 880, decay: 0.4, peak: 0.2 * vel });
    tone(c, out, t + 0.1, { f: 1318.5, decay: 0.5, peak: 0.18 * vel });
  },
  whoosh: (c, out, t, { vel }) => {
    noise(c, out, t, { f: 300, to: 3200, q: 0.8, attack: 0.12, decay: 0.28, peak: 0.28 * vel });
  },
  pop: (c, out, t, { vel, pitch }) => {
    tone(c, out, t, { f: 280 * rate(pitch), to: 900 * rate(pitch), decay: 0.07, peak: 0.35 * vel });
  },
  /** A rubber-ball bounce: a pitched thump that falls. Pitch is in semitones above A3. */
  bounce: (c, out, t, { vel, pitch }) => {
    const f = 220 * rate(pitch);
    tone(c, out, t, { f: f * 1.5, to: f * 0.8, decay: 0.22, peak: 0.5 * vel });
    tone(c, out, t, { type: 'triangle', f: f * 3, to: f * 2, decay: 0.08, peak: 0.12 * vel });
    noise(c, out, t, { f: 900, q: 1.5, decay: 0.03, peak: 0.12 * vel });
  },
  metro: (c, out, t, { vel, pitch }) => {
    tone(c, out, t, { f: 1700 * rate(pitch), decay: 0.03, peak: 0.2 * vel });
  },
};

// ---- music voices (the generative music sequencer plays these) ----

export type VoiceFn = (
  c: BaseAudioContext,
  out: AudioNode,
  t: number,
  notes: number[],
  vel: number,
  secs: number,
) => void;

export const MUSIC_VOICES: Record<Voice, VoiceFn> = {
  kick: (c, out, t, _n, vel) => {
    tone(c, out, t, { f: 140, to: 42, decay: 0.28, peak: 0.9 * vel });
    noise(c, out, t, { type: 'lowpass', f: 400, decay: 0.01, peak: 0.2 * vel });
  },
  snare: (c, out, t, _n, vel) => {
    noise(c, out, t, { f: 1800, q: 0.7, decay: 0.16, peak: 0.45 * vel });
    tone(c, out, t, { type: 'triangle', f: 210, to: 150, decay: 0.09, peak: 0.3 * vel });
  },
  hat: (c, out, t, _n, vel) => {
    noise(c, out, t, { type: 'highpass', f: 7000, decay: 0.045, peak: 0.28 * vel });
  },
  bass: (c, out, t, notes, vel, secs) => {
    for (const m of notes) {
      tone(c, out, t, {
        f: midiToHz(m),
        decay: Math.max(0.15, secs),
        peak: 0.55 * vel,
        attack: 0.01,
      });
      tone(c, out, t, {
        type: 'triangle',
        f: midiToHz(m) * 2,
        decay: Math.max(0.1, secs * 0.6),
        peak: 0.12 * vel,
        attack: 0.01,
      });
    }
  },
  // Electric-piano-like: two slightly detuned triangles, plus a quick bright attack.
  chord: (c, out, t, notes, vel, secs) => {
    for (const m of notes) {
      const f = midiToHz(m);
      const d = Math.max(0.3, secs) * 1.15;
      tone(c, out, t, {
        type: 'triangle',
        f,
        decay: d,
        peak: 0.1 * vel,
        detune: -6,
        attack: 0.006,
        lowpass: 2600,
      });
      tone(c, out, t, {
        type: 'triangle',
        f,
        decay: d,
        peak: 0.1 * vel,
        detune: 6,
        attack: 0.006,
        lowpass: 2600,
      });
      tone(c, out, t, { f: f * 4, decay: 0.12, peak: 0.03 * vel });
    }
  },
  pad: (c, out, t, notes, vel, secs) => {
    for (const m of notes) {
      const f = midiToHz(m);
      tone(c, out, t, {
        type: 'sawtooth',
        f,
        decay: secs,
        peak: 0.035 * vel,
        attack: Math.min(1.2, secs * 0.4),
        detune: -8,
        lowpass: 1200,
      });
      tone(c, out, t, {
        type: 'sawtooth',
        f,
        decay: secs,
        peak: 0.035 * vel,
        attack: Math.min(1.2, secs * 0.4),
        detune: 8,
        lowpass: 1200,
      });
    }
  },
  arp: (c, out, t, notes, vel, secs) => {
    for (const m of notes) {
      const f = midiToHz(m);
      tone(c, out, t, { f, decay: Math.max(0.25, secs * 1.5), peak: 0.16 * vel });
      tone(c, out, t, { f: f * 2.76, decay: 0.12, peak: 0.04 * vel });
    }
  },
};
