// Live build info for the app shell: which build is running, whether a newer one is out, and the CI run.
import type { CiFetcher, CiRun, CiStatus } from './ci-progress';

export const BUILD_URL = '/design/api/build';
export const VERSION_URL = '/design/version.json';

/** Shape of GET /design/api/build (worker getBuild). Only the fields the shell shows are typed. */
export interface BuildPayload {
  version: string;
  commit: string | null;
  builtAt: string | null;
  run: {
    id: number | string;
    state: 'queued' | 'running' | 'success' | 'failed' | 'cancelled';
    startedAt: string;
    averageSeconds: number | null;
  } | null;
  runUnavailable: string | null;
}

const STATUS: Record<'queued' | 'running' | 'success' | 'failed' | 'cancelled', CiStatus> = {
  queued: 'queued',
  running: 'running',
  success: 'done',
  failed: 'failed',
  cancelled: 'failed',
};

/** Maps the worker payload to the CiFetcher contract used by CiPill. Pure, so it is tested on its own. */
export function ciFromBuild(b: BuildPayload): {
  run: CiRun | null;
  pastDurationsMs: number[];
} {
  if (!b.run) return { run: null, pastDurationsMs: [] };
  const startedAt = Date.parse(b.run.startedAt);
  return {
    run: {
      id: b.run.id,
      status: STATUS[b.run.state],
      startedAt: Number.isFinite(startedAt) ? startedAt : undefined,
    },
    pastDurationsMs: b.run.averageSeconds ? [b.run.averageSeconds * 1000] : [],
  };
}

/** A CI fetcher for CiPill. Throws on HTTP errors so useCiRun keeps the last known state. */
export function buildCiFetcher(url = BUILD_URL, f: typeof fetch = fetch): CiFetcher {
  return async () => {
    const res = await f(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`build ${res.status}`);
    return ciFromBuild((await res.json()) as BuildPayload);
  };
}

/** Reads the deployed commit from version.json (`{ sha, built }`). Null on any failure. */
export async function fetchBuildSha(
  url = VERSION_URL,
  f: typeof fetch = fetch,
): Promise<string | null> {
  try {
    const res = await f(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { sha?: unknown };
    return typeof j.sha === 'string' ? j.sha : null;
  } catch {
    return null;
  }
}

/** True when the newest known build differs from the one this page was loaded with. */
export function isNewBuild(baseline: string | null, latest: string | null): boolean {
  return baseline !== null && latest !== null && latest !== baseline && latest !== 'dev';
}
