/**
 * SecurityPanel.tsx: the account and security screen of an APDS app with sign-in.
 *
 * Context: apps with accounts show a Security section in Settings. It answers three questions for
 * the user: which account is signed in, which accounts are signed in on this browser, and which
 * sessions exist (each device or browser) so they can be signed out one by one or all at once.
 * What it implements: SecurityPanel reads the current user, the list of sessions and the accounts
 * on this browser through the hooks of @apds/system-client, and offers sign out, switch account,
 * revoke one session and revoke all sessions. Sign-in uses GoogleSignInButton when nobody is
 * signed in. Layout is mobile first.
 * Gotcha: the panel shows account and session details only. Tokens and secrets must never be
 * rendered here.
 */
import { useLocale } from '@apds/i18n/core';
import {
  type Account,
  type SessionInfo,
  useLogout,
  useMe,
  useRevokeAllSessions,
  useRevokeSession,
  useSessions,
  useSwitchAccount,
} from '@apds/system-client';
import { ArrowRightLeft, LogOut, Monitor, ShieldCheck, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { GoogleSignInButton } from './GoogleSignIn';
import { type MsgKey, useT } from './catalog';
import { Btn } from './parts';
import './security.css';

/** Account, accounts on this browser, and every session with revoke. Mobile first, tokens only. */
export function SecurityPanel() {
  const t = useT();
  const me = useMe();
  if (me.isPending) return <p className="aps-muted">{t('loading')}</p>;
  if (me.isError) return <p role="alert">{t('securityFailed')}</p>;
  const data = me.data;
  if (!data) return null;
  if (!data.signedIn || !data.account) {
    return (
      <section className="aps-security" aria-label={t('security')}>
        <p>{t('signedOut')}</p>
        {data.configured ? (
          <GoogleSignInButton />
        ) : (
          <p role="status">{t('securityNotConfigured')}</p>
        )}
      </section>
    );
  }
  return (
    <section className="aps-security" aria-label={t('security')}>
      <Group icon={<ShieldCheck size={16} />} title={t('securityAccount')}>
        <AccountRow account={data.account} t={t} />
      </Group>
      {data.accounts.length > 1 && (
        <Group icon={<ArrowRightLeft size={16} />} title={t('securityAccounts')}>
          {data.accounts.map((a) => (
            <AccountRow key={a.sid} account={a} t={t} />
          ))}
        </Group>
      )}
      <SessionsGroup t={t} />
      <div className="aps-security-actions">
        <SignOutButton t={t} />
      </div>
    </section>
  );
}

type T = (key: MsgKey) => string;

function Group({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="aps-security-group">
      <h3 className="aps-security-title">
        {icon}
        <span>{title}</span>
      </h3>
      {children}
    </div>
  );
}

function AccountRow({ account, t }: { account: Account; t: T }) {
  const sw = useSwitchAccount();
  return (
    <div className="aps-security-row">
      <div>
        <strong>{account.displayName ?? account.name ?? account.email}</strong>
        <div className="aps-muted">{account.email}</div>
      </div>
      {account.active ? (
        <span className="aps-muted">{t('securityActive')}</span>
      ) : (
        <Btn
          icon={<ArrowRightLeft size={14} />}
          label={t('securitySwitch')}
          onClick={() => sw.mutate(account.sid)}
          disabled={sw.isPending}
        />
      )}
      {sw.isError && <p role="alert">{t('securityFailed')}</p>}
    </div>
  );
}

function SessionsGroup({ t }: { t: T }) {
  const lang = useLocale().locale;
  const sessions = useSessions();
  const revokeAll = useRevokeAllSessions();
  const fmt = (ms: number) => new Date(ms).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA');
  return (
    <Group icon={<Monitor size={16} />} title={t('securitySessions')}>
      {sessions.isPending && <p className="aps-muted">{t('loading')}</p>}
      {sessions.isError && <p role="alert">{t('securityFailed')}</p>}
      {sessions.data?.length === 0 && <p className="aps-muted">{t('securityNoSessions')}</p>}
      {sessions.data?.map((s) => (
        <SessionRow key={s.id} session={s} t={t} fmt={fmt} />
      ))}
      {sessions.data && sessions.data.length > 1 && (
        <Btn
          icon={<LogOut size={14} />}
          label={t('securityRevokeAll')}
          tone="danger"
          onClick={() => revokeAll.mutate()}
          disabled={revokeAll.isPending}
        />
      )}
    </Group>
  );
}

function SessionRow({
  session,
  t,
  fmt,
}: {
  session: SessionInfo;
  t: T;
  fmt: (ms: number) => string;
}) {
  const revoke = useRevokeSession();
  return (
    <div className="aps-security-row">
      <div>
        <strong>{session.current ? t('securityCurrent') : session.device}</strong>
        <div className="aps-muted">
          {t('securityLastSeen')} {fmt(session.lastSeenAt)} · {t('securityExpires')}{' '}
          {fmt(session.expiresAt)}
        </div>
      </div>
      <Btn
        icon={<Trash2 size={14} />}
        label={t('securityRevoke')}
        tone="danger"
        onClick={() => revoke.mutate(session.id)}
        disabled={revoke.isPending}
      />
      {revoke.isError && <p role="alert">{t('securityFailed')}</p>}
    </div>
  );
}

function SignOutButton({ t }: { t: T }) {
  const logout = useLogout();
  return (
    <Btn
      icon={<LogOut size={16} />}
      label={t('signOut')}
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
    />
  );
}
