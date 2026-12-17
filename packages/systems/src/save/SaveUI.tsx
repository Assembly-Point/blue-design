/**
 * SaveUI.tsx: the save status line and pill (what is saved, where) and the backup panel (past versions)
 *
 * Context: the person should always see, at a glance, that their work is saved, and be able to go back
 * to an earlier version. This file draws both: a status line for the top bar (one honest sentence with an
 * icon) or a compact pill, and a backup panel listing the snapshots that can be restored.
 * What it implements: SaveStatusLine and SaveStatusPill read the save manager's store through useStore and
 * show the sentence chosen by saveLabel() in status.ts, with a tone (ok, warn, bad or busy) that maps to a
 * colour and an icon. BackupPanel lists the snapshots from the manager's history, newest first, and lets the
 * person restore one. All visible text comes from saveMessages in French and English.
 * Gotcha: the tone is shown with an icon as well as a colour, so a warning is never conveyed by colour alone.
 */
import {
  AlertTriangle,
  Check,
  CloudUpload,
  Download,
  HardDrive,
  History,
  Loader2,
  Lock,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useStore } from 'zustand';
import { Btn, card, type Lang, tk } from '../kit';
import { mergeHistory } from './history-merge';
import type { SaveManager } from './manager';
import { SAVE_LABEL_KEY, type SaveMsgKey, saveLabel, useT } from './status';
import type { RemoteRevision, TargetKind } from './types';

const TONE = { ok: 'ok', warn: 'warn', bad: 'bad', busy: 'mute' } as const;

function useLabel(m: SaveManager, lang: Lang) {
  const t = useT(lang);
  const s = useStore(m.store);
  const l = saveLabel(s.browser, s.targets);
  const text = t(SAVE_LABEL_KEY[l.key]);
  const icon =
    l.tone === 'busy' ? (
      <Loader2 size={16} className="animate-spin" />
    ) : l.tone === 'ok' ? (
      <Check size={16} />
    ) : l.key === 'needsAccess' ? (
      <Lock size={16} />
    ) : (
      <AlertTriangle size={16} />
    );
  return { l, text, icon, s };
}

export interface SaveStatusProps {
  manager: SaveManager;
  lang?: Lang;
}

/** Variant "line": one sentence in the top bar. */
export function SaveStatusLine({ manager, lang = 'fr' }: SaveStatusProps) {
  const { l, text, icon } = useLabel(manager, lang);
  return (
    <span
      role="status"
      aria-live="polite"
      style={{
        display: 'inline-flex',
        gap: 6,
        alignItems: 'center',
        color: tk(TONE[l.tone]),
        fontSize: 13,
      }}
    >
      {icon}
      {text}
    </span>
  );
}

/** Variant "pill": compact chip, text collapses on small screens. */
export function SaveStatusPill({ manager, lang = 'fr' }: SaveStatusProps) {
  const { l, text, icon } = useLabel(manager, lang);
  return (
    <span
      role="status"
      aria-live="polite"
      title={text}
      style={{
        display: 'inline-flex',
        gap: 6,
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: 999,
        border: `1px solid ${tk('line')}`,
        color: tk(TONE[l.tone]),
        fontSize: 13,
      }}
    >
      {icon}
      <span className="hidden sm:inline">{text}</span>
    </span>
  );
}

const KIND_ICON: Record<TargetKind, React.ReactNode> = {
  local: <HardDrive size={16} />,
  cloud: <CloudUpload size={16} />,
  drive: <Save size={16} />,
};

const KIND_LABEL: Record<TargetKind, SaveMsgKey> = {
  local: 'Save.Target.Local.Label',
  cloud: 'Save.Target.Cloud.Label',
  drive: 'Save.Target.Drive.Label',
};

export interface HistoryListProps extends SaveStatusProps {
  onRestore?: (docData: string) => void;
  /** Server versions, shown with the local ones when the person is signed in. */
  remote?: RemoteRevision[];
}

/** Version history, newest first. A restore never loads silently: the app decides in `onRestore`. */
export function HistoryList({ manager, lang = 'fr', onRestore, remote = [] }: HistoryListProps) {
  const t = useT(lang);
  const history = useStore(manager.store, (s) => s.history);
  const rows = mergeHistory(
    history.map((h) => ({ id: h.id, savedAt: h.savedAt, size: h.size })),
    remote,
  );
  if (rows.length === 0)
    return <p style={{ color: tk('mute'), fontSize: 13 }}>{t('Save.History.Empty')}</p>;
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
      {rows.map((r) => (
        <li
          key={r.key}
          style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}
        >
          <span style={{ fontSize: 13 }}>
            <History size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />
            {new Date(r.savedAt).toLocaleString(lang)} · {r.size} o ·{' '}
            {t(r.source === 'server' ? 'Save.History.Source.Server' : 'Save.History.Source.Local')}
          </span>
          {r.localId && (
            <Btn
              icon={<RotateCcw size={14} />}
              aria-label={t('Save.History.Restore.Label')}
              onClick={() => onRestore?.(manager.restore(r.localId as string)?.data ?? '')}
            />
          )}
        </li>
      ))}
      {manager.dropped > 0 && (
        <li style={{ color: tk('mute'), fontSize: 12 }}>+{manager.dropped}</li>
      )}
    </ul>
  );
}

export interface BackupPanelProps extends SaveStatusProps {
  onBackup: () => void;
  onExport?: () => void;
  onConnect?: (kind: TargetKind) => void;
  onRestore?: (docData: string) => void;
  remote?: RemoteRevision[];
  /** "stacked" shows history under the targets; "compact" hides it behind a details toggle. */
  layout?: 'stacked' | 'compact';
}

/** Targets with per-target state, a back-up-now action and the history. */
export function BackupPanel({
  manager,
  lang = 'fr',
  onBackup,
  onExport,
  onConnect,
  onRestore,
  remote,
  layout = 'stacked',
}: BackupPanelProps) {
  const t = useT(lang);
  const targets = useStore(manager.store, (s) => s.targets);
  const kinds = (['local', 'cloud', 'drive'] as TargetKind[]).filter((k) => targets[k]);
  const history = (
    <HistoryList manager={manager} lang={lang} onRestore={onRestore} remote={remote} />
  );
  return (
    <section aria-label={t('Save.Backup.Title')} style={{ ...card, display: 'grid', gap: 12 }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <strong>{t('Save.Backup.Title')}</strong>
        <SaveStatusLine manager={manager} lang={lang} />
      </header>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {kinds.map((k) => {
          const st = targets[k];
          const needs = st?.state === 'needs-access';
          return (
            <li
              key={k}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'space-between',
              }}
            >
              <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                {KIND_ICON[k]}
                {t(KIND_LABEL[k])}
                <span
                  style={{
                    color: tk(st?.state === 'error' ? 'bad' : needs ? 'warn' : 'mute'),
                    fontSize: 12,
                  }}
                >
                  {st?.savedAt
                    ? new Date(st.savedAt).toLocaleTimeString(lang)
                    : t('Save.Target.Never.State')}
                </span>
              </span>
              {needs && (
                <Btn icon={<Lock size={14} />} onClick={() => onConnect?.(k)}>
                  {t('Save.Connect.Action')}
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Btn primary icon={<Save size={16} />} onClick={onBackup}>
          {t('Save.Backup.Now.Action')}
        </Btn>
        {onExport && (
          <Btn icon={<Download size={16} />} onClick={onExport}>
            {t('Save.Export.Action')}
          </Btn>
        )}
      </div>
      {layout === 'compact' ? (
        <details>
          <summary style={{ cursor: 'pointer' }}>{t('Save.History.Title')}</summary>
          {history}
        </details>
      ) : (
        <div>
          <strong style={{ fontSize: 13 }}>{t('Save.History.Title')}</strong>
          {history}
        </div>
      )}
    </section>
  );
}
