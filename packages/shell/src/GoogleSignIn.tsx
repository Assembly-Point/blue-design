import { useMe, useSystemClient } from '@apds/system-client';
import { LogIn } from 'lucide-react';
import { useT } from './messages';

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
    <a className="aps-btn" href={client.loginUrl(returnTo)} data-tone="primary">
      <LogIn size={16} aria-hidden />
      <span>{t('signIn')}</span>
    </a>
  );
}
