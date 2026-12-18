import { describe, expect, it } from 'vitest';
import {
  beeHum,
  pieTimer,
  rainOnLeaves,
  SOUNDSCAPES,
  soundscapeSamples,
  windInRows,
} from './audioSamples';

const rms = (a: Float32Array, from = 0, to = a.length) => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += (a[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, to - from));
};

describe('farm soundscapes', () => {
  it.each(Object.keys(SOUNDSCAPES) as (keyof typeof SOUNDSCAPES)[])(
    '%s makes audible samples that stay inside the legal range',
    (id) => {
      const clip = soundscapeSamples(id);
      expect(clip.length).toBeGreaterThan(22050);
      expect(clip.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true);
      expect(rms(clip)).toBeGreaterThan(0.01);
    },
  );

  it('fades looped clips in and out so they never click', () => {
    for (const clip of [beeHum(), rainOnLeaves(), windInRows()]) {
      expect(Math.abs(clip[0] ?? 1)).toBeLessThan(0.01);
      expect(Math.abs(clip[clip.length - 1] ?? 1)).toBeLessThan(0.01);
    }
  });

  it('makes the same rain every time', () => {
    expect(rainOnLeaves(1)).toEqual(rainOnLeaves(1));
  });

  it('rings the pie bell twice, each ring dying away', () => {
    const bell = pieTimer();
    const at = (s: number) => Math.floor(s * 22050);
    expect(rms(bell, at(0), at(0.1))).toBeGreaterThan(rms(bell, at(0.4), at(0.5)));
    // The second ring starts again at 0.6 s, louder than the tail of the first.
    expect(rms(bell, at(0.6), at(0.7))).toBeGreaterThan(rms(bell, at(0.5), at(0.6)));
  });

  it('only loops the ambient sounds, not the timer', () => {
    expect(SOUNDSCAPES.pie.loop).toBe(false);
    expect([SOUNDSCAPES.bees, SOUNDSCAPES.rain, SOUNDSCAPES.wind].every((s) => s.loop)).toBe(true);
  });
});
