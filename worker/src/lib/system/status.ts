/**
 * status.ts: runs the health checks of the services the site depends on
 * The public status page reports whether each service is up, and this file is where those checks happen.
 * DEFAULT_SERVICES lists the services to probe, and configuredServices adds any extra ones from the environment.
 * probeService and probeOwn send a request to each service with a timeout (PROBE_TIMEOUT_MS), so one slow service cannot hang the page.
 * verdict turns the individual results into one overall state: ok, warn, down or unknown.
 * Results are cached in KV for CACHE_TTL_SECONDS and kept for a week in history (HISTORY_KEEP_MS) to draw the trend.
 * scheduledStatus runs the same checks from the Worker's cron trigger, so the cache stays warm even with no visitors.
 */

import {
  type StatusServiceConfig,
  StatusServiceConfigSchema,
} from '@blue-design/system-client/schemas';
import type { SystemEnv } from './env';
import { incidentsOf } from './incidents';

export type ServiceStateValue = 'ok' | 'warn' | 'down' | 'unknown';
export const CACHE_KEY = 'system:status:v1';
export const CACHE_TTL_SECONDS = 60;
export const PROBE_TIMEOUT_MS = 6000;
export const HISTORY_KEEP_MS = 7 * 86_400_000;
type Fetcher = typeof fetch;

export const DEFAULT_SERVICES: StatusServiceConfig[] = [
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    group: 'external',
    kind: 'statuspage',
    url: 'https://www.cloudflarestatus.com/api/v2/status.json',
    page: 'https://www.cloudflarestatus.com',
  },
  {
    id: 'github',
    name: 'GitHub',
    group: 'external',
    kind: 'statuspage',
    url: 'https://www.githubstatus.com/api/v2/status.json',
    page: 'https://www.githubstatus.com',
  },
  {
    id: 'google',
    name: 'Google sign-in',
    group: 'external',
    kind: 'probe',
    url: 'https://accounts.google.com/.well-known/openid-configuration',
    page: 'https://www.google.com/appsstatus/dashboard/',
  },
];

export function configuredServices(env: SystemEnv): StatusServiceConfig[] {
  if (!env.STATUS_SERVICES) return DEFAULT_SERVICES;
  try {
    const parsed = StatusServiceConfigSchema.array()
      .max(20)
      .safeParse(JSON.parse(env.STATUS_SERVICES));
    return parsed.success && parsed.data.length > 0 ? parsed.data : DEFAULT_SERVICES;
  } catch {
    return DEFAULT_SERVICES;
  }
}

export interface Probe {
  id: string;
  name: string;
  group: 'own' | 'external';
  state: ServiceStateValue;
  ms: number | null;
  detail: string | null;
  page: string | null;
}

const indicatorState = (i: unknown): ServiceStateValue =>
  i === 'none'
    ? 'ok'
    : i === 'minor'
      ? 'warn'
      : i === 'major' || i === 'critical'
        ? 'down'
        : 'unknown';

export async function probeService(svc: StatusServiceConfig, f: Fetcher): Promise<Probe> {
  const base = { id: svc.id, name: svc.name, group: svc.group, page: svc.page ?? null };
  const t0 = Date.now();
  try {
    const res = await f(svc.url, {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      redirect: 'follow',
    });
    const ms = Date.now() - t0;
    if (!res.ok) return { ...base, state: 'down', ms, detail: `HTTP ${res.status}` };
    if (svc.kind === 'probe') return { ...base, state: 'ok', ms, detail: null };
    const body = (await res.json()) as { status?: { indicator?: string; description?: string } };
    return {
      ...base,
      state: indicatorState(body.status?.indicator),
      ms,
      detail: body.status?.description ?? null,
    };
  } catch (e) {
    const timedOut =
      e instanceof DOMException && (e.name === 'TimeoutError' || e.name === 'AbortError');
    return { ...base, state: 'down', ms: null, detail: timedOut ? 'Timed out' : 'Unreachable' };
  }
}

export async function probeOwn(env: SystemEnv): Promise<Probe[]> {
  const timed = async (id: string, name: string, run: () => Promise<unknown>): Promise<Probe> => {
    const t0 = Date.now();
    try {
      await run();
      return { id, name, group: 'own', state: 'ok', ms: Date.now() - t0, detail: null, page: null };
    } catch {
      return {
        id,
        name,
        group: 'own',
        state: 'down',
        ms: null,
        detail: 'Check failed',
        page: null,
      };
    }
  };
  return Promise.all([
    timed('d1', 'Database (D1)', () => env.DB.prepare('SELECT 1').first()),
    timed('kv', 'Cache (KV)', () => env.CACHE.get('system:ping')),
  ]);
}

export function verdict(rows: { name: string; state: ServiceStateValue }[]): {
  state: ServiceStateValue;
  verdict: string;
} {
  const down = rows.filter((r) => r.state === 'down');
  const warn = rows.filter((r) => r.state === 'warn');
  if (down.length > 0)
    return {
      state: 'down',
      verdict:
        down.length === 1
          ? `${(down[0] as { name: string }).name} is down.`
          : `${down.length} services are down: ${down.map((d) => d.name).join(', ')}.`,
    };
  if (warn.length > 0)
    return {
      state: 'warn',
      verdict: `${warn.map((w) => w.name).join(', ')} ${warn.length === 1 ? 'is' : 'are'} degraded.`,
    };
  if (rows.length === 0 || rows.every((r) => r.state === 'unknown'))
    return { state: 'unknown', verdict: 'Status is unknown right now.' };
  return { state: 'ok', verdict: 'All systems operational.' };
}

export async function runChecks(env: SystemEnv, f: Fetcher = fetch): Promise<Probe[]> {
  const [own, external] = await Promise.all([
    probeOwn(env),
    Promise.all(configuredServices(env).map((s) => probeService(s, f))),
  ]);
  return [...own, ...external];
}

/** Appends one sample per service (cron) and prunes anything older than a week. */
export async function recordHistory(env: SystemEnv, probes: Probe[], now = Date.now()) {
  const ts = Math.floor(now / 60_000) * 60_000;
  const ins = env.DB.prepare(
    'INSERT OR REPLACE INTO status_history (ts, service, state, ms) VALUES (?, ?, ?, ?)',
  );
  await env.DB.batch([
    ...probes.map((p) => ins.bind(ts, p.id, p.state, p.ms)),
    env.DB.prepare('DELETE FROM status_history WHERE ts < ?').bind(now - HISTORY_KEEP_MS),
  ]);
}

async function historyFor(env: SystemEnv, now: number) {
  const { results } = await env.DB.prepare(
    'SELECT service, state, ts FROM status_history WHERE ts > ? ORDER BY ts ASC',
  )
    .bind(now - 48 * 3_600_000)
    .all<{ service: string; state: ServiceStateValue; ts: number }>();
  const by = new Map<string, { state: ServiceStateValue; ts: number }[]>();
  for (const r of results) by.set(r.service, [...(by.get(r.service) ?? []), r]);
  return by;
}

export async function buildReport(env: SystemEnv, probes: Probe[], now = Date.now()) {
  const by = await historyFor(env, now).catch(() => new Map());
  const services = probes.map((p) => {
    const samples: { state: ServiceStateValue; ts: number }[] = by.get(p.id) ?? [];
    const day = samples.filter((s) => s.ts > now - 86_400_000);
    return {
      ...p,
      uptime24h:
        day.length === 0
          ? null
          : Math.round((day.filter((s) => s.state === 'ok').length / day.length) * 1000) / 10,
      history: samples.slice(-48).map((s) => s.state),
      incidents: incidentsOf(samples),
    };
  });
  return { ...verdict(services), checkedAt: now, services };
}

/** The cached report, or fresh checks. `refresh` skips the cache (used by the cron handler). */
export async function getStatusReport(
  env: SystemEnv,
  f: Fetcher = fetch,
  refresh = false,
  now = Date.now(),
) {
  if (!refresh) {
    const hit = await env.CACHE.get(CACHE_KEY, 'json').catch(() => null);
    if (hit) return hit as Awaited<ReturnType<typeof buildReport>>;
  }
  const report = await buildReport(env, await runChecks(env, f), now);
  await env.CACHE.put(CACHE_KEY, JSON.stringify(report), {
    expirationTtl: CACHE_TTL_SECONDS,
  }).catch(() => undefined);
  return report;
}

/** Cron entry point: probe, store the sample, refresh the cache. */
export async function scheduledStatus(env: SystemEnv, f: Fetcher = fetch, now = Date.now()) {
  const probes = await runChecks(env, f);
  await recordHistory(env, probes, now);
  const report = await buildReport(env, probes, now);
  await env.CACHE.put(CACHE_KEY, JSON.stringify(report), { expirationTtl: CACHE_TTL_SECONDS });
  return report;
}
