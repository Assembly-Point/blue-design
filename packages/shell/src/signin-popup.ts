/**
 * signin-popup.ts: the message handling for "Sign in with Google" in a popup window
 * The popup's callback page posts { source: 'apds-signin', status } to the window that opened it (see worker lib/system/popup.ts).
 * readSignInMessage accepts only that shape, and trustedOutcome also requires the same origin as this page, so other windows cannot fake a result.
 * openSignInPopup opens the sign-in in a popup and reports whether it opened; when the browser blocks it, the caller lets the link navigate instead.
 */

export type SignInOutcome = 'ok' | 'denied' | 'failed';
export const SIGNIN_MESSAGE_SOURCE = 'apds-signin';
export const SIGNIN_POPUP_NAME = 'apds-signin';
export const SIGNIN_POPUP_FEATURES = 'width=520,height=680,popup=yes';

export function readSignInMessage(data: unknown): SignInOutcome | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as { source?: unknown; status?: unknown };
  if (d.source !== SIGNIN_MESSAGE_SOURCE) return null;
  return d.status === 'ok' || d.status === 'denied' || d.status === 'failed' ? d.status : null;
}

/** The outcome of a message, only when it came from this page's own origin. */
export function trustedOutcome(
  event: { origin: string; data: unknown },
  ownOrigin: string,
): SignInOutcome | null {
  return event.origin === ownOrigin ? readSignInMessage(event.data) : null;
}

export function openSignInPopup(
  loginUrl: string,
  opener: { open: (url: string, target: string, features: string) => unknown },
): boolean {
  return opener.open(loginUrl, SIGNIN_POPUP_NAME, SIGNIN_POPUP_FEATURES) != null;
}
