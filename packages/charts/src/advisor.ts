/**
 * advisor.ts: the automatic quality advisor that lowers graphics quality when the frame rate drops.
 *
 * Context: charts and 3D views in Blue Design apps must stay smooth on weak devices. The PerfPanel
 * (PerfPanel.tsx) feeds this class one fps sample per tick and shows the advice it returns.
 * Problem it solves: a single slow frame should not change quality, and a change should not flip
 * back and forth. It also keeps the user in charge: every auto change can be undone.
 * What it implements: QualityAdvisor, a small state machine over a ladder of quality levels
 * (best to worst). sample() steps down one rung after fps stays under lowFps for sustainMs,
 * waits cooldownMs between changes, and returns the Advice; undo() reverts the last change;
 * setLevel() resyncs after the user picks a level by hand.
 * Gotcha: fps of 0 or less is treated as "no reading", not as a slow frame.
 * Adapted from the Chess app's perfAdvisor.
 */
/**
 * Auto quality advisor (after Chess perfAdvisor): steps quality down one rung when fps stays low
 * for `sustainMs`, at most once per `cooldownMs`, and remembers the change so it can be undone.
 */
export interface AdvisorOptions {
  /** Quality rungs from best to worst. */
  ladder: string[];
  initial?: string;
  lowFps?: number;
  sustainMs?: number;
  cooldownMs?: number;
}
export interface Advice {
  from: string;
  to: string;
  at: number;
  /** English text, kept for callers without the catalog; the UI formats fps and seconds itself. */
  reason: string;
  fps: number;
  seconds: number;
}

export class QualityAdvisor {
  private readonly o: Required<Omit<AdvisorOptions, 'ladder' | 'initial'>> & { ladder: string[] };
  private idx: number;
  private lowSince: number | null = null;
  private lastApplied = Number.NEGATIVE_INFINITY;
  private last: Advice | null = null;

  constructor(opts: AdvisorOptions) {
    this.o = { lowFps: 45, sustainMs: 4000, cooldownMs: 45000, ...opts };
    this.idx = Math.max(0, opts.ladder.indexOf(opts.initial ?? opts.ladder[0] ?? ''));
  }

  get level(): string {
    return this.o.ladder[this.idx] ?? '';
  }
  get lastAdvice(): Advice | null {
    return this.last;
  }
  /** Seconds until the next auto change may happen, 0 when ready. */
  cooldownLeft(now: number): number {
    return Math.max(0, Math.ceil((this.lastApplied + this.o.cooldownMs - now) / 1000));
  }

  /** Feed one fps reading; returns advice when an auto-fix was just applied. */
  sample(now: number, fps: number): Advice | null {
    if (fps >= this.o.lowFps || fps <= 0) {
      this.lowSince = null;
      return null;
    }
    if (this.lowSince === null) this.lowSince = now;
    if (now - this.lowSince < this.o.sustainMs) return null;
    if (now - this.lastApplied < this.o.cooldownMs) return null;
    if (this.idx >= this.o.ladder.length - 1) return null;
    const from = this.level;
    this.idx += 1;
    this.lastApplied = now;
    this.lowSince = null;
    const seconds = Math.round(this.o.sustainMs / 1000);
    this.last = {
      from,
      to: this.level,
      at: now,
      reason: `${Math.round(fps)} fps for ${seconds} s`,
      fps: Math.round(fps),
      seconds,
    };
    return this.last;
  }

  /** Revert the last auto-fix. Restarts the cooldown so the advisor does not immediately redo it. */
  undo(now: number): boolean {
    if (!this.last) return false;
    this.idx = Math.max(0, this.o.ladder.indexOf(this.last.from));
    this.last = null;
    this.lastApplied = now;
    this.lowSince = null;
    return true;
  }

  /** Sync after the user picks a level by hand. */
  setLevel(level: string) {
    const i = this.o.ladder.indexOf(level);
    if (i >= 0) this.idx = i;
    this.last = null;
    this.lowSince = null;
  }
}
