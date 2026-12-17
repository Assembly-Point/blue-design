import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRIVE_SCOPE } from './drive';
import {
  createDriveAuth,
  type GisGoogle,
  NotConfiguredError,
  readDriveClientId,
  type TokenResponse,
} from './drive-auth';
import { NeedsAccessError } from './types';

/** A GIS stand-in: each requestAccessToken answers with the next queued response. */
function fakeGoogle(answers: TokenResponse[]) {
  const prompts: (string | undefined)[] = [];
  const configs: { client_id: string; scope: string }[] = [];
  let callback: ((r: TokenResponse) => void) | undefined;
  const google: GisGoogle = {
    accounts: {
      oauth2: {
        initTokenClient(cfg) {
          configs.push({ client_id: cfg.client_id, scope: cfg.scope });
          callback = cfg.callback;
          return {
            requestAccessToken(opts) {
              prompts.push(opts?.prompt);
              callback?.(answers.shift() ?? { error: 'access_denied' });
            },
          };
        },
      },
    },
  };
  return { google, prompts, configs };
}

describe('readDriveClientId', () => {
  it('reads VITE_GOOGLE_CLIENT_ID and treats an empty value as not configured', () => {
    expect(readDriveClientId({ VITE_GOOGLE_CLIENT_ID: ' abc.apps ' })).toBe('abc.apps');
    expect(readDriveClientId({ VITE_GOOGLE_CLIENT_ID: '  ' })).toBeNull();
    expect(readDriveClientId({})).toBeNull();
  });
});

describe('createDriveAuth', () => {
  let now = 0;
  beforeEach(() => {
    vi.useFakeTimers();
    now = 1_000_000;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is not configured without a client id and refuses to sign in', async () => {
    const auth = createDriveAuth({ clientId: null, loadGoogle: async () => fakeGoogle([]).google });
    expect(auth.configured).toBe(false);
    await expect(auth.signIn()).rejects.toBeInstanceOf(NotConfiguredError);
    expect(auth.token()).toBeNull();
  });

  it('signs in with the drive.file scope and consent prompt', async () => {
    const fake = fakeGoogle([{ access_token: 'tok-1', expires_in: 3600 }]);
    const auth = createDriveAuth({
      clientId: 'cid',
      loadGoogle: async () => fake.google,
      now: () => now,
    });
    await auth.signIn();
    expect(fake.configs).toEqual([{ client_id: 'cid', scope: DRIVE_SCOPE }]);
    expect(fake.prompts).toEqual(['consent']);
    expect(auth.token()).toBe('tok-1');
    expect(auth.requireToken()).toBe('tok-1');
  });

  it('renews the token quietly (prompt empty) before it expires', async () => {
    const fake = fakeGoogle([
      { access_token: 'tok-1', expires_in: 3600 },
      { access_token: 'tok-2', expires_in: 3600 },
    ]);
    const auth = createDriveAuth({
      clientId: 'cid',
      loadGoogle: async () => fake.google,
      now: () => now,
      refreshMarginMs: 60_000,
    });
    await auth.signIn();
    vi.advanceTimersByTime(3600 * 1000 - 60_000 - 1);
    expect(fake.prompts).toEqual(['consent']);
    vi.advanceTimersByTime(1);
    expect(fake.prompts).toEqual(['consent', '']);
    expect(auth.token()).toBe('tok-2');
    auth.dispose();
  });

  it('drops the token when a quiet renewal fails, so the next save needs sign-in', async () => {
    const fake = fakeGoogle([
      { access_token: 'tok-1', expires_in: 100 },
      { error: 'interaction_required' },
    ]);
    const auth = createDriveAuth({
      clientId: 'cid',
      loadGoogle: async () => fake.google,
      now: () => now,
      refreshMarginMs: 0,
    });
    await auth.signIn();
    vi.advanceTimersByTime(100_000);
    expect(fake.prompts).toEqual(['consent', '']);
    expect(auth.token()).toBeNull();
    expect(() => auth.requireToken()).toThrow(NeedsAccessError);
    vi.advanceTimersByTime(10 * 60_000);
    expect(fake.prompts).toEqual(['consent', '']);
  });

  it('treats a token past its expiry as missing even before the timer runs', async () => {
    const fake = fakeGoogle([{ access_token: 'tok-1', expires_in: 60 }]);
    const auth = createDriveAuth({
      clientId: 'cid',
      loadGoogle: async () => fake.google,
      now: () => now,
      refreshMarginMs: 0,
    });
    await auth.signIn();
    now += 60_000;
    expect(auth.token()).toBeNull();
    auth.dispose();
  });

  it('rejects sign-in when Google refuses consent', async () => {
    const fake = fakeGoogle([{ error: 'access_denied' }]);
    const auth = createDriveAuth({ clientId: 'cid', loadGoogle: async () => fake.google });
    await expect(auth.signIn()).rejects.toBeInstanceOf(NeedsAccessError);
    expect(auth.token()).toBeNull();
  });

  it('signOut clears the token and stops renewal', async () => {
    const fake = fakeGoogle([{ access_token: 'tok-1', expires_in: 100 }]);
    const auth = createDriveAuth({
      clientId: 'cid',
      loadGoogle: async () => fake.google,
      now: () => now,
      refreshMarginMs: 0,
    });
    await auth.signIn();
    auth.signOut();
    vi.advanceTimersByTime(200_000);
    expect(auth.token()).toBeNull();
    expect(fake.prompts).toEqual(['consent']);
  });
});
