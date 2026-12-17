import { BeatClock } from './clock';
import { type DomOptions, installDom } from './dom';
import { Emitter, type Handler } from './events';
import { MusicPlayer } from './music';
import { Narrator } from './narrator';
import {
  type AudioSettings,
  type BusName,
  channelGain,
  clamp,
  loadSettings,
  type MixerChannel,
  patchSettings,
  type StorageLike,
  type SyncGrid,
  saveSettings,
} from './settings';
import { SYNTH_SOUNDS, type SynthFn } from './synth';

/** One named sound. Give it a `synth` function, `samples` (urls), or both: the mixer chooses which to play. */
export interface SoundDef {
  synth?: SynthFn;
  samples?: string[];
  bus?: BusName;
  /** Loudness trim for this sound, 1 = as made. */
  gain?: number;
}

export interface PlayOptions {
  bus?: BusName;
  /** 0..1 loudness of this hit. */
  volume?: number;
  /** Semitones. */
  pitch?: number;
  /** -1 left .. 1 right. */
  pan?: number;
  /** Override the mixer's rhythm sync for this hit. */
  sync?: SyncGrid | 'inherit';
}

export type PlayArgs = PlayOptions & { sound: string };
export type EventMapping =
  | string
  | PlayArgs // biome-ignore lint/suspicious/noExplicitAny: mappings read app-defined event details
  | ((detail: any) => string | PlayArgs | null | undefined);

interface BusNodes {
  input: GainNode;
  duck: GainNode;
  level: GainNode;
  analyser: AnalyserNode;
}

interface Graph {
  buses: Record<BusName, BusNodes>;
  mix: GainNode;
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  dry: GainNode;
  reverb: ConvolverNode;
  wet: GainNode;
  main: GainNode;
  analyser: AnalyserNode;
  irSize: number;
}

export interface EngineOptions {
  /** Where the mixer is remembered. Defaults to localStorage when there is one. */
  storage?: StorageLike | null;
  /** Wait for the first user gesture before the context starts (browsers require it). Default true. */
  autoUnlock?: boolean;
}

/** Default event to sound mapping: apps override with `engine.map()`. */
const DEFAULT_MAP: Record<string, EventMapping> = {
  'ui:click': (d) => d?.sound ?? 'click',
  'ui:toggle': (d) => d?.sound ?? (d?.on ? 'toggleOn' : 'toggleOff'),
  'ui:hover': (d) => d?.sound ?? 'hover',
  'ui:scroll': (d) => ({ sound: 'tick', volume: clamp(0.4 + (d?.speed ?? 0) * 0.6, 0, 1) }),
  'ui:type': 'type',
  'ui:open': 'open',
  'ui:close': 'close',
  'notify:success': 'success',
  'notify:error': 'error',
  'notify:info': 'notify',
};

function makeImpulse(c: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return buf;
}

const roomSeconds = (size: number) => 0.3 + size * 3.2;
const BUS_NAMES: BusName[] = ['sfx', 'music', 'narrator'];

/**
 * Event-driven audio: apps emit events ("ui:click", "ball:bounce"), the engine maps them to sounds that are
 * either synthesised on the fly or decoded from sample files, runs them through a mixer
 * (Main, SFX, Music, Narrator) with EQ and reverb, and can lock them to a beat grid.
 */
export class AudioEngine {
  readonly clock = new BeatClock();
  readonly music = new MusicPlayer(this);
  readonly narrator = new Narrator(this);

  private emitter = new Emitter();
  private sounds = new Map<string, SoundDef>();
  private mappings = new Map<string, EventMapping>();
  private buffers = new Map<string, AudioBuffer>();
  private listeners = new Set<() => void>();
  private storage: StorageLike | null;
  private _ctx: AudioContext | null = null;
  private graph: Graph | null = null;
  private meters = new Map<string, Float32Array<ArrayBuffer>>();
  private speaking = false;
  private speechPulse = 0;
  private unlockOff: (() => void) | null = null;
  private settings: AudioSettings;

  constructor(opts: EngineOptions = {}) {
    this.storage =
      opts.storage === undefined
        ? typeof localStorage === 'undefined'
          ? null
          : localStorage
        : opts.storage;
    this.settings = loadSettings(this.storage ?? undefined);
    this.clock.bpm = this.settings.bpm;
    for (const [name, synth] of Object.entries(SYNTH_SOUNDS)) this.sounds.set(name, { synth });
    for (const [type, m] of Object.entries(DEFAULT_MAP)) this.mappings.set(type, m);
    if (opts.autoUnlock !== false && typeof window !== 'undefined') this.watchGesture();
  }

  // ---- settings (stable snapshot for useSyncExternalStore) ----

  getSettings = (): AudioSettings => this.settings;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  update(patch: Parameters<typeof patchSettings>[1]) {
    this.settings = patchSettings(this.settings, patch);
    saveSettings(this.settings, this.storage ?? undefined);
    this.applyGraph();
    for (const l of this.listeners) l();
  }

  // ---- context ----

  get ctx(): AudioContext | null {
    return this._ctx;
  }

  /** Create (or resume) the audio context. Safe to call often; returns null where WebAudio is missing. */
  ensure(): AudioContext | null {
    if (!this._ctx) {
      const AC =
        typeof window === 'undefined'
          ? undefined
          : (window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
      if (!AC) return null;
      try {
        this._ctx = new AC();
      } catch {
        return null;
      }
      this.clock.origin = this._ctx.currentTime;
      this.clock.bpm = this.settings.bpm;
      this.buildGraph(this._ctx);
      this.applyGraph();
    }
    if (this._ctx.state !== 'running') this._ctx.resume().catch(() => {});
    return this._ctx;
  }

  private watchGesture() {
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    const on = () => {
      this.ensure();
      if (this._ctx?.state === 'running') this.unlockOff?.();
    };
    for (const e of events) window.addEventListener(e, on, { capture: true, passive: true });
    this.unlockOff = () => {
      for (const e of events) window.removeEventListener(e, on, { capture: true });
      this.unlockOff = null;
    };
  }

  private buildGraph(c: AudioContext) {
    const g = (v = 1) => {
      const n = c.createGain();
      n.gain.value = v;
      return n;
    };
    const analyser = () => {
      const a = c.createAnalyser();
      a.fftSize = 512;
      return a;
    };
    const mix = g();
    const low = c.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 140;
    const mid = c.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 1100;
    mid.Q.value = 0.8;
    const high = c.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 6000;
    const dry = g();
    const wet = g(0);
    const reverb = c.createConvolver();
    reverb.buffer = makeImpulse(c, roomSeconds(this.settings.reverb.size));
    const main = g();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 8;
    comp.ratio.value = 6;
    const an = analyser();
    mix.connect(low).connect(mid).connect(high);
    high.connect(dry).connect(main);
    high.connect(reverb).connect(wet).connect(main);
    main.connect(comp).connect(an);
    comp.connect(c.destination);

    const bus = () => {
      const input = g();
      const duck = g();
      const level = g();
      const a = analyser();
      input.connect(duck).connect(level).connect(mix);
      level.connect(a);
      return { input, duck, level, analyser: a };
    };
    this.graph = {
      buses: { sfx: bus(), music: bus(), narrator: bus() },
      mix,
      low,
      mid,
      high,
      dry,
      reverb,
      wet,
      main,
      analyser: an,
      irSize: this.settings.reverb.size,
    };
  }

  private applyGraph() {
    const c = this._ctx;
    const gr = this.graph;
    if (!c || !gr) return;
    const s = this.settings;
    const t = c.currentTime;
    const ramp = (p: AudioParam, v: number, k = 0.04) => p.setTargetAtTime(v, t, k);
    ramp(gr.main.gain, channelGain(s.main));
    for (const b of BUS_NAMES) ramp(gr.buses[b].level.gain, channelGain(s[b]));
    ramp(gr.low.gain, s.eq.low);
    ramp(gr.mid.gain, s.eq.mid);
    ramp(gr.high.gain, s.eq.high);
    ramp(gr.wet.gain, s.reverb.mix * 1.2);
    ramp(gr.dry.gain, 1 - s.reverb.mix * 0.35);
    if (Math.abs(s.reverb.size - gr.irSize) > 0.02) {
      gr.reverb.buffer = makeImpulse(c, roomSeconds(s.reverb.size));
      gr.irSize = s.reverb.size;
    }
    this.clock.setBpm(s.bpm, t);
    this.applyDuck();
  }

  private applyDuck() {
    const c = this._ctx;
    const gr = this.graph;
    if (!c || !gr) return;
    const v = this.speaking && this.settings.duck ? 0.3 : 1;
    gr.buses.sfx.duck.gain.setTargetAtTime(v, c.currentTime, 0.12);
    gr.buses.music.duck.gain.setTargetAtTime(v, c.currentTime, 0.2);
  }

  /** The narrator calls this while it speaks so the other buses can step aside. */
  setSpeaking(on: boolean) {
    this.speaking = on;
    this.applyDuck();
    this.emitter.emit(on ? 'narrator:start' : 'narrator:end');
  }

  /** Speech synthesis cannot be metered, so the narrator pulses its meter on word boundaries. */
  pulseSpeech() {
    this.speechPulse = performance.now();
  }

  /** Where a source connects to feed a bus (SFX, music or narrator). Null when audio is unavailable. */
  busInput(bus: BusName): AudioNode | null {
    this.ensure();
    return this.graph?.buses[bus].input ?? null;
  }

  // ---- sounds ----

  register(name: string, def: SoundDef) {
    this.sounds.set(name, { ...this.sounds.get(name), ...def });
  }

  has(name: string) {
    return this.sounds.has(name);
  }

  names(): string[] {
    return [...this.sounds.keys()];
  }

  /** Fetch and decode every sample of every registered sound (or just `only`). Returns how many files loaded. */
  async loadSamples(only?: string[]): Promise<number> {
    const c = this.ensure();
    if (!c) return 0;
    const urls = new Set<string>();
    for (const [name, def] of this.sounds) {
      if (only && !only.includes(name)) continue;
      for (const u of def.samples ?? []) if (!this.buffers.has(u)) urls.add(u);
    }
    let n = 0;
    await Promise.all(
      [...urls].map(async (u) => {
        try {
          const res = await fetch(u);
          this.buffers.set(u, await c.decodeAudioData(await res.arrayBuffer()));
          n++;
        } catch (e) {
          console.warn('[audio] could not load sample', u.slice(0, 80), e);
        }
      }),
    );
    return n;
  }

  /** A decoded sample by url (music and narrator clips load through here too). */
  async buffer(url: string): Promise<AudioBuffer | null> {
    const hit = this.buffers.get(url);
    if (hit) return hit;
    const c = this.ensure();
    if (!c) return null;
    try {
      const b = await c.decodeAudioData(await (await fetch(url)).arrayBuffer());
      this.buffers.set(url, b);
      return b;
    } catch (e) {
      console.warn('[audio] could not load', url.slice(0, 80), e);
      return null;
    }
  }

  /**
   * Play a sound now, or on the next grid line when rhythm sync is on.
   * Returns the audio-clock time it will start, or null when nothing played.
   */
  play(name: string, o: PlayOptions = {}): number | null {
    const def = this.sounds.get(name);
    const c = this.ensure();
    if (!def || !c || !this.graph) return null;
    const bus = o.bus ?? def.bus ?? 'sfx';
    const grid = o.sync && o.sync !== 'inherit' ? o.sync : this.settings.sync;
    const t = this.clock.nextTime(c.currentTime + 0.003, grid);
    const vel = clamp((o.volume ?? 1) * (def.gain ?? 1), 0, 1.5);
    const pitch = o.pitch ?? 0;

    let dest: AudioNode = this.graph.buses[bus].input;
    if (o.pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(o.pan, -1, 1);
      p.connect(dest);
      dest = p;
    }

    const wantSamples = this.settings.sfxSource === 'samples';
    const urls = (def.samples ?? []).filter((u) => this.buffers.has(u));
    const useSample = urls.length > 0 && (wantSamples || !def.synth);
    if (useSample) {
      const buf = this.buffers.get(urls[Math.floor(Math.random() * urls.length)] as string);
      if (buf) {
        const src = c.createBufferSource();
        const g = c.createGain();
        src.buffer = buf;
        src.playbackRate.value = 2 ** (pitch / 12);
        g.gain.value = vel;
        src.connect(g).connect(dest);
        src.start(t);
      }
    } else if (def.synth) {
      def.synth(c, dest, t, { vel, pitch });
    } else return null;
    this.emitter.emit('played', { name, at: t, bus });
    return t;
  }

  // ---- events ----

  /** Make an event play a sound. Pass null to silence an event. */
  map(type: string, mapping: EventMapping | null) {
    if (mapping === null) this.mappings.delete(type);
    else this.mappings.set(type, mapping);
  }

  /** Something happened: play whatever is mapped to it, then tell listeners. */
  emit(type: string, detail?: unknown) {
    const m = this.mappings.get(type);
    const r = typeof m === 'function' ? m(detail) : m;
    if (r) this.play(...(typeof r === 'string' ? ([r] as const) : ([r.sound, r] as const)));
    this.emitter.emit(type, detail);
  }

  on(type: string, h: Handler): () => void {
    return this.emitter.on(type, h);
  }

  /** Turn real clicks, hovers, scrolls and typing in `root` into "ui:*" events. Returns the detach function. */
  attachDom(root?: Document | HTMLElement, o?: DomOptions): () => void {
    return installDom(this, root, o);
  }

  // ---- meters ----

  /** Current loudness 0..1 of a mixer channel, for level meters. */
  level(ch: MixerChannel): number {
    const gr = this.graph;
    if (!gr) return 0;
    const a = ch === 'main' ? gr.analyser : gr.buses[ch].analyser;
    let buf = this.meters.get(ch);
    if (!buf) {
      buf = new Float32Array(new ArrayBuffer(a.fftSize * 4));
      this.meters.set(ch, buf);
    }
    a.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += (buf[i] as number) ** 2;
    let v = Math.sqrt(sum / buf.length) * 3;
    if (ch === 'narrator' && this.speaking) {
      const age = performance.now() - this.speechPulse;
      const g = channelGain(this.settings.narrator) * channelGain(this.settings.main);
      v = Math.max(v, Math.exp(-age / 160) * 0.7 * Math.sqrt(g));
    }
    return clamp(v, 0, 1);
  }

  destroy() {
    this.music.stop();
    this.narrator.stop();
    this.unlockOff?.();
    this._ctx?.close().catch(() => {});
    this._ctx = null;
    this.graph = null;
    this.listeners.clear();
  }
}
