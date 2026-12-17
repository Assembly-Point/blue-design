/**
 * ci-progress.ts: the arithmetic for the build progress shown by CiPill: how far along and how long left.
 *
 * Context: CiPill.tsx shows the state of the newest CI run of an app. A progress bar that only says
 * "running" is not much use, so the estimate uses how long the last few runs took.
 * What it implements: CiStatus and CiRun (the run as the server reports it), CiFetcher (the function
 * that asks for the run), median, ciProgress (the share of the estimated duration already spent,
 * 0 to 1), ciEtaSeconds (the seconds left, or null when there is no history), isActive (queued or
 * running) and formatEta (a short label such as "2 min").
 * Gotcha: the estimate depends on past run durations, so a new app with no history shows progress
 * without a reliable time left.
 */
export type CiStatus = 'queued' | 'running' | 'done' | 'failed';

export interface CiRun {
  id: string | number;
  status: CiStatus;
  /** ms epoch */
  startedAt?: number;
}

/** Fetcher prop contract: returns the latest run, or null when none. */
export type CiFetcher = () => Promise<{ run: CiRun | null; pastDurationsMs: number[] }>;

export function median(xs: readonly number[]): number {
  const s = xs.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (!s.length) return 0;
  const m = s.length >> 1;
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}

/** Progress 0..1, capped at 0.95 while running so it never claims to be done early. */
export function ciProgress(run: CiRun, pastDurationsMs: readonly number[], now: number): number {
  if (run.status === 'done' || run.status === 'failed') return 1;
  if (run.status === 'queued' || run.startedAt == null) return 0;
  const med = median(pastDurationsMs);
  if (!med) return 0;
  return Math.min(0.95, Math.max(0, (now - run.startedAt) / med));
}

/** Seconds left, or null when unknown. Never negative. */
export function ciEtaSeconds(
  run: CiRun,
  pastDurationsMs: readonly number[],
  now: number,
): number | null {
  if (run.status !== 'running' || run.startedAt == null) return null;
  const med = median(pastDurationsMs);
  if (!med) return null;
  return Math.max(0, Math.round((med - (now - run.startedAt)) / 1000));
}

export const isActive = (run: CiRun | null): boolean =>
  run != null && (run.status === 'queued' || run.status === 'running');

export function formatEta(seconds: number | null): string {
  if (seconds == null) return '';
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m${String(seconds % 60).padStart(2, '0')}s`;
}
