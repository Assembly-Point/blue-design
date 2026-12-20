/**
 * DeleteAccountDialog.tsx: the confirmation dialog that erases the signed-in account.
 *
 * Context: used from the Security page (Account > Delete the account) and the Privacy page
 * (Privacy > Delete the account). It is the only path that erases the account.
 * What it implements: the person must type the exact word (DELETE in English, SUPPRIMER in French)
 * before the action is enabled. On success it signs out, so the page shows the signed-out state.
 * Gotcha: the word is compared exactly, case included, so a typo keeps the button disabled.
 */

import { useLocale } from '@blue-design/i18n/core';
import { useDeleteAccount } from '@blue-design/system-client';
import { Dialog } from '@blue-design/ui';
import { Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useT } from './catalog';
import { Btn } from './parts';

/** The exact confirmation word for each locale. The server accepts only these two. */
export const DELETE_WORD = { en: 'DELETE', fr: 'SUPPRIMER' } as const;

export function DeleteAccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const lang = useLocale().locale === 'fr' ? 'fr' : 'en';
  const word = DELETE_WORD[lang];
  const [typed, setTyped] = useState('');
  const del = useDeleteAccount();
  const ready = typed === word && !del.isPending;
  return (
    <Dialog open={open} onClose={onClose} title={t('Menu.Settings.Security.Delete.Title')}>
      <div className="aps" style={{ display: 'grid', gap: 12 }}>
        <p style={{ margin: 0 }}>{t('Menu.Settings.Security.Delete.Description')}</p>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('Menu.Settings.Security.Delete.Confirm.Label')}</span>
          <span className="aps-muted" style={{ fontFamily: 'var(--ap-font-mono, monospace)' }}>
            {word}
          </span>
          <input
            className="aps-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
          />
        </label>
        {del.isError && (
          <p role="alert" style={{ margin: 0, color: 'var(--ap-danger)' }}>
            {t('Menu.Settings.Security.Failed.Error')}
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn
            icon={<X size={16} />}
            label={t('Shell.Dialog.Cancel.Action')}
            disabled={del.isPending}
            onClick={onClose}
          />
          <Btn
            tone="danger"
            icon={<Trash2 size={16} />}
            label={t('Menu.Settings.Security.Delete.Confirm.Action')}
            disabled={!ready}
            onClick={() => del.mutate(word, { onSuccess: onClose })}
          />
        </div>
      </div>
    </Dialog>
  );
}
