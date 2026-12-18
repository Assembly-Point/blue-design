import { type AudioEngine, wavDataUrl } from '@blue-design/audio/core';
import { seededRandom } from './stressGraph';

const RATE = 22050;

/** A woodblock-ish marimba hit: a decaying sine with a short overtone. A stand-in for a recorded file. */
function marimba(freq: number, secs = 0.45): Float32Array {
  const out = new Float32Array(Math.floor(RATE * secs));
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    out[i] =
      (Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 9) +
        0.35 * Math.sin(2 * Math.PI * freq * 3.9 * t) * Math.exp(-t * 32)) *
      0.8;
  }
  return out;
}

/** Two bars of kick, hat and bass at `bpm`, as a loopable sample. */
function beatLoop(bpm: number): Float32Array {
  const beat = 60 / bpm;
  const out = new Float32Array(Math.floor(RATE * beat * 8));
  const add = (at: number, f: (t: number) => number, len: number) => {
    const s = Math.floor(at * RATE);
    for (let i = 0; i < len * RATE && s + i < out.length; i++)
      out[s + i] = (out[s + i] ?? 0) + f(i / RATE);
  };
  for (let b = 0; b < 8; b++) {
    const at = b * beat;
    if (b % 2 === 0)
      add(
        at,
        (t) => Math.sin(2 * Math.PI * (45 + 90 * Math.exp(-t * 28)) * t) * Math.exp(-t * 9) * 0.9,
        0.3,
      );
    add(at + beat / 2, () => (Math.random() * 2 - 1) * 0.12, 0.04);
    add(at, (t) => Math.sin(2 * Math.PI * (b < 4 ? 55 : 49) * t) * Math.exp(-t * 3) * 0.35, beat);
  }
  return out;
}

/** Soft start and end, so a looped clip never clicks. */
function fade(out: Float32Array, secs = 0.12): Float32Array {
  const n = Math.min(Math.floor(RATE * secs), out.length >> 1);
  for (let i = 0; i < n; i++) {
    const g = i / n;
    out[i] = (out[i] ?? 0) * g;
    out[out.length - 1 - i] = (out[out.length - 1 - i] ?? 0) * g;
  }
  return out;
}

/** A bee flying past: a 230 Hz hum with its overtones, a slow wobble and a fast wing flutter. */
export function beeHum(secs = 3): Float32Array {
  const out = new Float32Array(Math.floor(RATE * secs));
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const f = 230 * (1 + 0.04 * Math.sin(2 * Math.PI * 3.1 * t));
    const hum =
      Math.sin(2 * Math.PI * f * t) +
      0.5 * Math.sin(2 * Math.PI * 2 * f * t) +
      0.25 * Math.sin(2 * Math.PI * 3 * f * t);
    out[i] = hum * (0.8 + 0.2 * Math.sin(2 * Math.PI * 7 * t)) * 0.2;
  }
  return fade(out);
}

/** Rain on leaves: hissing noise with random drops. The noise is seeded, so the clip is always the same. */
export function rainOnLeaves(secs = 4): Float32Array {
  const rand = seededRandom(7);
  const out = new Float32Array(Math.floor(RATE * secs));
  let prev = 0;
  let drop = 0;
  for (let i = 0; i < out.length; i++) {
    const noise = rand() * 2 - 1;
    const hiss = (noise - prev) * 0.5; // a high-pass: leaves hiss, they do not rumble
    prev = noise;
    if (rand() < 0.0008) drop = 0.5 + rand() * 0.4;
    drop *= 0.985;
    out[i] = hiss * 0.28 + (rand() * 2 - 1) * drop * 0.6;
  }
  return fade(out);
}

/** Wind in the rows: low-passed noise that swells and fades twice a few seconds. */
export function windInRows(secs = 4): Float32Array {
  const rand = seededRandom(11);
  const out = new Float32Array(Math.floor(RATE * secs));
  let y = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    y += 0.05 * (rand() * 2 - 1 - y);
    const swell = 0.35 + 0.65 * Math.sin((Math.PI * t * 0.5) % Math.PI) ** 2;
    out[i] = Math.max(-1, Math.min(1, y * swell * 2.2));
  }
  return fade(out, 0.3);
}

/** The pie timer: a bell that rings twice. */
export function pieTimer(): Float32Array {
  const out = new Float32Array(Math.floor(RATE * 1.8));
  for (const at of [0, 0.6]) {
    for (let i = Math.floor(at * RATE); i < out.length; i++) {
      const t = i / RATE - at;
      out[i] =
        (out[i] ?? 0) +
        (Math.sin(2 * Math.PI * 1318 * t) * Math.exp(-t * 5) +
          0.5 * Math.sin(2 * Math.PI * 1976 * t) * Math.exp(-t * 8) +
          0.25 * Math.sin(2 * Math.PI * 3320 * t) * Math.exp(-t * 14)) *
          0.4;
    }
  }
  return out;
}

export type Soundscape = 'bees' | 'rain' | 'wind' | 'pie';

/** The farm sounds: how long each clip lasts, and whether it plays in a loop. */
export const SOUNDSCAPES: Record<Soundscape, { secs: number; loop: boolean }> = {
  bees: { secs: 3, loop: true },
  rain: { secs: 4, loop: true },
  wind: { secs: 4, loop: true },
  pie: { secs: 1.8, loop: false },
};

const SOUNDSCAPE_MAKERS: Record<Soundscape, () => Float32Array> = {
  bees: () => beeHum(SOUNDSCAPES.bees.secs),
  rain: () => rainOnLeaves(SOUNDSCAPES.rain.secs),
  wind: () => windInRows(SOUNDSCAPES.wind.secs),
  pie: pieTimer,
};

/** The samples of a farm sound. */
export const soundscapeSamples = (id: Soundscape): Float32Array => SOUNDSCAPE_MAKERS[id]();

/** The name a farm sound is registered under in the audio engine. */
export const soundscapeName = (id: Soundscape): string => `farm:${id}`;

export const LOOP_BPM = 96;
let loopUrl = '';

export const sampleLoopUrl = () => (loopUrl ||= wavDataUrl(beatLoop(LOOP_BPM), RATE));

let done = false;

/** Give the sounds sample versions too, so the mixer's "Samples" source has something to play. */
export function setupDemoSounds(engine: AudioEngine) {
  if (done) return;
  done = true;
  const notes = [220, 247, 277, 330, 370, 440].map((f) => wavDataUrl(marimba(f), RATE));
  engine.register('bounce', { samples: [wavDataUrl(marimba(330), RATE)] });
  engine.register('click', { samples: [wavDataUrl(marimba(880, 0.12), RATE)] });
  engine.register('tick', { samples: [wavDataUrl(marimba(1760, 0.05), RATE)] });
  engine.register('success', { samples: notes.slice(3, 6) });
  engine.map('ball:bounce', (d: { pitch: number; volume: number; pan: number }) => ({
    sound: 'bounce',
    pitch: d.pitch,
    volume: d.volume,
    pan: d.pan,
  }));
  for (const id of Object.keys(SOUNDSCAPES) as Soundscape[]) {
    engine.register(soundscapeName(id), { samples: [wavDataUrl(soundscapeSamples(id), RATE)] });
  }
  void engine.loadSamples();
}
