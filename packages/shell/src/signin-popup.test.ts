import { describe, expect, it } from 'vitest';
import { openSignInPopup, readSignInMessage, trustedOutcome } from './signin-popup';

const ORIGIN = 'https://alderoberge.com';

describe('sign-in popup messages', () => {
  it('reads each of the three outcomes the callback page sends', () => {
    expect(readSignInMessage({ source: 'apds-signin', status: 'ok' })).toBe('ok');
    expect(readSignInMessage({ source: 'apds-signin', status: 'denied' })).toBe('denied');
    expect(readSignInMessage({ source: 'apds-signin', status: 'failed' })).toBe('failed');
  });

  it('ignores messages from other sources, unknown statuses and non-objects', () => {
    expect(readSignInMessage({ source: 'other', status: 'ok' })).toBeNull();
    expect(readSignInMessage({ source: 'apds-signin', status: 'admin' })).toBeNull();
    expect(readSignInMessage('apds-signin')).toBeNull();
    expect(readSignInMessage(null)).toBeNull();
  });

  it('accepts a result only from this page origin', () => {
    const data = { source: 'apds-signin', status: 'ok' };
    expect(trustedOutcome({ origin: ORIGIN, data }, ORIGIN)).toBe('ok');
    expect(trustedOutcome({ origin: 'https://evil.test', data }, ORIGIN)).toBeNull();
  });
});

describe('opening the sign-in popup', () => {
  it('opens the login URL in the named popup and reports success', () => {
    const calls: string[][] = [];
    const opened = openSignInPopup('https://alderoberge.com/design/api/auth/login?popup=1', {
      open: (...args: string[]) => {
        calls.push(args);
        return {};
      },
    });
    expect(opened).toBe(true);
    expect(calls[0]?.[0]).toBe('https://alderoberge.com/design/api/auth/login?popup=1');
    expect(calls[0]?.[1]).toBe('apds-signin');
  });

  it('reports failure when the browser blocks the popup, so the caller can navigate instead', () => {
    expect(openSignInPopup('https://alderoberge.com/x', { open: () => null })).toBe(false);
  });
});
