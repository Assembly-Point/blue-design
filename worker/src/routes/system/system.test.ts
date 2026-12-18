import { OpenAPIHono } from '@hono/zod-openapi';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { b64urlEncode } from '../../lib/system/crypto';
import type { SystemEnv } from '../../lib/system/env';
import { fakeEnv } from '../../lib/system/testing';
import { systemRoutes } from './index';

const enc = new TextEncoder();
const ORIGIN = 'https://alderoberge.com';
const KID = 'test-key';

let env: SystemEnv;
let keys: CryptoKeyPair;
let jwk: JsonWebKey;
let app: OpenAPIHono<{ Bindings: SystemEnv }>;

const call = (path: string, init: RequestInit = {}, cookies = '') =>
  app.request(
    `${ORIGIN}/design/api${path}`,
    { ...init, headers: { ...(init.headers as object), ...(cookies ? { cookie: cookies } : {}) } },
    env,
  );

const jar = (res: Response, jarIn: Record<string, string> = {}) => {
  const out = { ...jarIn };
  for (const line of res.headers.getSetCookie()) {
    const [pair] = line.split(';');
    const [k, ...v] = (pair ?? '').split('=');
    if (/Max-Age=0|expires=Thu, 01 Jan 1970/i.test(line)) delete out[k as string];
    else out[k as string] = v.join('=');
  }
  return out;
};
const header = (j: Record<string, string>) =>
  Object.entries(j)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');

async function idToken(claims: Record<string, unknown>) {
  const head = b64urlEncode(enc.encode(JSON.stringify({ alg: 'RS256', kid: KID })));
  const body = b64urlEncode(
    enc.encode(
      JSON.stringify({
        iss: 'https://accounts.google.com',
        aud: 'client-id',
        exp: Math.floor(Date.now() / 1000) + 600,
        email_verified: true,
        ...claims,
      }),
    ),
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    keys.privateKey,
    enc.encode(`${head}.${body}`),
  );
  return `${head}.${body}.${b64urlEncode(new Uint8Array(sig))}`;
}

/** Runs login then callback for a Google identity; returns the cookie jar after the callback. */
async function signIn(
  identity: { sub: string; email: string },
  jarIn: Record<string, string> = {},
  opts: { nonce?: string } = {},
) {
  const login = await call('/auth/login?returnTo=/design/account', {}, header(jarIn));
  expect(login.status).toBe(302);
  const loc = new URL(login.headers.get('location') as string);
  expect(loc.hostname).toBe('accounts.google.com');
  expect(loc.searchParams.get('code_challenge_method')).toBe('S256');
  const state = loc.searchParams.get('state') as string;
  const nonce = loc.searchParams.get('nonce');
  const afterLogin = jar(login, jarIn);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.includes('/certs')) return Response.json({ keys: [{ ...jwk, kid: KID }] });
      return Response.json({
        id_token: await idToken({ ...identity, nonce: opts.nonce ?? nonce, name: 'Alex' }),
      });
    }),
  );
  const cb = await call(`/auth/callback?code=abc&state=${state}`, {}, header(afterLogin));
  return { cb, jar: jar(cb, afterLogin) };
}

beforeEach(async () => {
  env = await fakeEnv();
  keys = (await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;
  jwk = (await crypto.subtle.exportKey('jwk', keys.publicKey)) as JsonWebKey;
  app = new OpenAPIHono<{ Bindings: SystemEnv }>().basePath('/design/api');
  app.route('/', systemRoutes);
});

describe('google sign-in', () => {
  it('fails closed when not configured', async () => {
    env = await fakeEnv({ GOOGLE_CLIENT_ID: undefined });
    expect((await call('/auth/login')).status).toBe(503);
    const me = await (await call('/auth/me')).json();
    expect(me).toMatchObject({ signedIn: false, configured: false });
  });

  it('signs in with PKCE, sets an httpOnly cookie and returns to the safe path', async () => {
    const { cb, jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    expect(cb.status).toBe(302);
    expect(cb.headers.get('location')).toBe('/design/account');
    expect(cb.headers.getSetCookie().find((c) => c.startsWith('blue_design_session='))).toMatch(
      /HttpOnly/i,
    );
    const me = (await (await call('/auth/me', {}, header(j))).json()) as {
      account: { email: string };
    };
    expect(me.account.email).toBe('a@x.test');
  });

  it('refuses an open redirect in returnTo', async () => {
    const login = await call('/auth/login?returnTo=//evil.test');
    const state = new URL(login.headers.get('location') as string).searchParams.get(
      'state',
    ) as string;
    const [, body] = state.split('.');
    expect(JSON.parse(atob((body as string).replace(/-/g, '+').replace(/_/g, '/'))).ret).toBe(
      '/design/',
    );
  });

  it('rejects a callback without the matching state cookie', async () => {
    const login = await call('/auth/login');
    const state = new URL(login.headers.get('location') as string).searchParams.get('state');
    const cb = await call(`/auth/callback?code=abc&state=${state}`);
    expect(cb.headers.get('location')).toBe('/design/?signin=failed');
  });

  it('rejects an identity token whose nonce does not match the login', async () => {
    const { cb, jar: j } = await signIn(
      { sub: 's1', email: 'a@x.test' },
      {},
      { nonce: 'replayed' },
    );
    expect(cb.headers.get('location')).toBe('/design/?signin=failed');
    expect(j.blue_design_session).toBeUndefined();
  });

  it('rejects a tampered state value even with the right cookie', async () => {
    const login = await call('/auth/login');
    const state = new URL(login.headers.get('location') as string).searchParams.get('state');
    const cb = await call(`/auth/callback?code=abc&state=${state}x`, {}, header(jar(login)));
    expect(cb.headers.get('location')).toBe('/design/?signin=failed');
  });

  it('rejects a forged identity token signature', async () => {
    const other = (await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify'],
    )) as CryptoKeyPair;
    jwk = (await crypto.subtle.exportKey('jwk', other.publicKey)) as JsonWebKey;
    const { cb } = await signIn({ sub: 's1', email: 'a@x.test' });
    expect(cb.headers.get('location')).toBe('/design/?signin=failed');
  });

  it('refuses accounts outside ALLOWED_EMAILS', async () => {
    env = await fakeEnv({ ALLOWED_EMAILS: 'ok@x.test' });
    const { cb } = await signIn({ sub: 's2', email: 'nope@x.test' });
    expect(cb.headers.get('location')).toBe('/design/?signin=denied');
    expect(cb.headers.getSetCookie().some((c) => c.startsWith('blue_design_session='))).toBe(false);
  });
});

describe('accounts and sessions', () => {
  it('keeps several accounts, switches, and signs one out', async () => {
    let { jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    ({ jar: j } = await signIn({ sub: 's2', email: 'b@x.test' }, j));
    const me = (await (await call('/auth/me', {}, header(j))).json()) as {
      account: { email: string };
      accounts: { sid: string; email: string }[];
    };
    expect(me.accounts).toHaveLength(2);
    expect(me.account.email).toBe('b@x.test');
    const first = me.accounts.find((a) => a.email === 'a@x.test') as { sid: string };
    const sw = await call('/auth/switch', jsonBody({ sid: first.sid }), header(j));
    j = jar(sw, j);
    const after = (await (await call('/auth/me', {}, header(j))).json()) as {
      account: { email: string };
    };
    expect(after.account.email).toBe('a@x.test');
    j = jar(await call('/auth/logout', { method: 'POST' }, header(j)), j);
    const left = (await (await call('/auth/me', {}, header(j))).json()) as {
      account: { email: string };
    };
    expect(left.account.email).toBe('b@x.test');
  });

  it('lists sessions, revokes one device, and signs out everywhere', async () => {
    const a = await signIn({ sub: 's1', email: 'a@x.test' });
    const b = await signIn({ sub: 's1', email: 'a@x.test' }); // second browser, same user
    const list = (await (await call('/account/sessions', {}, header(a.jar))).json()) as {
      sessions: { id: string; current: boolean }[];
    };
    expect(list.sessions).toHaveLength(2);
    const other = list.sessions.find((s) => !s.current) as { id: string };
    expect(
      (await call(`/account/sessions/${other.id}`, { method: 'DELETE' }, header(a.jar))).status,
    ).toBe(200);
    // Browser b lost its session at once, server side.
    expect(
      ((await (await call('/auth/me', {}, header(b.jar))).json()) as { signedIn: boolean })
        .signedIn,
    ).toBe(false);
    const all = await call('/account/sessions/revoke-all', { method: 'POST' }, header(a.jar));
    expect(all.status).toBe(200);
    expect(
      ((await (await call('/auth/me', {}, header(a.jar))).json()) as { signedIn: boolean })
        .signedIn,
    ).toBe(false);
  });

  it('401s account endpoints when signed out and refuses cross-site writes', async () => {
    expect((await call('/account/sessions')).status).toBe(401);
    const r = await call('/auth/logout', {
      method: 'POST',
      headers: { origin: 'https://evil.test' },
    });
    expect(r.status).toBe(403);
  });

  it('updates the display name', async () => {
    const { jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    const patch = { ...jsonBody({ displayName: 'Alex R' }), method: 'PATCH' };
    expect((await call('/account/profile', patch, header(j))).status).toBe(200);
    const me = (await (await call('/auth/me', {}, header(j))).json()) as {
      account: { displayName: string };
    };
    expect(me.account.displayName).toBe('Alex R');
  });
});

const put = (voted: boolean): RequestInit => ({ ...jsonBody({ voted }), method: 'PUT' });
const patch = (status: string): RequestInit => ({ ...jsonBody({ status }), method: 'PATCH' });
type Item = { id: string; status: string; votes: number };

describe('delete account', () => {
  it('erases the account and its sessions, and refuses a wrong confirmation', async () => {
    const { jar: j } = await signIn({ sub: 'gone', email: 'gone@x.test' });
    const bad = await call('/account/delete', jsonBody({ confirm: 'yes' }), header(j));
    expect(bad.status).toBe(400);
    const ok = await call('/account/delete', jsonBody({ confirm: 'DELETE' }), header(j));
    expect(ok.status).toBe(200);
    const after = (await (await call('/auth/me', {}, header(j))).json()) as { signedIn: boolean };
    expect(after.signedIn).toBe(false);
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM system_users WHERE sub = ?')
      .bind('gone')
      .first<{ n: number }>();
    expect(row?.n).toBe(0);
  });
});

describe('session lifetime', () => {
  it('stops accepting an expired session', async () => {
    const { jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    expect(
      ((await (await call('/auth/me', {}, header(j))).json()) as { signedIn: boolean }).signedIn,
    ).toBe(true);
    await env.DB.prepare('UPDATE system_sessions SET expires_at = ?')
      .bind(Date.now() - 1)
      .run();
    expect(
      ((await (await call('/auth/me', {}, header(j))).json()) as { signedIn: boolean }).signedIn,
    ).toBe(false);
  });

  it('stops accepting a revoked session on the very next call', async () => {
    const { jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    const out = await call('/account/sessions/revoke-all', { method: 'POST' }, header(j));
    expect(out.status).toBe(200);
    expect((await call('/account/sessions', {}, header(j))).status).toBe(401);
  });
});

describe('roadmap', () => {
  it('seeds from roadmap.json and votes as a server-issued anonymous voter', async () => {
    const res = await call('/roadmap');
    const list = (await res.json()) as { items: Item[]; voter: string };
    expect(list.voter).toBe('anonymous');
    expect(list.items.length).toBeGreaterThan(10);
    const j = jar(res);
    expect(j.blue_design_voter).toBeTruthy();
    const target = list.items.find((i) => i.status !== 'done') as Item;
    const vote = async (init: RequestInit, cookie = header(j)) =>
      (await (await call(`/roadmap/${target.id}/vote`, init, cookie)).json()) as {
        votes: number;
        voted: boolean;
      };
    expect(await vote(put(true))).toEqual({ id: target.id, votes: 1, voted: true });
    expect((await vote(put(true))).votes).toBe(1);
    // A header is not an identity: a forged x-voter does not make a second voter.
    const forged = {
      ...put(true),
      headers: { 'content-type': 'application/json', 'x-voter': 'a'.repeat(32) },
    };
    expect((await vote(forged)).votes).toBe(1);
    // A second browser is a second voter.
    expect((await vote(put(true), '')).votes).toBe(2);
    expect(await vote(put(false))).toMatchObject({ votes: 1, voted: false });
  });

  it('uses the signed-in user as the voter and closes voting on done items', async () => {
    const { jar: j } = await signIn({ sub: 's1', email: 'a@x.test' });
    const list = (await (await call('/roadmap', {}, header(j))).json()) as {
      items: Item[];
      voter: string;
    };
    expect(list.voter).toBe('user');
    const done = list.items.find((i) => i.status === 'done') as Item;
    expect((await call(`/roadmap/${done.id}/vote`, put(true), header(j))).status).toBe(409);
    expect((await call('/roadmap/nope/vote', put(true), header(j))).status).toBe(404);
  });

  it('lets only admins change a status', async () => {
    env = await fakeEnv({ ADMIN_EMAILS: 'admin@x.test' });
    const anon = await call('/roadmap');
    const id = ((await anon.json()) as { items: Item[] }).items[0]?.id as string;
    expect((await call(`/roadmap/${id}`, patch('doing'))).status).toBe(401);
    const user = await signIn({ sub: 'u', email: 'user@x.test' });
    expect((await call(`/roadmap/${id}`, patch('doing'), header(user.jar))).status).toBe(403);
    const admin = await signIn({ sub: 'ad', email: 'admin@x.test' });
    expect((await call(`/roadmap/${id}`, patch('doing'), header(admin.jar))).status).toBe(200);
  });
});

function jsonBody(v: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(v),
  };
}
