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
          <p role="alert" style={{ margin: 0, color: 'var(--ap-bad, #f85149)' }}>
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
