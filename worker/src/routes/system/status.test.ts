import { OpenAPIHono } from '@hono/zod-openapi';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SystemEnv } from '../../lib/system/env';
import { scheduledStatus } from '../../lib/system/status';
import { fakeEnv } from '../../lib/system/testing';
import { systemRoutes } from './index';

let env: SystemEnv;
const app = new OpenAPIHono<{ Bindings: SystemEnv }>().basePath('/design/api');
app.route('/', systemRoutes);
const get = async <T>(path: string) =>
  (await (await app.request(`https://alderoberge.com/design/api${path}`, {}, env)).json()) as T;
const statuspage = (indicator: string) =>
  Response.json({ status: { indicator, description: 'x' } });
type Report = {
  state: string;
  verdict: string;
  services: {
    id: string;
    state: string;
    detail: string | null;
    uptime24h: number | null;
    history: string[];
  }[];
};

beforeEach(async () => {
  env = await fakeEnv();
  vi.unstubAllGlobals();
});

describe('status', () => {
  it('reports a verdict and per-service rows, then serves the 60 s cache', async () => {
    const f = vi.fn(async (url: string) => {
      if (url.includes('cloudflarestatus')) return statuspage('none');
      if (url.includes('githubstatus')) return statuspage('minor');
      return new Response('{}');
    });
    vi.stubGlobal('fetch', f);
    const r = await get<Report>('/status');
    expect(r.state).toBe('warn');
    expect(r.verdict).toBe('GitHub is degraded.');
    expect(r.services.map((s) => s.id)).toEqual(['d1', 'kv', 'cloudflare', 'github', 'google']);
    const calls = f.mock.calls.length;
    await get('/status');
    expect(f.mock.calls.length).toBe(calls);
  });

  it('marks failing and timing-out services as down', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes('githubstatus')) throw new DOMException('t', 'TimeoutError');
        if (url.includes('cloudflarestatus')) return new Response('', { status: 503 });
        return new Response('{}');
      }),
    );
    const r = await get<Report>('/status');
    expect(r.verdict).toBe('2 services are down: Cloudflare, GitHub.');
    expect(r.services.find((s) => s.id === 'github')?.detail).toBe('Timed out');
  });

  it('records history from the cron handler and reports uptime', async () => {
    const f = vi.fn(async () => statuspage('none')) as unknown as typeof fetch;
    await scheduledStatus(env, f, Date.now() - 120_000);
    await scheduledStatus(env, f, Date.now() - 60_000);
    const own = {
      ...env,
      CACHE: { get: async () => null, put: async () => undefined },
    } as unknown as SystemEnv;
    env = own;
    vi.stubGlobal('fetch', f);
    const d1 = (await get<Report>('/status')).services.find((s) => s.id === 'd1');
    expect(d1?.uptime24h).toBe(100);
    expect(d1?.history).toEqual(['ok', 'ok']);
  });

  it('accepts extra services from STATUS_SERVICES and ignores invalid config', async () => {
    env = await fakeEnv({
      STATUS_SERVICES: JSON.stringify([
        { id: 'x', name: 'Example', kind: 'probe', url: 'https://example.test/up' },
      ]),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('ok')),
    );
    expect((await get<Report>('/status')).services.map((s) => s.id)).toEqual(['d1', 'kv', 'x']);
    env = await fakeEnv({ STATUS_SERVICES: '{nope' });
    expect((await get<Report>('/status')).services).toHaveLength(5);
  });
});

describe('build', () => {
  const iso = (ms: number) => new Date(ms).toISOString();
  const run = (
    id: number,
    status: string,
    conclusion: string | null,
    start: number,
    end: number,
  ) => ({
    id,
    name: 'Deploy',
    status,
    conclusion,
    html_url: `https://github.com/o/r/actions/runs/${id}`,
    run_started_at: iso(start),
    created_at: iso(start),
    updated_at: iso(end),
  });

  it('reports version and an ETA from past successful runs', async () => {
    env = await fakeEnv({ GITHUB_REPO: 'o/r', BUILD_VERSION: '1.2.3' });
    const now = Date.now();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({
          workflow_runs: [
            run(3, 'in_progress', null, now - 30_000, now),
            run(2, 'completed', 'success', now - 900_000, now - 800_000),
            run(1, 'completed', 'success', now - 2_000_000, now - 1_900_000),
          ],
        }),
      ),
    );
    const b = await get<{
      version: string;
      run: { state: string; etaSeconds: number; averageSeconds: number };
    }>('/build');
    expect(b.version).toBe('1.2.3');
    expect(b.run.state).toBe('running');
    expect(b.run.averageSeconds).toBe(100);
    expect(b.run.etaSeconds).toBeGreaterThan(60);
    expect(b.run.etaSeconds).toBeLessThanOrEqual(70);
  });

  it('says why there is no run', async () => {
    expect((await get<{ runUnavailable: string }>('/build')).runUnavailable).toMatch(/GITHUB_REPO/);
    env = await fakeEnv({ GITHUB_REPO: 'o/r' });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 403 })),
    );
    expect((await get<{ runUnavailable: string }>('/build')).runUnavailable).toBe(
      'GitHub answered 403',
    );
  });
});
