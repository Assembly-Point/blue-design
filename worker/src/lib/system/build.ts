/**
 * build.ts: reads the GitHub Actions history to report the build and deploy state
 * The status page shows whether the latest build passed, when it ran and how long a build usually takes.
 * getBuild asks the GitHub API for recent workflow runs and caches the answer in KV for BUILD_CACHE_TTL_SECONDS, so the page does not hit GitHub on every visit.
 * runState turns GitHub's status and conclusion pair into one of queued, running, success, failed or cancelled.
 * summarizeRun and averageSeconds compute the numbers the page displays from the raw run list.
 * The fetcher is passed in as an argument, so tests can supply a fixed response instead of calling GitHub.
 */

import type { SystemEnv } from './env';

export const BUILD_CACHE_KEY = 'system:build:v1';
export const BUILD_CACHE_TTL_SECONDS = 60;
type Fetcher = typeof fetch;
export type RunState = 'queued' | 'running' | 'success' | 'failed' | 'cancelled';

export interface GhRun {
  id: number;
  name: string | null;
  status: string;
  conclusion: string | null;
  html_url: string;
  run_started_at: string | null;
  created_at: string;
  updated_at: string;
}

const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function runState(r: Pick<GhRun, 'status' | 'conclusion'>): RunState {
  if (r.status === 'queued' || r.status === 'waiting' || r.status === 'pending') return 'queued';
  if (r.status !== 'completed') return 'running';
  if (r.conclusion === 'success') return 'success';
  if (r.conclusion === 'cancelled') return 'cancelled';
  return 'failed';
}

const seconds = (a: string, b: string) => Math.max(0, (Date.parse(b) - Date.parse(a)) / 1000);

/** Average duration of past successful runs, in seconds, or null when there are none. */
export function averageSeconds(runs: GhRun[]): number | null {
  const done = runs
    .filter((r) => runState(r) === 'success')
    .map((r) => seconds(r.run_started_at ?? r.created_at, r.updated_at))
    .filter((s) => s > 0);
  return done.length === 0 ? null : Math.round(done.reduce((a, b) => a + b, 0) / done.length);
}

export function summarizeRun(runs: GhRun[], now = Date.now()) {
  const latest = runs[0];
  if (!latest) return null;
  const state = runState(latest);
  const started = latest.run_started_at ?? latest.created_at;
  const active = state === 'queued' || state === 'running';
  const elapsed = Math.round(
    active ? Math.max(0, (now - Date.parse(started)) / 1000) : seconds(started, latest.updated_at),
  );
  const avg = averageSeconds(runs.slice(1));
  return {
    id: latest.id,
    name: latest.name ?? 'Workflow run',
    state,
    url: latest.html_url,
    startedAt: started,
    elapsedSeconds: elapsed,
    etaSeconds: active && avg !== null ? Math.max(0, avg - elapsed) : null,
    averageSeconds: avg,
  };
}

export async function getBuild(env: SystemEnv, f: Fetcher = fetch, now = Date.now()) {
  const base = {
    version: env.BUILD_VERSION ?? 'dev',
    commit: env.BUILD_COMMIT ?? null,
    builtAt: env.BUILD_TIME ?? null,
  };
  const repo = env.GITHUB_REPO;
  if (!repo || !REPO.test(repo)) {
    return { ...base, run: null, runUnavailable: 'GITHUB_REPO is not set' };
  }
  let runs = (await env.CACHE.get(BUILD_CACHE_KEY, 'json').catch(() => null)) as GhRun[] | null;
  if (!runs) {
    try {
      const res = await f(`https://api.github.com/repos/${repo}/actions/runs?per_page=20`, {
        signal: AbortSignal.timeout(6000),
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'blue-design-worker',
          ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
        },
      });
      if (!res.ok) return { ...base, run: null, runUnavailable: `GitHub answered ${res.status}` };
      runs = ((await res.json()) as { workflow_runs?: GhRun[] }).workflow_runs ?? [];
      await env.CACHE.put(BUILD_CACHE_KEY, JSON.stringify(runs), {
        expirationTtl: BUILD_CACHE_TTL_SECONDS,
      }).catch(() => undefined);
    } catch {
      return { ...base, run: null, runUnavailable: 'GitHub could not be reached' };
    }
  }
  return {
    ...base,
    run: summarizeRun(runs, now),
    runUnavailable: runs.length === 0 ? 'No runs yet' : null,
  };
}
