/**
 * SecurityExtras.tsx: the sign-in history, the new-device banner and the connected services of the Security panel.
 *
 * Context: SecurityPanel answers who is signed in and which sessions exist. These three blocks answer
 * what happened (sign-ins, newest first, with a badge for a device never seen before), what to do about it
 * (a dismissible banner for the newest new-device sign-in) and what else holds access (the Google grant and its scopes).
 * The banner is dismissed per sign-in: the dismissed id is kept with saveVersioned, so a later new device alerts again.
 * Gotcha: only labels and times are shown. IP addresses and device ids never leave the server.
 */

import { loadVersioned, saveVersioned } from '@apds/core/storage';
import { useLocale } from '@apds/i18n/core';
import { type Connection, useConnections, useDisconnect, useSignIns } from '@apds/system-client';
import { Clock, Plug, ShieldAlert, Smartphone, X } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { MsgKey } from './catalog';
import { Btn } from './parts';

type T = (key: MsgKey) => string;

/** Storage key for the id of the new-device sign-in whose banner the person dismissed. */
export const ALERT_DISMISSED_KEY = 'apds.security.alertDismissed';

const SCOPE_KEYS: Record<string, MsgKey> = {
  openid: 'Menu.Settings.Security.Scope.Identity',
  email: 'Menu.Settings.Security.Scope.Email',
  profile: 'Menu.Settings.Security.Scope.Profile',
};

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="aps-security-group">
      <h3 className="aps-security-title">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

/** Banner for the newest sign-in when it came from a device this account never used. Dismissible. */
export function NewDeviceBanner({ t }: { t: T }) {
  const signIns = useSignIns();
  const [dismissed, setDismissed] = useState<string | null>(() =>
    loadVersioned<string | null>(ALERT_DISMISSED_KEY, 1, null),
  );
  const alertId = signIns.data?.alertId ?? null;
  if (!signIns.data?.alert || !alertId || alertId === dismissed) return null;
  const dismiss = () => {
    saveVersioned(ALERT_DISMISSED_KEY, 1, alertId);
    setDismissed(alertId);
  };
  return (
    <div className="aps-security-row" role="alert" data-tone="warning">
      <ShieldAlert size={18} aria-hidden="true" />
      <div>
        <strong>{t('Menu.Settings.Security.NewDevice.Title')}</strong>
        <p className="aps-muted">{t('Menu.Settings.Security.NewDevice.Description')}</p>
      </div>
      <Btn
        icon={<X size={14} />}
        label={t('Menu.Settings.Security.NewDevice.Dismiss.Action')}
        onClick={dismiss}
      />
    </div>
  );
}

/** The newest 50 sign-ins of the account: time, device and a badge for a new device. */
export function SignInHistory({ t }: { t: T }) {
  const lang = useLocale().locale;
  const signIns = useSignIns();
  const fmt = (ms: number) => new Date(ms).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA');
  return (
    <Block icon={<Clock size={16} />} title={t('Menu.Settings.Security.History.Title')}>
      {signIns.isPending && <p className="aps-muted">{t('Shell.Loading.Label')}</p>}
      {signIns.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
      {signIns.data?.signIns.length === 0 && (
        <p className="aps-muted">{t('Menu.Settings.Security.History.Empty')}</p>
      )}
      {signIns.data?.signIns.map((s) => (
        <div key={s.id} className="aps-security-row">
          <span>
            <Smartphone size={14} aria-hidden="true" /> {s.device}
          </span>
          <span className="aps-muted">{fmt(s.at)}</span>
          {s.isNewDevice && (
            <span className="aps-security-badge" data-tone="warning">
              {t('Menu.Settings.Security.History.NewDevice.Badge')}
            </span>
          )}
        </div>
      ))}
    </Block>
  );
}

function ConnectionRow({
  connection,
  t,
  fmt,
}: {
  connection: Connection;
  t: T;
  fmt: (ms: number) => string;
}) {
  const disconnect = useDisconnect();
  return (
    <div className="aps-security-row">
      <div>
        <strong>{connection.name}</strong>
        <p className="aps-muted">
          {t('Menu.Settings.Security.Connections.Access.Label')}:{' '}
          {connection.scopes
            .map((sc) => t(SCOPE_KEYS[sc] ?? 'Menu.Settings.Security.Scope.Identity'))
            .join(', ')}
        </p>
        <p className="aps-muted">
          {t('Menu.Settings.Security.Connections.Since.Label')} {fmt(connection.connectedAt)}
        </p>
      </div>
      <Btn
        icon={<Plug size={14} />}
        label={t('Menu.Settings.Security.Connections.Disconnect.Action')}
        onClick={() => disconnect.mutate(connection.id)}
        disabled={disconnect.isPending}
      />
      {disconnect.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
    </div>
  );
}

/** Every service this account is connected to, with a Disconnect button for each. */
export function ConnectedServices({ t }: { t: T }) {
  const lang = useLocale().locale;
  const connections = useConnections();
  const fmt = (ms: number) => new Date(ms).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA');
  return (
    <Block icon={<Plug size={16} />} title={t('Menu.Settings.Security.Connections.Title')}>
      {connections.isError && <p role="alert">{t('Menu.Settings.Security.Failed.Error')}</p>}
      {connections.data?.length === 0 && (
        <p className="aps-muted">{t('Menu.Settings.Security.Connections.Empty')}</p>
      )}
      {connections.data?.map((c) => (
        <ConnectionRow key={c.id} connection={c} t={t} fmt={fmt} />
      ))}
      {connections.data && connections.data.length > 0 && (
        <p className="aps-muted">
          {t('Menu.Settings.Security.Connections.Disconnect.Description')}
        </p>
      )}
    </Block>
  );
}
