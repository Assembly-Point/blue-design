/**
 * GoogleSignIn.tsx: the "Sign in with Google" button for APDS apps that have accounts.
 *
 * Context: the sign-in is handled by the app's Worker (the Hono API on Cloudflare). This button only
 * sends the browser to the Worker's login route, which redirects to Google, so no secret ever
 * reaches the page.
 * What it implements: GoogleSignInButton, a link that works without JavaScript and carries the
 * optional returnTo address. With JavaScript it opens the sign-in in a popup and reloads the page
 * when the popup reports success; if the browser blocks the popup, the link does a full redirect.
 * addAccount shows the account chooser (Add account). It reads the server's status through
 * @apds/system-client and stays hidden when the server has no Google client configured.
 * Gotcha: a missing server status shows the button; it hides only once the server says it is not
 * configured.
 */
import { useMe, useSystemClient } from '@apds/system-client';
import { LogIn } from 'lucide-react';
import { type MouseEvent, useEffect } from 'react';
import { useT } from './catalog';
import { openSignInPopup, trustedOutcome } from './signin-popup';

/**
 * Plain link to the Worker's login route, which redirects to Google (PKCE, state cookie).
 * Works without JavaScript; hidden when the server has no Google client configured.
 */
export function GoogleSignInButton({
  returnTo,
  addAccount = false,
}: {
  returnTo?: string;
  addAccount?: boolean;
}) {
  const t = useT();
  const client = useSystemClient();
  const me = useMe();

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const outcome = trustedOutcome(event, window.location.origin);
      if (outcome === 'ok') window.location.reload();
      else if (outcome) window.location.assign(`/design/?signin=${outcome}`);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (me.data && !me.data.configured) return null;
  const href = client.loginUrl(returnTo, { addAccount });
  const popupHref = client.loginUrl(returnTo, { addAccount, popup: true });

  /** Opens the popup; when the browser blocks it, the link keeps its normal full redirect. */
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
    if (openSignInPopup(popupHref, window)) event.preventDefault();
  };

  return (
    <>
      <a className="aps-btn" href={href} onClick={onClick} data-tone="primary">
        <LogIn size={16} aria-hidden />
        <span>
          {addAccount
            ? t('Menu.Settings.Security.SignIn.AddAccount')
            : t('Menu.Settings.Security.SignIn.Action')}
        </span>
      </a>
      <p className="aps-muted">{t('Menu.Settings.Security.Consent.Shared')}</p>
    </>
  );
}
