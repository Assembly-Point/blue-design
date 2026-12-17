import { describe, expect, it } from 'vitest';
import type { SystemEnv } from './env';
import { isPopupState, startGoogleSignIn } from './google';
import { popupResultPage } from './popup';

const env = {
  GOOGLE_CLIENT_ID: 'client-id.test',
  GOOGLE_CLIENT_SECRET: 'client-secret-test',
  SESSION_SECRET: 'x'.repeat(40),
} as SystemEnv;
const ORIGIN = 'https://alderoberge.com';

describe('Google sign-in URL', () => {
  it('asks for offline access so a refresh token can be kept', async () => {
    const { location } = await startGoogleSignIn(env, ORIGIN, null);
    expect(new URL(location).searchParams.get('access_type')).toBe('offline');
  });

  it('leaves the account chooser to Google by default', async () => {
    const { location } = await startGoogleSignIn(env, ORIGIN, null);
    expect(new URL(location).searchParams.has('prompt')).toBe(false);
  });

  it('shows the account chooser with consent on Add account', async () => {
    const { location } = await startGoogleSignIn(env, ORIGIN, null, { addAccount: true });
    expect(new URL(location).searchParams.get('prompt')).toBe('select_account consent');
  });

  it('marks the state as a popup sign-in only when asked', async () => {
    const plain = await startGoogleSignIn(env, ORIGIN, null);
    const popup = await startGoogleSignIn(env, ORIGIN, null, { popup: true });
    expect(await isPopupState(env, plain.state)).toBe(false);
    expect(await isPopupState(env, popup.state)).toBe(true);
    expect(await isPopupState(env, 'forged.value.here')).toBe(false);
    expect(await isPopupState(env, null)).toBe(false);
  });
});

describe('popup result page', () => {
  it('posts the status to the opener for this origin only, then closes', () => {
    const html = popupResultPage(ORIGIN, 'ok');
    expect(html).toContain(
      'window.opener.postMessage({"source":"apds-signin","status":"ok"}, "https://alderoberge.com")',
    );
    expect(html).toContain('window.close()');
  });

  it('reports denied and failed without any other value in the script', () => {
    expect(popupResultPage(ORIGIN, 'denied')).toContain('"status":"denied"');
    expect(popupResultPage(ORIGIN, 'failed')).toContain('"status":"failed"');
  });
});
