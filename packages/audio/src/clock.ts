import type { SyncGrid } from './settings';

/** Beats per grid unit (a beat is a quarter note). */
const GRID_BEATS: Record<Exclude<SyncGrid, 'off'>, number> = {
  '1/16': 0.25,
  '1/8': 0.5,
  '1/4': 1,
  bar: 4,
};

export interface ClockPosition {
  /** Whole beats since the origin. */
  beat: number;
  bar: number;
  beatInBar: number;
  /** 0..1 inside the current beat. */
  phase: number;
}

/**
 * A tempo grid on the audio clock. Pure maths on seconds: the engine feeds it `ctx.currentTime`,
 * so music, metronome and quantised effects all agree on where the beats are.
 */
export class BeatClock {
  bpm: number;
  readonly beatsPerBar = 4;
  /** Audio time of beat 0. */
  origin: number;

  constructor(bpm = 96, origin = 0) {
    this.bpm = bpm;
    this.origin = origin;
  }

  get beatDuration() {
    return 60 / this.bpm;
  }

  /** Change tempo without a phase jump: the beat we are in stays where it is. */
  setBpm(bpm: number, now: number) {
    if (bpm === this.bpm) return;
    const beats = (now - this.origin) / this.beatDuration;
    this.bpm = bpm;
    this.origin = now - beats * this.beatDuration;
  }

  positionAt(t: number): ClockPosition {
    const b = (t - this.origin) / this.beatDuration;
    const beat = Math.floor(b);
    return {
      beat,
      bar: Math.floor(beat / this.beatsPerBar),
      beatInBar: ((beat % this.beatsPerBar) + this.beatsPerBar) % this.beatsPerBar,
      phase: b - beat,
    };
  }

  /** Audio time of the first grid line at or after `now` (plus `slack` so a line we are on counts as now). */
  nextTime(now: number, grid: SyncGrid, slack = 0.004): number {
    if (grid === 'off') return now;
    const unit = GRID_BEATS[grid] * this.beatDuration;
    const n = Math.ceil((now - slack - this.origin) / unit);
    return this.origin + n * unit;
  }
}
