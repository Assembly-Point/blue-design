/**
 * audioSamples.ts: sample sounds made in code, so the audio demo works without shipping audio files.
 *
 * Where it lives: apps/demo/src, used by AudioDemo.tsx. Samples are generated when first needed.
 * Problem: the mixer has a "Samples" source that needs real recorded sounds. Shipping files would
 * make the demo heavy and tie it to licensed audio. A synthesised stand-in shows the whole path.
 * What it does: builds a marimba-like hit (a decaying sine with an overtone), and a two-bar drum
 * and bass loop at LOOP_BPM (96), then turns them into WAV data URLs with wavDataUrl. The loop is
 * made once and cached. setupDemoSounds gives the engine these samples for each UI sound.
 * Gotcha: this is a stand-in. Replace it with real recordings before a sound goes into a product.
 */
import { type AudioEngine, wavDataUrl } from '@apds/audio/core';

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
  void engine.loadSamples();
}
