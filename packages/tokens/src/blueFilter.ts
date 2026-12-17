/**
 * blueFilter.ts: the rules of the blue-light filter, with no DOM and no React.
 *
 * Context: the yellow filter (BlueLightFilter.tsx) warms the screen for people who read late. Its
 * settings can be manual, or automatic between a start and an end time. This file decides how strong
 * the overlay is at any moment, so the rules can be tested with plain numbers.
 * What it implements: BlueFilter (automatic, manual on or off, start and end times, strength),
 * DEFAULT_FILTER, parseTime ("HH:MM" to minutes), normalizeFilter (repairs saved data), and
 * filterOpacity (the overlay opacity now, scaled to MAX_OPACITY, which is 0.6 at most).
 * Gotcha: the window can cross midnight (for example 22:00 to 06:00), so the check must handle an end
 * time earlier than the start time.
 */
/** Yellow light filter: pure logic. The overlay opacity never exceeds MAX_OPACITY. */
export const MAX_OPACITY = 0.6;

export interface BlueFilter {
  /** Follow the start/end window instead of the manual switch. */
  automatic: boolean;
  /** Manual switch, used when automatic is false. */
  on: boolean;
  /** "HH:MM" local time the filter starts. */
  start: string;
  /** "HH:MM" local time the filter ends. */
  end: string;
  /** 0 to 1, scaled to MAX_OPACITY. */
  strength: number;
}

export const DEFAULT_FILTER: BlueFilter = {
  automatic: false,
  on: false,
  start: '22:00',
  end: '06:00',
  strength: 0.5,
};

export function parseTime(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** True when `now` falls in the start..end window; the window may wrap midnight. */
export function isFilterTime(now: Date, filter: Pick<BlueFilter, 'start' | 'end'>): boolean {
  const start = parseTime(filter.start);
  const end = parseTime(filter.end);
  if (start === null || end === null || start === end) return false;
  const t = now.getHours() * 60 + now.getMinutes();
  return start < end ? t >= start && t < end : t >= start || t < end;
}

export function clamp01(n: number): number {
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
}

export function filterOpacity(now: Date, filter: BlueFilter): number {
  const active = filter.automatic ? isFilterTime(now, filter) : filter.on;
  return active ? clamp01(filter.strength) * MAX_OPACITY : 0;
}

/** Validate untrusted stored data; anything invalid falls back to the default. */
export function normalizeFilter(raw: unknown): BlueFilter {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const time = (v: unknown, fallback: string) =>
    typeof v === 'string' && parseTime(v) !== null ? v : fallback;
  return {
    automatic: typeof r.automatic === 'boolean' ? r.automatic : DEFAULT_FILTER.automatic,
    on: typeof r.on === 'boolean' ? r.on : DEFAULT_FILTER.on,
    start: time(r.start, DEFAULT_FILTER.start),
    end: time(r.end, DEFAULT_FILTER.end),
    strength:
      typeof r.strength === 'number' && Number.isFinite(r.strength)
        ? clamp01(r.strength)
        : DEFAULT_FILTER.strength,
  };
}
