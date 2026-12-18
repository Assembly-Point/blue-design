import { describe, expect, it } from 'vitest';
import { isSignedInMe } from './shortcutSync';

describe('isSignedInMe', () => {
  it('is false for a signed-out visitor, even though /auth/me answered 200', () => {
    expect(isSignedInMe({ signedIn: false })).toBe(false);
  });

  it('is false while /auth/me has not answered yet', () => {
    expect(isSignedInMe(undefined)).toBe(false);
  });

  it('is true only when the account is signed in', () => {
    expect(isSignedInMe({ signedIn: true })).toBe(true);
  });
});
