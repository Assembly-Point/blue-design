/**
 * patterns.ts: the notes of the generated background music
 * This file writes the music itself as data: which drum, bass, chord or arpeggio plays on which sixteenth-note step.
 * MusicStyle chooses the feel (chill swings a little, ambient is loose, pulse is steady), and SWING sets the shuffle for each.
 * stepEvents(style, step) returns the list of notes for one step, so the player only asks "what plays now?".
 * A seeded hash makes the pattern repeat the same way every time, which keeps a loop recognisable and testable.
 * midiToHz converts a MIDI note number into a frequency, the bridge between music theory and the synth.
 * Pure data and maths: nothing here touches the audio context, so it is easy to test.
 */

import type { MusicStyle } from './settings';

export type Voice = 'kick' | 'snare' | 'hat' | 'bass' | 'chord' | 'pad' | 'arp';

export interface MusicEvent {
  voice: Voice;
  /** MIDI notes (empty for drums). */
  notes: number[];
  vel: number;
  /** Length in 16th-note steps. */
  len: number;
}

interface Chord {
  root: number; // bass note
  notes: number[];
}

// Four-bar loops. MIDI: 60 = middle C.
const CHILL: Chord[] = [
  { root: 38, notes: [53, 57, 60, 64] }, // Dm9
  { root: 43, notes: [53, 55, 59, 62] }, // G7
  { root: 36, notes: [52, 55, 59, 62] }, // Cmaj9
  { root: 45, notes: [55, 57, 60, 64] }, // Am9
];
const AMBIENT: Chord[] = [
  { root: 36, notes: [55, 59, 62, 64] }, // Cmaj9
  { root: 41, notes: [57, 60, 64, 69] }, // Fmaj
  { root: 45, notes: [57, 60, 64, 67] }, // Am7
  { root: 43, notes: [55, 59, 62, 65] }, // G7
];
const PULSE: Chord[] = [
  { root: 33, notes: [57, 60, 64] }, // Am
  { root: 29, notes: [53, 57, 60] }, // F
  { root: 36, notes: [55, 60, 64] }, // C
  { root: 31, notes: [55, 59, 62] }, // G
];

export const STEPS_PER_BAR = 16;

/** Swing as a fraction of a step that off-beat 16ths are pushed late. */
export const SWING: Record<MusicStyle, number> = { chill: 0.28, ambient: 0, pulse: 0 };

/** Deterministic 0..1 noise so a loop sounds the same every time it plays. */
export function hash(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Everything that plays on one 16th-note step of a style. Pure: step is the absolute step count. */
export function stepEvents(style: MusicStyle, step: number): MusicEvent[] {
  const s = ((step % STEPS_PER_BAR) + STEPS_PER_BAR) % STEPS_PER_BAR;
  const barIdx = Math.floor(step / STEPS_PER_BAR);
  const out: MusicEvent[] = [];
  const hit = (voice: Voice, vel: number, notes: number[] = [], len = 1) =>
    out.push({ voice, notes, vel, len });
  const prog = style === 'chill' ? CHILL : style === 'ambient' ? AMBIENT : PULSE;
  const chord = prog[((barIdx % prog.length) + prog.length) % prog.length] as Chord;

  if (style === 'chill') {
    if (s === 0 || s === 10) hit('kick', s === 0 ? 0.9 : 0.6);
    if (s === 7 && hash(step) > 0.6) hit('kick', 0.4);
    if (s === 4 || s === 12) hit('snare', 0.55);
    if (s % 2 === 0) hit('hat', s % 4 === 0 ? 0.35 : 0.22);
    if (s === 0) hit('bass', 0.8, [chord.root], 6);
    if (s === 6) hit('bass', 0.6, [chord.root + 12], 3);
    if (s === 10) hit('bass', 0.7, [chord.root], 4);
    if (s === 0) hit('chord', 0.5, chord.notes, 7);
    if (s === 10)
      hit(
        'chord',
        0.38,
        chord.notes.map((n) => n + 12),
        5,
      );
    if (s === 14 && hash(step + 1) > 0.5) {
      hit('arp', 0.3, [(chord.notes[Math.floor(hash(step) * chord.notes.length)] ?? 60) + 12], 2);
    }
  } else if (style === 'ambient') {
    if (s === 0) hit('pad', 0.5, chord.notes, STEPS_PER_BAR);
    if (s === 0) hit('bass', 0.45, [chord.root], 16);
    if (s % 4 === 2 && hash(step * 3) > 0.35) {
      const n = chord.notes[Math.floor(hash(step) * chord.notes.length)] ?? 60;
      hit('arp', 0.28, [n + 12 * (1 + Math.floor(hash(step + 7) * 2))], 4);
    }
  } else {
    if (s % 4 === 0) hit('kick', 0.95);
    if (s % 4 === 2) hit('hat', 0.4);
    if (s === 4 || s === 12) hit('snare', 0.45);
    if (s % 2 === 0) hit('bass', 0.7, [chord.root + (s % 8 === 6 ? 12 : 0)], 2);
    const n = chord.notes[s % chord.notes.length] ?? 60;
    hit('arp', 0.26, [n + 12], 1);
    if (s === 0) hit('pad', 0.3, chord.notes, 16);
  }
  return out;
}

export const midiToHz = (m: number) => 440 * 2 ** ((m - 69) / 12);
