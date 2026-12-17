/**
 * schedule.ts: decides whether a schedule trigger is due, from an injected clock.
 *
 * Interval rules fire once `minutes` have passed since their last run (the first tick only starts the
 * clock). Daily rules fire once per local day, at the first tick at or after HH:MM. Nothing here reads
 * the real time: tick(now) gets it from the caller, so tests drive time with plain numbers.
 */
import type { Rule } from './model';

export interface ScheduleState {
  lastRunAt?: number;
}

export function isScheduleDue(rule: Rule, state: ScheduleState, now: number): boolean {
  const t = rule.trigger;
  if (t.kind !== 'schedule') return false;
  if (t.mode === 'interval') {
    if (state.lastRunAt === undefined) return false;
    return now - state.lastRunAt >= t.minutes * 60_000;
  }
  const [h, m] = t.time.split(':').map(Number);
  const d = new Date(now);
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
  if (now < target) return false;
  return state.lastRunAt === undefined || state.lastRunAt < target;
}
