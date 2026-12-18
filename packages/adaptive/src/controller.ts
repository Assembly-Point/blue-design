/**
 * controller.ts: the state machine that decides when to switch performance mode
 * This is the brain of adaptive performance. It samples the device, scores the signals and decides whether to step up or down a mode.
 * The timing rules are deliberate: a slowdown must last SUSTAIN_DOWN_MS before anything changes, and going back up is slower (SUSTAIN_UP_MS), so a device that just struggled gets time to prove it recovered.
 * RATE_LIMIT_MS keeps the page from flip-flopping, and UNDO_QUIET_MS means that after a person clicks Undo, Auto stays out of the way for ten minutes.
 * Every automatic change is announced through a Notifier with an Undo action, so the user can always revert it.
 * The controller also writes the result to the page through dom.ts and remembers the person's choice through storage.ts.
 * AdaptiveController is a class with subscribers, so React hooks can follow it with useSyncExternalStore.
 * NEUTRAL_ENV and WEAK_DEVICE are the baseline and the simulated weak phone used by tests and the simulator.
 */

import { applyToRoot, type RootLike, syncAutoplay } from './dom';
import { FrameSampler } from './frames';
import { perfProfile } from './profile';
import { collectSignals, compareModes, recommend } from './signals';
import { DEFAULT_STORED, readStored, type StorageLike, writeStored } from './storage';
import {
  type AdaptiveState,
  type AutoChange,
  DEFAULT_EFFECTS,
  type EffectKey,
  type Env,
  type EnvSnapshot,
  type PerfMode,
  type PerfPref,
  type PerfProfile,
  type Signal,
} from './types';

export const SUSTAIN_DOWN_MS = 4000;
export const RATE_LIMIT_MS = 45000;
/** Going back up is slower than going down: a device that just struggled gets time to prove it recovered. */
export const SUSTAIN_UP_MS = 30000;
export const RATE_LIMIT_UP_MS = 90000;
/** After Undo, Auto leaves the person's choice alone this long. */
export const UNDO_QUIET_MS = 10 * 60 * 1000;
const LOW_FPS = 45;

/** The one thing we need from a notification system. @blue-design/feedback's `toasts` already fits. */
export interface Notifier {
  undoable(o: { title: string; onUndo: () => void; label?: string; ms?: number }): unknown;
}

export interface ControllerOptions {
  env: Env;
  storage?: StorageLike | null;
  root?: RootLike | null;
  notifier?: Notifier | null;
  /** Text for the Undo notification, so the caller owns the language. */
  describe?: (change: AutoChange) => { title: string; label: string };
  now?: () => number;
}

export const NEUTRAL_ENV: EnvSnapshot = {
  deviceMemory: null,
  cores: null,
  battery: null,
  saveData: false,
  effectiveType: null,
  reducedMotion: false,
  reducedData: false,
  gpuRenderer: null,
  visible: true,
};

export const WEAK_DEVICE: Partial<EnvSnapshot> = {
  deviceMemory: 2,
  battery: { level: 0.15, charging: false },
  effectiveType: '2g',
};

export class AdaptiveController {
  private readonly env: Env;
  private readonly storage: StorageLike | null;
  private readonly root: RootLike | null;
  private readonly now: () => number;
  private notifier: Notifier | null;
  private readonly describe?: ControllerOptions['describe'];
  private readonly sampler = new FrameSampler();
  private readonly subs = new Set<() => void>();
  private stored = DEFAULT_STORED;
  private sim: Partial<EnvSnapshot> | null = null;
  private auto: PerfMode = 'full';
  private undo: AutoChange | null = null;
  private lastChange = Number.NEGATIVE_INFINITY;
  private lastUp = Number.NEGATIVE_INFINITY;
  private worseSince: number | null = null;
  private betterSince: number | null = null;
  private lowFpsSince: number | null = null;
  private quietUntil = Number.NEGATIVE_INFINITY;
  private state!: AdaptiveState;
  private offEnv: (() => void) | null = null;

  constructor(o: ControllerOptions) {
    this.env = o.env;
    this.storage = o.storage ?? null;
    this.root = o.root ?? null;
    this.notifier = o.notifier ?? null;
    this.describe = o.describe;
    this.now = o.now ?? (() => Date.now());
    this.stored = readStored(this.storage);
    this.auto = this.recommendNow().mode; // boot: trust the static signals at once, no gate
    this.state = this.build();
    this.apply();
  }

  /** Start listening to the environment. Returns a stop function. */
  start(): () => void {
    this.offEnv?.();
    this.offEnv = this.env.subscribe(() => this.tick());
    return () => {
      this.offEnv?.();
      this.offEnv = null;
    };
  }

  setNotifier(n: Notifier | null): void {
    this.notifier = n;
  }

  getState = (): AdaptiveState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  };

  getProfile(): PerfProfile {
    return perfProfile(this.state.mode, this.state.effects);
  }

  /** Feed one requestAnimationFrame timestamp. */
  frame(t: number): void {
    if (this.snapshot().visible) this.sampler.push(t);
    else this.sampler.reset();
  }

  /** Re-evaluate. Call about once a second and whenever the environment changes. */
  tick(at: number = this.now()): void {
    const snap = this.snapshot();
    if (!snap.visible) {
      this.sampler.reset();
      this.lowFpsSince = null;
    }
    const frames = snap.visible ? this.sampler.stats() : null;
    if (frames && frames.samples >= 30 && frames.fps < LOW_FPS) this.lowFpsSince ??= at;
    else this.lowFpsSince = null;
    const rec = recommend(
      collectSignals(snap, frames, this.lowFpsSince ? at - this.lowFpsSince : 0),
    );
    this.step(rec.mode, rec.reasons, at);
    this.state = this.build(rec, frames, at);
    this.emit();
  }

  /** Auto switches are gated: 4 s sustained to go lighter, 45 s between changes, slower to come back. */
  private step(target: PerfMode, reasons: Signal[], at: number): void {
    if (at < this.quietUntil) return;
    const d = compareModes(target, this.auto);
    if (d > 0) {
      this.betterSince = null;
      this.worseSince ??= at;
      if (at - this.worseSince >= SUSTAIN_DOWN_MS && at - this.lastChange >= RATE_LIMIT_MS) {
        this.switchAuto(target, reasons, at);
      }
    } else if (d < 0) {
      this.worseSince = null;
      this.betterSince ??= at;
      if (
        at - this.betterSince >= SUSTAIN_UP_MS &&
        at - this.lastChange >= RATE_LIMIT_MS &&
        at - this.lastUp >= RATE_LIMIT_UP_MS
      ) {
        // One rung at a time on the way up.
        this.switchAuto(this.auto === 'economy' ? 'balanced' : 'full', reasons, at, true);
      }
    } else {
      this.worseSince = null;
      this.betterSince = null;
    }
  }

  private switchAuto(to: PerfMode, reasons: Signal[], at: number, up = false): void {
    const from = this.auto;
    this.auto = to;
    this.lastChange = at;
    this.worseSince = null;
    this.betterSince = null;
    if (up) this.lastUp = at;
    // Only changes the person did not ask for, and that cost them something, offer Undo.
    this.undo = up ? null : { from, to, at, reasons: reasons.map((r) => r.id) };
    this.apply();
    this.offerUndo();
  }

  private offerUndo(): void {
    if (!this.undo || this.stored.pref !== 'auto') return;
    const change = this.undo;
    const text = this.describe?.(change) ?? {
      title: `Switched to ${change.to} mode`,
      label: 'Undo',
    };
    this.notifier?.undoable({
      title: text.title,
      label: text.label,
      onUndo: () => this.undoAuto(),
    });
  }

  /** Revert the last automatic switch and leave Auto quiet for a while. */
  undoAuto(): void {
    const u = this.undo;
    if (!u) return;
    this.auto = u.from;
    this.undo = null;
    this.quietUntil = this.now() + UNDO_QUIET_MS;
    this.worseSince = null;
    this.apply();
    this.refresh();
  }

  /** The person's choice always wins and is remembered. */
  setPref(pref: PerfPref): void {
    this.stored = { ...this.stored, pref };
    this.undo = null;
    writeStored(this.storage, this.stored);
    this.apply();
    this.refresh();
  }

  setEffect(key: EffectKey, on: boolean): void {
    this.stored = { ...this.stored, effects: { ...this.stored.effects, [key]: on } };
    writeStored(this.storage, this.stored);
    this.apply();
    this.refresh();
  }

  /** Back to Auto with every effect on, and forget the quiet period. */
  reset(): void {
    this.stored = { pref: 'auto', effects: DEFAULT_EFFECTS };
    this.undo = null;
    this.quietUntil = Number.NEGATIVE_INFINITY;
    this.lastChange = Number.NEGATIVE_INFINITY;
    writeStored(this.storage, this.stored);
    this.auto = this.recommendNow().mode;
    this.apply();
    this.refresh();
  }

  /** Another tab changed the stored choice. */
  reloadFromStorage(): void {
    this.stored = readStored(this.storage);
    this.apply();
    this.refresh();
  }

  /** Pretend the device looks like `patch` (the demo). Null goes back to the real device. */
  simulate(patch: Partial<EnvSnapshot> | null): void {
    this.sim = patch;
    this.worseSince = null;
    this.betterSince = null;
    this.lastChange = Number.NEGATIVE_INFINITY;
    this.quietUntil = Number.NEGATIVE_INFINITY;
    // A simulated device is shown right away; the real thing goes through the gates.
    const from = this.auto;
    const rec = this.recommendNow();
    this.auto = rec.mode;
    // A simulated drop is announced like a real one, so the toast and Undo can be tried.
    this.undo =
      patch && compareModes(this.auto, from) > 0
        ? { from, to: this.auto, at: this.now(), reasons: rec.reasons.map((r) => r.id) }
        : null;
    this.apply();
    this.offerUndo();
    this.refresh();
  }

  private snapshot(): EnvSnapshot {
    return { ...this.env.read(), ...(this.sim ?? {}) };
  }

  private recommendNow() {
    return recommend(collectSignals(this.snapshot(), null));
  }

  private effective(): PerfMode {
    return this.stored.pref === 'auto' ? this.auto : this.stored.pref;
  }

  private apply(): void {
    if (this.root)
      applyToRoot(this.root, perfProfile(this.effective(), this.stored.effects), this.stored.pref);
    if (typeof document !== 'undefined' && this.root === document.documentElement) {
      syncAutoplay(
        document,
        perfProfile(this.effective(), this.stored.effects).animationScale <= 0,
      );
    }
  }

  private refresh(): void {
    this.state = this.build();
    this.emit();
  }

  private build(
    rec = this.recommendNow(),
    frames: AdaptiveState['frames'] = this.state?.frames ?? null,
    at: number = this.now(),
  ): AdaptiveState {
    const wait = Math.max(this.lastChange + RATE_LIMIT_MS - at, this.quietUntil - at, 0);
    return {
      pref: this.stored.pref,
      auto: this.auto,
      mode: this.effective(),
      effects: this.stored.effects,
      recommendation: rec,
      frames,
      undo: this.undo,
      simulated: this.sim !== null,
      cooldownLeft: Math.ceil(wait / 1000),
    };
  }

  private emit(): void {
    for (const fn of this.subs) fn();
  }
}
