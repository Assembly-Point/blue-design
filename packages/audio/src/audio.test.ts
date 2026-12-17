import { describe, expect, it } from 'vitest';
import { BeatClock } from './clock';
import { Emitter } from './events';
import { stepEvents } from './patterns';
import {
  channelGain,
  DEFAULT_SETTINGS,
  loadSettings,
  patchSettings,
  sanitize,
  saveSettings,
  sliderToGain,
} from './settings';
import { encodeWav } from './wav';

describe('settings', () => {
  it('squares the slider and mute wins', () => {
    expect(sliderToGain(0.5)).toBeCloseTo(0.25);
    expect(channelGain({ volume: 1, muted: true })).toBe(0);
    expect(channelGain({ volume: 2, muted: false })).toBe(1);
  });

  it('sanitises garbage back to defaults and clamps ranges', () => {
    expect(sanitize('nope')).toEqual(DEFAULT_SETTINGS);
    const s = sanitize({ eq: { low: 99 }, bpm: 5, sync: 'weird', sfx: { volume: -3 } });
    expect(s.eq[0]?.g).toBe(12);
    expect(s.bpm).toBe(60);
    expect(s.sync).toBe('off');
    expect(s.sfx.volume).toBe(0);
  });

  it('patches nested values without losing siblings', () => {
    const s = patchSettings(DEFAULT_SETTINGS, { music: { muted: true } });
    expect(s.music).toEqual({ ...DEFAULT_SETTINGS.music, muted: true });
    expect(s.music.send).toEqual([0.18, 0]);
  });

  it('keeps routing and sends, and replaces band lists whole', () => {
    const s = patchSettings(DEFAULT_SETTINGS, {
      sfx: { toMain: false, send: [0, 0.5] },
      eq: DEFAULT_SETTINGS.eq.map((b, i) => (i === 4 ? { ...b, g: 6 } : b)),
    });
    expect(s.sfx.toMain).toBe(false);
    expect(s.sfx.send).toEqual([0, 0.5]);
    expect(s.eq[4]?.g).toBe(6);
    expect(s.eq).toHaveLength(5);
    expect(s.sends).toHaveLength(2);
  });

  it('round-trips through storage', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    saveSettings(patchSettings(DEFAULT_SETTINGS, { sync: '1/8', bpm: 120 }), storage);
    const back = loadSettings(storage);
    expect(back.sync).toBe('1/8');
    expect(back.bpm).toBe(120);
  });
});

describe('beat clock', () => {
  it('finds the next grid line', () => {
    const c = new BeatClock(120, 10); // a beat = 0.5 s
    expect(c.nextTime(10.1, '1/4')).toBeCloseTo(10.5);
    expect(c.nextTime(10.1, '1/8')).toBeCloseTo(10.25);
    expect(c.nextTime(10.1, '1/16')).toBeCloseTo(10.125);
    expect(c.nextTime(10.1, 'bar')).toBeCloseTo(12);
    expect(c.nextTime(10.1, 'off')).toBe(10.1);
  });

  it('counts a line we are exactly on as now', () => {
    const c = new BeatClock(120, 0);
    expect(c.nextTime(1, '1/4')).toBeCloseTo(1);
  });

  it('keeps the beat phase when the tempo changes', () => {
    const c = new BeatClock(120, 0);
    const before = c.positionAt(3.2).phase;
    c.setBpm(90, 3.2);
    expect(c.positionAt(3.2).phase).toBeCloseTo(before);
    expect(c.beatDuration).toBeCloseTo(60 / 90);
  });

  it('reports bar and beat position', () => {
    const c = new BeatClock(60, 0); // 1 beat per second
    expect(c.positionAt(5.5)).toMatchObject({ beat: 5, bar: 1, beatInBar: 1 });
  });
});

describe('events', () => {
  it('delivers, unsubscribes, and survives a throwing handler', () => {
    const e = new Emitter();
    const seen: unknown[] = [];
    const off = e.on('x', (d) => seen.push(d));
    e.on('x', () => {
      throw new Error('boom');
    });
    const err = console.error;
    console.error = () => {};
    e.emit('x', 1);
    off();
    e.emit('x', 2);
    console.error = err;
    expect(seen).toEqual([1]);
  });
});

describe('music patterns', () => {
  it('is deterministic', () => {
    expect(stepEvents('chill', 37)).toEqual(stepEvents('chill', 37));
  });

  it('chill opens a bar with kick, bass and chord; ambient has no drums', () => {
    const voices = stepEvents('chill', 0).map((e) => e.voice);
    expect(voices).toEqual(expect.arrayContaining(['kick', 'bass', 'chord']));
    for (let s = 0; s < 64; s++) {
      const v = stepEvents('ambient', s).map((e) => e.voice);
      expect(v).not.toContain('kick');
      expect(v).not.toContain('snare');
    }
  });

  it('pulse has a kick on every beat', () => {
    for (const s of [0, 4, 8, 12, 16])
      expect(stepEvents('pulse', s).map((e) => e.voice)).toContain('kick');
  });

  it('changes chord each bar', () => {
    const root = (bar: number) =>
      stepEvents('chill', bar * 16).find((e) => e.voice === 'bass')?.notes[0];
    expect(new Set([0, 1, 2, 3].map(root)).size).toBe(4);
    expect(root(4)).toBe(root(0));
  });
});

describe('wav', () => {
  it('writes a valid 16-bit mono header and clips', () => {
    const bytes = encodeWav([0, 1, -1, 2], 8000);
    const v = new DataView(bytes.buffer);
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('RIFF');
    expect(v.getUint32(24, true)).toBe(8000);
    expect(v.getUint32(40, true)).toBe(8);
    expect(v.getInt16(46, true)).toBe(32767);
    expect(v.getInt16(48, true)).toBe(-32768);
    expect(v.getInt16(50, true)).toBe(32767);
  });
});
