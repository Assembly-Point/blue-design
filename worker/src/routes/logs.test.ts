import { describe, expect, it } from 'vitest';
import { app, BASE } from '../app';
import { fakeEnv } from '../lib/system/testing';

const ORIGIN = 'https://alderoberge.com';

describe('GET /logs/tail', () => {
  it('returns recent request lines, each with the path and no query string', async () => {
    const env = await fakeEnv();
    await app.request(`${ORIGIN}${BASE}/openapi.json?token=s3cret&q=1`, {}, env);
    const res = await app.request(`${ORIGIN}${BASE}/logs/tail?n=200`, {}, env);
    expect(res.status).toBe(200);
    const { lines } = (await res.json()) as { lines: string[] };
    const hit = lines.find((l) => l.includes(`${BASE}/openapi.json`));
    expect(hit).toBeDefined();
    expect(hit).toMatch(/ GET \/design\/api\/openapi\.json 200 \d+ms$/);
    expect(lines.join('\n')).not.toContain('s3cret');
    expect(lines.join('\n')).not.toContain('token=');
  });

  it('caps n at 200 and rejects values above it', async () => {
    const env = await fakeEnv();
    const res = await app.request(`${ORIGIN}${BASE}/logs/tail?n=201`, {}, env);
    expect(res.status).toBe(400);
  });

  it('returns at most n lines', async () => {
    const env = await fakeEnv();
    const res = await app.request(`${ORIGIN}${BASE}/logs/tail?n=1`, {}, env);
    const { lines } = (await res.json()) as { lines: string[] };
    expect(lines.length).toBeLessThanOrEqual(1);
  });
});
