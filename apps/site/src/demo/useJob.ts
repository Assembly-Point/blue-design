/**
 * useJob.ts: a simulated job that advances one item at a time, with a smoothed time left.
 *
 * Where it lives: apps/site/src/demo. ProgressDemo.tsx runs two of them (harvest and baking).
 * Problem: the Progress component needs a count and an ETA, and an ETA from one step is jumpy.
 * What it does: while running, each item takes the next delay of `delays` (steady but uneven), then
 * `nextRate` smooths the speed and `remainingMs` turns it into the time left. Pause keeps the speed.
 * Gotcha: the clock restarts on resume, so the pause itself never counts as a slow item.
 */
import { nextRate, type RateState, remainingMs } from '@blue-design/ui';
import { useCallback, useEffect, useState } from 'react';

export interface Job {
  value: number;
  total: number;
  running: boolean;
  done: boolean;
  /** Milliseconds left, null while the speed is still unknown. */
  left: number | null;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

export function useJob(total: number, delays: readonly number[]): Job {
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);
  const [rate, setRate] = useState<RateState | null>(null);

  useEffect(() => {
    if (!running) return;
    if (value >= total) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(
      () => {
        const next = value + 1;
        setValue(next);
        setRate((prev) => nextRate(prev, next, performance.now()));
      },
      delays[value % delays.length] ?? 500,
    );
    return () => window.clearTimeout(timer);
  }, [running, value, total, delays]);

  const start = useCallback(() => {
    if (value >= total) {
      setValue(0);
      setRate(nextRate(null, 0, performance.now()));
    } else {
      setRate((prev) =>
        prev && prev.value === value
          ? { ...prev, atMs: performance.now() }
          : nextRate(null, value, performance.now()),
      );
    }
    setRunning(true);
  }, [value, total]);

  const pause = useCallback(() => setRunning(false), []);
  const reset = useCallback(() => {
    setRunning(false);
    setValue(0);
    setRate(null);
  }, []);

  const done = value >= total;
  return {
    value,
    total,
    running,
    done,
    left: done ? 0 : remainingMs(value, total, rate?.rate ?? null),
    start,
    pause,
    reset,
  };
}
