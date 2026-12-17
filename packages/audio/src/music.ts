/**
 * music.ts: plays generated background music on the shared beat clock
 * MusicPlayer makes the background music: it schedules the notes of a pattern a little ahead of time so the rhythm stays steady.
 * It runs a small timer that wakes up every few milliseconds, looks ahead by LOOKAHEAD seconds, and books the next notes on the audio clock.
 * Patterns come from patterns.ts and the instrument sounds from synth.ts, so this file only decides when and in what order.
 * Music starts on the next bar, so it lines up with the metronome and with sound effects set to sync.
 * Every beat is announced as a "beat" event, which lets the UI pulse or the 3D scene move with the music.
 */

import type { AudioEngine } from './engine';
import { SWING, stepEvents } from './patterns';
import { MUSIC_VOICES } from './synth';

const LOOKAHEAD = 0.15; // seconds scheduled ahead of the audio clock
const INTERVAL = 25; // ms between scheduler ticks

/**
 * Music on the shared beat clock: generated on the fly (a few styles of synthesised patterns) or a looping
 * sample. Both start on the next bar, so they line up with the metronome and with quantised sound effects.
 * Emits "beat" ({ beat, bar, beatInBar, at }) on the engine for every beat.
 */
export class MusicPlayer {
  private timer: ReturnType<typeof setInterval> | null = null;
  private next = 0; // next 16th-note step to schedule
  private sample: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private _mode: 'off' | 'generated' | 'sample' = 'off';
  private _metronome = false;

  constructor(private e: AudioEngine) {}

  get mode() {
    return this._mode;
  }

  get playing() {
    return this._mode !== 'off';
  }

  get metronome() {
    return this._metronome;
  }

  /** Start the generated music in the style chosen in the mixer. */
  start() {
    if (this._mode === 'generated') return;
    this.stopSource();
    if (!this.e.ensure()) return;
    this._mode = 'generated';
    this.begin();
    this.e.emit('music:start', { mode: 'generated' });
  }

  /** Loop a sample file. `bpm` tells the clock its tempo so effects can sync to it. */
  async startSample(url: string, o: { bpm?: number } = {}) {
    const c = this.e.ensure();
    const buf = await this.e.buffer(url);
    const out = this.e.busInput('music');
    if (!c || !buf || !out) return;
    this.stopSource();
    if (o.bpm) this.e.update({ bpm: o.bpm });
    const src = c.createBufferSource();
    const gain = c.createGain();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain).connect(out);
    this.sample = { src, gain };
    this._mode = 'sample';
    this.begin(src);
    this.e.emit('music:start', { mode: 'sample' });
  }

  stop() {
    if (this._mode === 'off') return;
    this.stopSource();
    this._mode = 'off';
    this.endIfIdle();
    this.e.emit('music:stop');
  }

  setMetronome(on: boolean) {
    this._metronome = on;
    if (on) this.begin();
    else this.endIfIdle();
    this.e.emit('metronome', { on });
  }

  private stopSource() {
    const s = this.sample;
    this.sample = null;
    if (s) {
      const c = this.e.ctx;
      if (c) {
        s.gain.gain.setTargetAtTime(0, c.currentTime, 0.08);
        s.src.stop(c.currentTime + 0.5);
      }
    }
  }

  private begin(sampleSrc?: AudioBufferSourceNode) {
    const c = this.e.ctx;
    if (!c) return;
    const clock = this.e.clock;
    // The next bar line: both the music and the beat events start there.
    const barTime = clock.nextTime(c.currentTime + 0.05, 'bar');
    sampleSrc?.start(barTime);
    if (this.timer) return;
    const beatsToBar = Math.round((barTime - clock.origin) / clock.beatDuration);
    this.next = beatsToBar * 4;
    this.timer = setInterval(() => this.tick(), INTERVAL);
    this.tick();
  }

  private endIfIdle() {
    if (this._mode === 'off' && !this._metronome && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private stepTime(n: number, swing: number) {
    const clk = this.e.clock;
    const stepDur = clk.beatDuration / 4;
    return clk.origin + n * stepDur + (n % 2 ? swing * stepDur : 0);
  }

  private tick() {
    const c = this.e.ctx;
    if (!c) return;
    const style = this.e.getSettings().musicStyle;
    const swing = SWING[style];
    const horizon = c.currentTime + LOOKAHEAD;
    for (let guard = 0; guard < 256; guard++) {
      const t = this.stepTime(this.next, swing);
      if (t > horizon) break;
      // A background tab can wake up far behind: skip the steps we missed rather than burst them.
      if (t >= c.currentTime - 0.05) this.playStep(this.next, t, style);
      this.next++;
    }
  }

  private playStep(
    n: number,
    t: number,
    style: ReturnType<AudioEngine['getSettings']>['musicStyle'],
  ) {
    const c = this.e.ctx;
    if (!c) return;
    const stepDur = this.e.clock.beatDuration / 4;
    if (n % 4 === 0) {
      const beat = n / 4;
      const info = { beat, bar: Math.floor(beat / 4), beatInBar: beat % 4, at: t };
      setTimeout(() => this.e.emit('beat', info), Math.max(0, (t - c.currentTime) * 1000));
      if (this._metronome)
        this.e.play('metro', { pitch: info.beatInBar === 0 ? 7 : 0, sync: 'off', direct: true });
    }
    if (this._mode !== 'generated') return;
    const out = this.e.busInput('music');
    if (!out) return;
    for (const ev of stepEvents(style, n)) {
      MUSIC_VOICES[ev.voice](c, out, t, ev.notes, ev.vel, ev.len * stepDur);
    }
  }
}
