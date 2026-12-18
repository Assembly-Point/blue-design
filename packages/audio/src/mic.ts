/**
 * mic.ts: the microphone as an audio source, with loopback and its own reverb
 *
 * Problem: apps want to hear the user's voice through the mixer, or just show its level, without
 * wiring WebAudio by hand or fighting feedback.
 * What it does: MicInput opens the chosen input, meters it, and can send it to the master (the loopback)
 * with a dry level and a reverb mix of its own. Off by default: the monitor stays muted until asked, because
 * a live mic on speakers howls. The level meter works with the monitor off, so the mic is also a plain input source.
 * Gotcha: the master chain (EQ, main fader, compressor) is applied after the mic, so Main mute silences it too.
 * React-free: components read it through useMic in MicrophonePanel.tsx.
 */

import { listDevices, type MediaDevice, mediaSupported, openStream } from '@blue-design/core/media';
import type { AudioEngine } from './engine';
import { makeImpulse, roomSeconds } from './engineParts';

export type MicState = 'idle' | 'starting' | 'live' | 'error';

export interface MicSnapshot {
  state: MicState;
  error: string;
  deviceId: string;
  /** The loopback: send the mic to the master so you hear it. */
  monitor: boolean;
  /** Input level 0..2. */
  level: number;
  /** Reverb mix 0..1 of the loopback. */
  reverb: number;
  /** Room size 0..1. */
  room: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class MicInput {
  private snap: MicSnapshot = {
    state: 'idle',
    error: '',
    deviceId: '',
    monitor: false,
    level: 1,
    reverb: 0.3,
    room: 0.4,
  };
  private listeners = new Set<() => void>();
  private stream: MediaStream | null = null;
  private nodes: {
    src: MediaStreamAudioSourceNode;
    input: GainNode;
    analyser: AnalyserNode;
    dry: GainNode;
    wet: GainNode;
    reverb: ConvolverNode;
  } | null = null;
  private buf: Float32Array<ArrayBuffer> | null = null;
  private runId = 0;

  constructor(private engine: AudioEngine) {}

  static supported = mediaSupported;

  getSnapshot = (): MicSnapshot => this.snap;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: Partial<MicSnapshot>) {
    this.snap = { ...this.snap, ...patch };
    for (const l of this.listeners) l();
  }

  devices(): Promise<MediaDevice[]> {
    return listDevices('audioinput');
  }

  async start(deviceId = this.snap.deviceId) {
    this.stop();
    const run = ++this.runId;
    this.set({ state: 'starting', error: '', deviceId });
    const ctx = this.engine.ensure();
    const out = this.engine.masterInput();
    if (!ctx || !out) return this.set({ state: 'error', error: 'WebAudio is not available.' });
    try {
      const stream = await openStream({
        audio: {
          ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
          // Echo cancellation keeps the loopback from feeding on itself; gain stays manual.
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });
      if (run !== this.runId) {
        for (const t of stream.getTracks()) t.stop();
        return;
      }
      this.stream = stream;
      const src = ctx.createMediaStreamSource(stream);
      const input = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const dry = ctx.createGain();
      const wet = ctx.createGain();
      const reverb = ctx.createConvolver();
      reverb.buffer = makeImpulse(ctx, roomSeconds(this.snap.room));
      src.connect(input);
      input.connect(analyser);
      input.connect(dry).connect(out);
      input.connect(reverb).connect(wet).connect(out);
      this.nodes = { src, input, analyser, dry, wet, reverb };
      this.buf = new Float32Array(analyser.fftSize);
      this.apply();
      this.set({
        state: 'live',
        deviceId: stream.getAudioTracks()[0]?.getSettings().deviceId ?? deviceId,
      });
    } catch (e) {
      if (run === this.runId)
        this.set({ state: 'error', error: e instanceof Error ? e.message : String(e) });
    }
  }

  stop() {
    this.runId++;
    if (this.nodes) {
      this.nodes.src.disconnect();
      this.nodes.input.disconnect();
      this.nodes.dry.disconnect();
      this.nodes.wet.disconnect();
      this.nodes.reverb.disconnect();
      this.nodes = null;
    }
    if (this.stream) for (const t of this.stream.getTracks()) t.stop();
    this.stream = null;
    if (this.snap.state !== 'idle') this.set({ state: 'idle', error: '' });
  }

  setMonitor(on: boolean) {
    this.set({ monitor: on });
    this.apply();
  }
  setLevel(v: number) {
    this.set({ level: clamp(v, 0, 2) });
    this.apply();
  }
  setReverb(v: number) {
    this.set({ reverb: clamp(v, 0, 1) });
    this.apply();
  }
  setRoom(v: number) {
    this.set({ room: clamp(v, 0, 1) });
    const ctx = this.engine.ctx;
    if (ctx && this.nodes) this.nodes.reverb.buffer = makeImpulse(ctx, roomSeconds(this.snap.room));
  }

  /** Peak of the input right now, 0..1, for a meter. 0 when the mic is off. */
  peak(): number {
    if (!this.nodes || !this.buf) return 0;
    this.nodes.analyser.getFloatTimeDomainData(this.buf);
    let p = 0;
    for (const v of this.buf) p = Math.max(p, Math.abs(v));
    return Math.min(1, p);
  }

  /** The waveform of the last few milliseconds, for a scope. Returns false when the mic is off. */
  wave(out: Float32Array<ArrayBuffer>): boolean {
    if (!this.nodes) return false;
    this.nodes.analyser.getFloatTimeDomainData(out);
    return true;
  }

  private apply() {
    const n = this.nodes;
    const c = this.engine.ctx;
    if (!n || !c) return;
    const { monitor, level, reverb } = this.snap;
    n.input.gain.setTargetAtTime(level, c.currentTime, 0.02);
    n.dry.gain.setTargetAtTime(monitor ? 1 : 0, c.currentTime, 0.02);
    n.wet.gain.setTargetAtTime(monitor ? reverb * 1.5 : 0, c.currentTime, 0.02);
  }
}

let shared: MicInput | null = null;

/** The app-wide microphone, tied to the app-wide engine. */
export function getMic(engine: AudioEngine): MicInput {
  if (!shared) shared = new MicInput(engine);
  return shared;
}
