/**
 * reconnect-monitor.ts: decides when the reconnect dialog opens, closes and when the next try runs.
 *
 * Where it lives: packages/feedback, beside reconnect-model.ts (the numbers) and ReconnectHost.tsx
 * (the React glue). It has no React in it, so the gating rules are tested with fake timers.
 *
 * What it gives you: createReconnectMonitor(deps) with start(), retryNow(), dismiss(), getState()
 * and subscribe(). The dialog opens only after the API has answered at least once (so a static
 * preview or dev server with no API stays silent), after a few failed tries, or when the browser
 * reports offline. It closes on the first successful answer and calls onRecovered once.
 *
 * Worth knowing: a probe counts as an answer only when the reply is OK JSON. A static host that
 * falls back to index.html returns 200 with HTML, which must not count as the API being there.
 */
import { type LinkState, linkTransition, retryDelay } from './reconnect-model';

/** Failed tries in a row before the dialog opens (after the API has answered once). */
export const OPEN_AFTER_FAILURES = 3;
/** Nothing is shown during the first seconds after start, so a slow first load stays quiet. */
export const GRACE_MS = 5_000;
/** How often a healthy app checks the server, and how often an app that never got an answer retries. */
export const CHECK_INTERVAL_MS = 60_000;

export interface ReconnectSnapshot {
  open: boolean;
  link: LinkState;
  /** True once the API has answered with valid JSON. Until then the dialog never opens. */
  answered: boolean;
  failures: number;
  /** Delay until the next automatic try, in ms (0 when none is scheduled). */
  nextRetryMs: number;
  lastActivityAt?: number;
}

export interface MonitorDeps {
  /** Resolves true only when the server answered with a valid JSON body. */
  probe: () => Promise<boolean>;
  now: () => number;
  setTimer: (fn: () => void, ms: number) => unknown;
  clearTimer: (handle: unknown) => void;
  /** Called once when the dialog was open and the server answers again. */
  onRecovered?: () => void;
}

export interface ReconnectMonitor {
  start(): () => void;
  retryNow(): void;
  dismiss(): void;
  markOffline(): void;
  markOnline(): void;
  getState(): ReconnectSnapshot;
  subscribe(fn: () => void): () => void;
}

export function createReconnectMonitor(deps: MonitorDeps): ReconnectMonitor {
  let snap: ReconnectSnapshot = {
    open: false,
    link: 'online',
    answered: false,
    failures: 0,
    nextRetryMs: 0,
  };
  let dismissed = false;
  let startedAt = 0;
  let timer: unknown = null;
  let inFlight = false;
  const subs = new Set<() => void>();

  const shouldOpen = (s: ReconnectSnapshot): boolean => {
    if (!s.answered || dismissed) return false;
    if (deps.now() - startedAt < GRACE_MS) return false;
    // Once open, the dialog stays up until the server answers, so a retry that fails does not flicker it shut.
    return (
      s.link === 'offline' || s.failures >= OPEN_AFTER_FAILURES || (s.open && s.link !== 'online')
    );
  };

  const set = (patch: Partial<ReconnectSnapshot>) => {
    const next = { ...snap, ...patch };
    next.open = shouldOpen(next);
    snap = next;
    for (const fn of subs) fn();
  };

  const clear = () => {
    if (timer !== null) deps.clearTimer(timer);
    timer = null;
  };

  const later = (ms: number) => {
    clear();
    timer = deps.setTimer(() => void attempt(), ms);
  };

  async function attempt(): Promise<void> {
    if (inFlight) return;
    clear();
    inFlight = true;
    let ok = false;
    try {
      ok = await deps.probe();
    } catch {
      ok = false;
    } finally {
      inFlight = false;
    }

    if (ok) {
      const wasOpen = snap.open;
      dismissed = false;
      set({
        answered: true,
        failures: 0,
        link: 'online',
        nextRetryMs: 0,
        lastActivityAt: deps.now(),
      });
      if (wasOpen && !snap.open) deps.onRecovered?.();
      later(CHECK_INTERVAL_MS);
      return;
    }

    if (!snap.answered) {
      set({ nextRetryMs: CHECK_INTERVAL_MS });
      later(CHECK_INTERVAL_MS);
      return;
    }
    const failures = snap.failures + 1;
    const delay = retryDelay(failures - 1);
    set({ failures, link: 'reconnecting', nextRetryMs: delay });
    later(delay);
  }

  return {
    start() {
      startedAt = deps.now();
      void attempt();
      // Re-evaluate once the grace period is over, even if no probe lands in that window.
      const grace = deps.setTimer(() => set({}), GRACE_MS);
      return () => {
        clear();
        deps.clearTimer(grace);
      };
    },
    retryNow() {
      void attempt();
    },
    dismiss() {
      dismissed = true;
      set({});
    },
    markOffline() {
      set({ link: linkTransition(snap.link, 'offline') });
    },
    markOnline() {
      set({ link: linkTransition(snap.link, 'retry') });
      void attempt();
    },
    getState: () => snap,
    subscribe(fn) {
      subs.add(fn);
      return () => {
        subs.delete(fn);
      };
    },
  };
}
