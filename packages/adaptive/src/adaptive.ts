import { AdaptiveController, type ControllerOptions } from './controller';
import { browserEnv } from './env';
import { switchedText } from './messages';
import { STORAGE_KEY } from './storage';
import type { PerfMode } from './types';

let instance: AdaptiveController | null = null;
let stop: (() => void) | null = null;

/**
 * The page-wide controller. Created on first use, wired to the real device, localStorage and <html>.
 * Pass `overrides` on the first call to inject an environment (tests, demos).
 */
export function getAdaptive(overrides?: Partial<ControllerOptions>): AdaptiveController {
  if (instance) return instance;
  const browser = typeof window !== 'undefined';
  instance = new AdaptiveController({
    env: browserEnv(),
    storage: browser ? safeStorage() : null,
    root: browser ? document.documentElement : null,
    describe: (c) => switchedText(c),
    ...overrides,
  });
  return instance;
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Start sampling frames and watching the device. Idempotent. Returns a stop function. */
export function startAdaptive(overrides?: Partial<ControllerOptions>): () => void {
  const c = getAdaptive(overrides);
  if (stop || typeof window === 'undefined') return () => {};
  const offEnv = c.start();
  let raf = 0;
  const loop = (t: number) => {
    c.frame(t);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const timer = setInterval(() => c.tick(), 1000);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) c.reloadFromStorage();
  };
  window.addEventListener('storage', onStorage);
  c.tick();
  stop = () => {
    offEnv();
    cancelAnimationFrame(raf);
    clearInterval(timer);
    window.removeEventListener('storage', onStorage);
    stop = null;
  };
  return stop;
}

/** The mode in force right now, without React. Safe before start (returns 'full'). */
export function getPerfMode(): PerfMode {
  return instance?.getState().mode ?? 'full';
}

export function subscribePerfMode(fn: () => void): () => void {
  return getAdaptive().subscribe(fn);
}

/** For tests: drop the singleton. */
export function resetAdaptive(): void {
  stop?.();
  instance = null;
}
