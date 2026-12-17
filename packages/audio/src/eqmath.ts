/**
 * eqmath.ts: the maths behind the EQ curve drawing, with no browser code
 * The mixer draws the equaliser as a smooth curve, so it needs the gain of each band at every frequency.
 * bandResponseDb() is the standard "audio EQ cookbook" biquad (shelf and peaking), the same filter the WebAudio engine runs.
 * eqResponseDb() adds the bands together in dB, which is how a chain of filters combines.
 * Because it is plain maths it works before the audio context exists and can be tested in Node.
 */

import { EQ_BANDS, EQ_FREQ_MAX, EQ_FREQ_MIN, type EqBand } from './settings';

export type BandType = 'lowshelf' | 'peaking' | 'highshelf';
export const bandType = (i: number): BandType =>
  i === 0 ? 'lowshelf' : i === EQ_BANDS - 1 ? 'highshelf' : 'peaking';

/** Gain in dB of one band at `hz`, for a given sample rate. */
export function bandResponseDb(b: EqBand, type: BandType, hz: number, rate = 48000): number {
  if (b.g === 0) return 0;
  const A = 10 ** (b.g / 40);
  const w0 = (2 * Math.PI * b.f) / rate;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  let b0: number, b1: number, b2: number, a0: number, a1: number, a2: number;
  if (type === 'peaking') {
    const alpha = sin / (2 * b.q);
    b0 = 1 + alpha * A;
    b1 = -2 * cos;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cos;
    a2 = 1 - alpha / A;
  } else {
    const alpha = (sin / 2) * Math.SQRT2; // shelf slope S = 1, as WebAudio does
    const k = 2 * Math.sqrt(A) * alpha;
    if (type === 'lowshelf') {
      b0 = A * (A + 1 - (A - 1) * cos + k);
      b1 = 2 * A * (A - 1 - (A + 1) * cos);
      b2 = A * (A + 1 - (A - 1) * cos - k);
      a0 = A + 1 + (A - 1) * cos + k;
      a1 = -2 * (A - 1 + (A + 1) * cos);
      a2 = A + 1 + (A - 1) * cos - k;
    } else {
      b0 = A * (A + 1 + (A - 1) * cos + k);
      b1 = -2 * A * (A - 1 + (A + 1) * cos);
      b2 = A * (A + 1 + (A - 1) * cos - k);
      a0 = A + 1 - (A - 1) * cos + k;
      a1 = 2 * (A - 1 - (A + 1) * cos);
      a2 = A + 1 - (A - 1) * cos - k;
    }
  }
  const w = (2 * Math.PI * hz) / rate;
  const c1 = Math.cos(w),
    s1 = Math.sin(w),
    c2 = Math.cos(2 * w),
    s2 = Math.sin(2 * w);
  const nr = b0 + b1 * c1 + b2 * c2,
    ni = -(b1 * s1 + b2 * s2);
  const dr = a0 + a1 * c1 + a2 * c2,
    di = -(a1 * s1 + a2 * s2);
  return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
}

/** Total gain in dB of all bands at `hz`. */
export function eqResponseDb(bands: EqBand[], hz: number, rate = 48000): number {
  let db = 0;
  for (let i = 0; i < bands.length; i++)
    db += bandResponseDb(bands[i] as EqBand, bandType(i), hz, rate);
  return db;
}

/** Frequency <-> 0..1 position on a log axis from 20 Hz to 20 kHz. */
export const freqToPos = (f: number) =>
  Math.log(f / EQ_FREQ_MIN) / Math.log(EQ_FREQ_MAX / EQ_FREQ_MIN);
export const posToFreq = (p: number) => EQ_FREQ_MIN * (EQ_FREQ_MAX / EQ_FREQ_MIN) ** p;
