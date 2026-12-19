/**
 * SecurityPanel.tsx: the account and security screen of a Blue Design app with sign-in.
 *
 * Context: apps with accounts show a Security section in Settings. It answers three questions for
 * the user: which account is signed in, which accounts are signed in on this browser, and which
 * sessions exist (each device or browser) so they can be signed out one by one or all at once.
 * What it implements: SecurityPanel reads the current user, the list of sessions and the accounts
 * on this browser through the hooks of @blue-design/system-client, and offers sign out, switch account,
 * revoke one session and revoke all sessions. Sign-in uses GoogleSignInButton when nobody is
 * signed in. Layout is mobile first.
 * Gotcha: the panel shows account and session details only. Tokens and secrets must never be
 * rendered here.
 */
import { useLocale } from '@blue-design/i18n/core';
import {
  type Account,
  type SessionInfo,
  useLogout,
  useMe,
  useRevokeAllSessions,
  useRevokeSession,
  useSessions,
  useSwitchAccount,
} from '@blue-design/system-client';
import { ArrowRightLeft, LogOut, Monitor, ShieldCheck, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { type MsgKey, useT } from './catalog';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { GoogleSignInButton } from './GoogleSignIn';
import { Btn } from './parts';
import { SignInCard } from './SignInCard';
import type { SignInBrand } from './signInBrand';
import './security.css';

/**
 * Account, accounts on this browser, and every session with revoke. Mobile first, tokens only.
 * `brand` dresses the signed-out card (logo, name, backdrop); without it the card shows the plain Google button.
 */
export function SecurityPanel({ brand }: { brand?: SignInBrand }) {
  const t = useT();
  const me = useMe();
  if (me.isPending) return <p className="aps-muted">{t('Shell.Loading.Label')}</p>;
  if (me.isError) return <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>;
  const data = me.data;
  if (!data) return null;
  if (!data.signedIn || !data.account) {
    return (
      <section className="aps-security" aria-label={t('Menu.Settings.Security.Title')}>
        {data.configured ? (
          brand ? (
            <SignInCard brand={brand} />
          ) : (
            <>
              <p>{t('Menu.Settings.Security.SignedOut.Empty')}</p>
              <GoogleSignInButton />
            </>
          )
        ) : (
          <p role="status">{t('Menu.Settings.Security.NotConfigured.Error')}</p>
        )}
      </section>
    );
  }
  return (
    <section className="aps-security" aria-label={t('Menu.Settings.Security.Title')}>
      <Group icon={<ShieldCheck size={16} />} title={t('Menu.Settings.Security.Account.Title')}>
        <AccountRow account={data.account} t={t} />
      </Group>
      {data.accounts.length > 1 && (
        <Group
          icon={<ArrowRightLeft size={16} />}
          title={t('Menu.Settings.Security.Accounts.Title')}
        >
          {data.accounts.map((a) => (
            <AccountRow key={a.sid} account={a} t={t} />
          ))}
        </Group>
      )}
      <SessionsGroup t={t} />
      <div className="aps-security-actions">
        <SignOutButton t={t} />
        <DeleteAccountButton t={t} />
      </div>
    </section>
  );
}

function DeleteAccountButton({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn
        icon={<Trash2 size={16} />}
        label={t('Menu.Settings.Security.Delete.Action')}
        tone="danger"
        onClick={() => setOpen(true)}
      />
      <DeleteAccountDialog open={open} onClose={() => setOpen(false)} />
    </>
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
        <span className="aps-muted">{t('Menu.Settings.Security.Accounts.Active')}</span>
      ) : (
        <Btn
          icon={<ArrowRightLeft size={14} />}
          label={t('Menu.Settings.Security.Switch.Action')}
          onClick={() => sw.mutate(account.sid)}
          disabled={sw.isPending}
        />
      )}
      {sw.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
    </div>
  );
}

function SessionsGroup({ t }: { t: T }) {
  const lang = useLocale().locale;
  const sessions = useSessions();
  const revokeAll = useRevokeAllSessions();
  const fmt = (ms: number) => new Date(ms).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA');
  return (
    <Group icon={<Monitor size={16} />} title={t('Menu.Settings.Security.Sessions.Title')}>
      {sessions.isPending && <p className="aps-muted">{t('Shell.Loading.Label')}</p>}
      {sessions.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
      {sessions.data?.length === 0 && (
        <p className="aps-muted">{t('Menu.Settings.Security.Sessions.Empty')}</p>
      )}
      {sessions.data?.map((s) => (
        <SessionRow key={s.id} session={s} t={t} fmt={fmt} />
      ))}
      {sessions.data && sessions.data.length > 1 && (
        <Btn
          icon={<LogOut size={14} />}
          label={t('Menu.Settings.Security.RevokeAll.Action')}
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
        <strong>
          {session.current ? t('Menu.Settings.Security.Sessions.Current.Label') : session.device}
        </strong>
        <div className="aps-muted">
          {t('Menu.Settings.Security.Sessions.LastSeen.Label')} {fmt(session.lastSeenAt)} ·{' '}
          {t('Menu.Settings.Security.Sessions.Expires.Label')} {fmt(session.expiresAt)}
        </div>
      </div>
      <Btn
        icon={<Trash2 size={14} />}
        label={t('Menu.Settings.Security.Revoke.Action')}
        tone="danger"
        onClick={() => revoke.mutate(session.id)}
        disabled={revoke.isPending}
      />
      {revoke.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
    </div>
  );
}

function SignOutButton({ t }: { t: T }) {
  const logout = useLogout();
  return (
    <Btn
      icon={<LogOut size={16} />}
      label={t('Menu.Settings.Security.SignOut.Action')}
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
    />
  );
}
