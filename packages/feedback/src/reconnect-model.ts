/**
 * reconnect-model.ts: the numbers and states behind the reconnect dialog, with no React in them.
 *
 * Where it lives: packages/feedback, next to ReconnectDialog.tsx. The dialog only draws what
 * this file decides: how long to wait before the next try, which connection state the app is in,
 * how full a resource bar is, and which colour its threshold asks for.
 *
 * What it gives you: retryDelay(attempt) (1 s, 2 s, 4 s ... capped at 30 s), linkTransition()
 * (offline, reconnecting, online), clampPercent(), barTone(), and lastActivityLabel() which
 * wraps relativeTime from inbox.ts so the wording matches the bell.
 *
 * Worth knowing: bar colour changes only by threshold token (ok, warn, danger), never by size,
 * so a bar never jumps when a value crosses a line.
 */
import type { Lang } from './catalog';
import { relativeTime } from './inbox';

export type LinkState = 'online' | 'offline' | 'reconnecting';
export type LinkEvent = 'offline' | 'retry' | 'failed' | 'online';

export const RETRY_BASE_MS = 1_000;
export const RETRY_CAP_MS = 30_000;
export const WARN_FROM = 70;
export const DANGER_FROM = 90;

/** Wait before retry number `attempt` (0 for the first): doubles each time, capped at 30 s. */
export function retryDelay(attempt: number): number {
  const n = Math.max(0, Math.floor(attempt));
  return Math.min(RETRY_BASE_MS * 2 ** n, RETRY_CAP_MS);
}

/** Connection state after an event. Coming back online always ends in `online`. */
export function linkTransition(state: LinkState, event: LinkEvent): LinkState {
  if (event === 'online') return 'online';
  if (event === 'offline') return 'offline';
  if (state === 'online') return 'online';
  return 'reconnecting';
}

/** Keeps a percentage between 0 and 100. NaN counts as 0. */
export function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** Percentage of `max` that `value` represents, clamped to 0 to 100. */
export function barPercent(value: number, max: number): number {
  if (max <= 0) return 0;
  return clampPercent((value / max) * 100);
}

export type BarTone = 'ok' | 'warn' | 'danger';

/** Colour family of a resource bar: the only thing that changes when a value gets high. */
export function barTone(percent: number): BarTone {
  const p = clampPercent(percent);
  if (p >= DANGER_FROM) return 'danger';
  if (p >= WARN_FROM) return 'warn';
  return 'ok';
}

/** "Just now" under 45 s, then "2 minutes ago" style, in the person's language. */
export function lastActivityLabel(at: number, now: number, lang: Lang): string {
  return relativeTime(at, now, lang);
}
