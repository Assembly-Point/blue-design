/**
 * DataDialogs.tsx: the two dialogs that let a user take their data out or delete it.
 *
 * Context: APDS apps keep user data on the device (in the browser's storage). The Data section of
 * Settings offers "export everything" and "delete everything", and those two dialogs live here.
 * Users must be able to leave with their data, and must be able to wipe it on purpose.
 * What it implements: ExportAllDialog builds a JSON file of every data source and downloads it,
 * and DeleteAllDialog asks for confirmation, then wipes the targets the app lists (see wipeAll in
 * data-ops.ts). Both use the shared Dialog from @apds/ui, with the primary action last.
 * Gotcha: wiping is permanent, so every store the app owns must be listed in its wipe targets.
 */
import { listDatabases } from '@apds/core/storage';
import { Dialog } from '@apds/ui';
import { Download, RotateCw, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useT } from './catalog';
import {
  buildExport,
  collectExportFiles,
  type DataSource,
  type WipeTargets,
  wipeAll,
} from './data-ops';
import { archiveExport } from './export-archive';
import { Btn } from './parts';
import './shell.css';

function saveBytes(name: string, bytes: Uint8Array, type: string): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportAllDialog({
  open,
  onClose,
  app,
  sources,
}: {
  open: boolean;
  onClose: () => void;
  app: string;
  sources: readonly DataSource[];
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title={t('Menu.Settings.Data.Export.Title')}>
      <div className="aps" style={{ display: 'grid', gap: 12 }}>
        <p className="aps-mute" style={{ margin: 0 }}>
          {t('Menu.Settings.Data.Export.Description')}
        </p>
        <Btn
          tone="primary"
          icon={<Download size={16} />}
          label={t('Menu.Settings.Data.Export.Download.Action')}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const file = await buildExport(app, sources);
            const blobs = await collectExportFiles();
            saveBytes(
              `${app}-${file.exportedAt.slice(0, 10)}.zip`,
              archiveExport(file, blobs),
              'application/zip',
            );
            setBusy(false);
            onClose();
          }}
        />
      </div>
    </Dialog>
  );
}

/** The exact names DeleteAllDialog will erase: databases (targets plus registered ones) and key prefixes. */
export function willRemove(t: WipeTargets): string[] {
  const dbs = [...t.databases, ...listDatabases().map((d) => d.name)];
  const keys = t.localKeyPrefixes.map((p) => `Local: ${p}*`);
  return [...new Set([...dbs.map((d) => `IndexedDB: ${d}`), ...keys])];
}

export function DeleteAllDialog({
  open,
  onClose,
  targets,
  reload = () => location.reload(),
  deleteCloud,
}: {
  open: boolean;
  onClose: () => void;
  targets: WipeTargets;
  reload?: () => void;
  /** Set only when the person is signed in: erases their cloud documents too. */
  deleteCloud?: () => Promise<{ docs: number }>;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  // Null until the wipe ends; then it lists every database and key that was really removed.
  const [receipt, setReceipt] = useState<string[] | null>(null);
  // Cloud documents erased by deleteCloud, or null when it was not run.
  const [cloudDocs, setCloudDocs] = useState<number | null>(null);
  if (receipt !== null) {
    return (
      <Dialog open={open} onClose={onClose} title={t('Menu.Settings.Data.Delete.Receipt.Title')}>
        <div className="aps" style={{ display: 'grid', gap: 12 }}>
          {cloudDocs !== null && (
            <p className="aps-mute" style={{ margin: 0 }}>
              {t('Menu.Settings.Data.Delete.Cloud.Count')}: {cloudDocs}
            </p>
          )}
          {receipt.length === 0 && cloudDocs === null ? (
            <p className="aps-mute" style={{ margin: 0 }}>
              {t('Menu.Settings.Data.Delete.Receipt.Empty')}
            </p>
          ) : (
            <ul className="aps-mute" style={{ margin: 0, paddingInlineStart: 20 }}>
              {receipt.map((name) => (
                <li key={name} style={{ fontFamily: 'var(--ap-font-mono, monospace)' }}>
                  {name}
                </li>
              ))}
            </ul>
          )}
          {failed.length > 0 && (
            <p role="alert" style={{ margin: 0, color: 'var(--ap-danger)' }}>
              {t('Menu.Settings.Data.Delete.Error')}: {failed.join(', ')}
            </p>
          )}
          <Btn
            tone="primary"
            icon={<RotateCw size={16} />}
            label={t('Menu.Settings.Data.Delete.Reload.Action')}
            onClick={reload}
          />
        </div>
      </Dialog>
    );
  }
  return (
    <Dialog open={open} onClose={onClose} title={t('Menu.Settings.Data.Delete.Title')}>
      <div className="aps" style={{ display: 'grid', gap: 12 }}>
        <p style={{ margin: 0 }}>{t('Menu.Settings.Data.Delete.Description')}</p>
        {deleteCloud && (
          <p style={{ margin: 0 }}>{t('Menu.Settings.Data.Delete.Cloud.Label')}</p>
        )}
        <div style={{ margin: 0 }}>
          <p style={{ margin: '0 0 4px' }}>{t('Menu.Settings.Data.Delete.WillRemove')}</p>
          <ul className="aps-mute" style={{ margin: 0, paddingInlineStart: 20 }}>
            {willRemove(targets).map((name) => (
              <li key={name} style={{ fontFamily: 'var(--ap-font-mono, monospace)' }}>
                {name}
              </li>
            ))}
          </ul>
        </div>
        {failed.length > 0 && (
          <p role="alert" style={{ margin: 0, color: 'var(--ap-danger)' }}>
            {t('Menu.Settings.Data.Delete.Error')}: {failed.join(', ')}
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn
            icon={<X size={16} />}
            label={t('Shell.Dialog.Cancel.Action')}
            disabled={busy}
            onClick={onClose}
          />
          <Btn
            tone="danger"
            icon={<Trash2 size={16} />}
            label={
              busy
                ? t('Menu.Settings.Data.Delete.Loading')
                : t('Menu.Settings.Data.Delete.Confirm.Action')
            }
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              // The user reloads from the receipt, after every IndexedDB delete has resolved.
              const removed: string[] = [];
              const fails = await wipeAll(targets, () => {}, {
                onDeleted: (name) => removed.push(name),
              });
              if (deleteCloud) {
                try {
                  setCloudDocs((await deleteCloud()).docs);
                } catch {
                  fails.push(t('Menu.Settings.Data.Delete.Cloud.Label'));
                }
              }
              setFailed(fails);
              setReceipt(removed);
              setBusy(false);
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
