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
import { Dialog } from '@apds/ui';
import { Download, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { buildExport, type DataSource, type WipeTargets, wipeAll } from './data-ops';
import { useT } from './messages';
import { Btn } from './parts';
import './shell.css';

function saveJson(name: string, obj: unknown): void {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }),
  );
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
    <Dialog open={open} onClose={onClose} title={t('exportAll')}>
      <div className="aps" style={{ display: 'grid', gap: 12 }}>
        <p className="aps-mute" style={{ margin: 0 }}>
          {t('exportBody')}
        </p>
        <Btn
          tone="primary"
          icon={<Download size={16} />}
          label={t('download')}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const file = await buildExport(app, sources);
            saveJson(`${app}-${file.exportedAt.slice(0, 10)}.json`, file);
            setBusy(false);
            onClose();
          }}
        />
      </div>
    </Dialog>
  );
}

export function DeleteAllDialog({
  open,
  onClose,
  targets,
  reload = () => location.reload(),
}: {
  open: boolean;
  onClose: () => void;
  targets: WipeTargets;
  reload?: () => void;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  return (
    <Dialog open={open} onClose={onClose} title={t('deleteAll')}>
      <div className="aps" style={{ display: 'grid', gap: 12 }}>
        <p style={{ margin: 0 }}>{t('deleteBody')}</p>
        {failed.length > 0 && (
          <p role="alert" style={{ margin: 0, color: 'var(--ap-danger)' }}>
            {t('deleteFailed')}: {failed.join(', ')}
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn icon={<X size={16} />} label={t('cancel')} disabled={busy} onClick={onClose} />
          <Btn
            tone="danger"
            icon={<Trash2 size={16} />}
            label={busy ? t('deleting') : t('deleteConfirm')}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              // Reload only after every IndexedDB delete has resolved, or the data comes back.
              setFailed(await wipeAll(targets, reload));
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
