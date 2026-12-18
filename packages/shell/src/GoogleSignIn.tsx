/**
 * GoogleSignIn.tsx: the "Sign in with Google" button for Blue Design apps that have accounts.
 *
 * Context: the sign-in is handled by the app's Worker (the Hono API on Cloudflare). This button only
 * sends the browser to the Worker's login route, which redirects to Google, so no secret ever
 * reaches the page.
 * What it implements: GoogleSignInButton, a plain link (it works without JavaScript) that carries
 * the optional returnTo address. It reads the server's status through @blue-design/system-client and
 * stays hidden when the server has no Google client configured.
 * Gotcha: a missing server status shows the button; it hides only once the server says it is not
 * configured.
 */
import { useMe, useSystemClient } from '@blue-design/system-client';
import { LogIn } from 'lucide-react';
import { useT } from './catalog';

/**
 * Plain link to the Worker's login route, which redirects to Google (PKCE, state cookie).
 * Works without JavaScript; hidden when the server has no Google client configured.
 */
export function GoogleSignInButton({ returnTo }: { returnTo?: string }) {
  const t = useT();
  const client = useSystemClient();
  const me = useMe();
  if (me.data && !me.data.configured) return null;
  return (
    <>
      <a className="aps-btn" href={client.loginUrl(returnTo)} data-tone="primary">
        <LogIn size={16} aria-hidden />
        <span>{t('Menu.Settings.Security.SignIn.Action')}</span>
      </a>
      <p className="aps-muted">{t('Menu.Settings.Security.Consent.Shared')}</p>
    </>
  );
}
