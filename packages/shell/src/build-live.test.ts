import { describe, expect, it } from 'vitest';
import {
  type BuildPayload,
  buildCiFetcher,
  ciFromBuild,
  fetchBuildSha,
  isNewBuild,
} from './build-live';

const base: BuildPayload = {
  version: '1.0.0',
  commit: 'abc1234',
  builtAt: null,
  run: null,
  runUnavailable: null,
};
const run = (state: 'queued' | 'running' | 'success' | 'failed' | 'cancelled'): BuildPayload => ({
  ...base,
  run: { id: 7, state, startedAt: '2026-12-17T10:00:00Z', averageSeconds: 60 },
});

describe('ciFromBuild', () => {
  it('reports no run when the worker has none', () => {
    expect(ciFromBuild(base)).toEqual({ run: null, pastDurationsMs: [] });
  });

  it('maps worker states onto CI statuses and keeps the average as the ETA basis', () => {
    expect(ciFromBuild(run('running')).run?.status).toBe('running');
    expect(ciFromBuild(run('queued')).run?.status).toBe('queued');
    expect(ciFromBuild(run('success')).run?.status).toBe('done');
    expect(ciFromBuild(run('failed')).run?.status).toBe('failed');
    expect(ciFromBuild(run('cancelled')).run?.status).toBe('failed');
    const out = ciFromBuild(run('running'));
    expect(out.pastDurationsMs).toEqual([60_000]);
    expect(out.run?.startedAt).toBe(Date.parse('2026-12-17T10:00:00Z'));
  });

  it('drops the average when there is none yet', () => {
    const p = run('running');
    if (p.run) p.run.averageSeconds = null;
    expect(ciFromBuild(p).pastDurationsMs).toEqual([]);
  });
});

describe('buildCiFetcher', () => {
  it('returns the mapped run from the endpoint', async () => {
    const f = (async () =>
      new Response(JSON.stringify(run('running')), { status: 200 })) as typeof fetch;
    const got = await buildCiFetcher('/x', f)();
    expect(got.run?.status).toBe('running');
  });

  it('throws on an HTTP error so the pill keeps its last state', async () => {
    const f = (async () => new Response('nope', { status: 503 })) as typeof fetch;
    await expect(buildCiFetcher('/x', f)()).rejects.toThrow('503');
  });
});

describe('fetchBuildSha', () => {
  it('reads sha from version.json and returns null on failure', async () => {
    const ok = (async () => new Response('{"sha":"abc","built":"x"}')) as typeof fetch;
    expect(await fetchBuildSha('/v.json', ok)).toBe('abc');
    const bad = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    expect(await fetchBuildSha('/v.json', bad)).toBeNull();
    const junk = (async () => new Response('{"sha":3}')) as typeof fetch;
    expect(await fetchBuildSha('/v.json', junk)).toBeNull();
  });
});

describe('isNewBuild', () => {
  it('is false until a baseline exists and when the sha is unchanged', () => {
    expect(isNewBuild(null, 'abc')).toBe(false);
    expect(isNewBuild('abc', 'abc')).toBe(false);
    expect(isNewBuild('abc', null)).toBe(false);
  });

  it('is true when the deployed sha moves, but not for the dev placeholder', () => {
    expect(isNewBuild('abc', 'def')).toBe(true);
    expect(isNewBuild('abc', 'dev')).toBe(false);
  });
});
