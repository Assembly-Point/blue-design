import { Bell, Copy, Plug, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AsyncButton } from '../AsyncButton';
import { NotificationBell } from '../Bell';
import { ConfirmSheet, InlineConfirm } from '../Confirm';
import { useFeedbackT } from '../catalog';
import { ErrorBlock } from '../ErrorBlock';
import { OfflineStrip } from '../Offline';
import { PushPrompt } from '../PushPrompt';
import { PushToggle } from '../PushToggle';
import { createPendingQueue } from '../queue';
import { ReconnectDialog } from '../ReconnectDialog';
import { Sheet } from '../Sheet';
import { createNotificationStore } from '../store';
import { ToastHost, type ToastVariant } from '../ToastHost';
import { createToastStore } from '../toasts';
import { Btn } from '../ui';

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<string>((res, rej) => {
    const t = setTimeout(() => res('saved'), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      rej(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    });
  });

/** Toast host is fixed-position: this demo contains it so the catalog card stays readable. */
export function ToastDemo({ variant }: { variant: ToastVariant }) {
  const t = useFeedbackT();
  const store = useMemo(() => createToastStore(), []);
  const [last, setLast] = useState('');
  const fire = async (same: boolean) => {
    for (let i = 1; i <= 5; i++) {
      store.show({
        level: 'info',
        title: same
          ? t('Feedback.Demo.Toast.Synced.Title')
          : t('Feedback.Demo.Toast.Step.Title', { n: i }),
        body: same ? undefined : t('Feedback.Demo.Toast.Step.Description'),
      });
      if (i < 5) await new Promise((r) => setTimeout(r, 250));
    }
  };
  return (
    <div className="relative flex min-h-48 flex-wrap items-start gap-2 [transform:translateZ(0)] overflow-hidden">
      <Btn
        icon={<Plus className="size-4" aria-hidden />}
        onClick={() =>
          store.show({
            level: 'success',
            title: t('Feedback.Demo.Toast.Saved.Title'),
            body: t('Feedback.Demo.Toast.Saved.Description'),
          })
        }
      >
        {t('Feedback.Demo.Toast.Notify.Action')}
      </Btn>
      <Btn icon={<Copy className="size-4" aria-hidden />} onClick={() => void fire(true)}>
        {t('Feedback.Demo.Toast.Repeat.Action')}
      </Btn>
      <Btn icon={<Shuffle className="size-4" aria-hidden />} onClick={() => void fire(false)}>
        {t('Feedback.Demo.Toast.Vary.Action')}
      </Btn>
      <Btn
        icon={<Trash2 className="size-4" aria-hidden />}
        onClick={() =>
          store.undoable({
            title: t('Feedback.Demo.Toast.Deleted.Title'),
            onUndo: () => setLast(t('Feedback.Demo.Undo.Restored.Status')),
            onCommit: () => setLast(t('Feedback.Demo.Undo.Deleted.Status')),
          })
        }
      >
        {t('Feedback.Demo.Undo.Delete.Action')}
      </Btn>
      <span role="status" className="text-sm">
        {last}
      </span>
      <ToastHost variant={variant} store={store} />
    </div>
  );
}

export function BellDemo({ variant }: { variant: 'popover' | 'panel' }) {
  const t = useFeedbackT();
  const store = useMemo(() => {
    const s = createNotificationStore();
    s.notify({ title: t('Feedback.Demo.Bell.Backup.Title'), level: 'success' });
    s.notify({
      title: t('Feedback.Demo.Bell.SyncFailed.Title'),
      body: t('Feedback.Demo.Bell.SyncFailed.Description'),
      level: 'error',
    });
    s.notify({ title: t('Feedback.Demo.Bell.NewVersion.Title'), level: 'info' });
    return s;
  }, [t]);
  return (
    <div className="flex min-h-72 items-start justify-end gap-2">
      <Btn
        icon={<Bell className="size-4" aria-hidden />}
        onClick={() =>
          store.notify({
            title: t('Feedback.Demo.Bell.Update.Title', { n: store.getState().length + 1 }),
          })
        }
      >
        {t('Feedback.Demo.Bell.Add.Action')}
      </Btn>
      <NotificationBell variant={variant} store={store} />
    </div>
  );
}

export function InlineConfirmDemo({ word }: { word?: string }) {
  const t = useFeedbackT();
  const [msg, setMsg] = useState('');
  return (
    <div className="space-y-2">
      <InlineConfirm
        label={t('Feedback.Demo.InlineConfirm.Delete.Label')}
        word={word}
        message={t('Feedback.Demo.InlineConfirm.Delete.Description')}
        onConfirm={() => setMsg(t('Feedback.Demo.InlineConfirm.Deleted.Status'))}
        onCancel={() => setMsg(t('Feedback.Demo.InlineConfirm.Kept.Status'))}
      />
      <p role="status" className="text-sm">
        {msg}
      </p>
    </div>
  );
}

export function ConfirmSheetDemo() {
  const t = useFeedbackT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn
        tone="danger"
        icon={<Trash2 className="size-4" aria-hidden />}
        onClick={() => setOpen(true)}
      >
        {t('Feedback.Demo.ConfirmSheet.Remove.Action')}
      </Btn>
      <ConfirmSheet
        open={open}
        title={t('Feedback.Demo.ConfirmSheet.Title')}
        message={t('Feedback.Demo.ConfirmSheet.Description')}
        word="remove"
        confirmLabel={t('Feedback.Demo.ConfirmSheet.Remove.Action')}
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

export function SheetDemo({ placement }: { placement: 'bottom' | 'centered' }) {
  const t = useFeedbackT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn icon={<Plus className="size-4" aria-hidden />} onClick={() => setOpen(true)}>
        {t('Feedback.Demo.Sheet.Open.Action')}
      </Btn>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={t('Feedback.Demo.Sheet.Title')}
        placement={placement}
      >
        <p className="text-sm">{t('Feedback.Demo.Sheet.Description')}</p>
      </Sheet>
    </>
  );
}

export function ErrorDemo() {
  return (
    <ErrorBlock
      error={new Error('Request failed with status 502')}
      context={{ build: 'demo' }}
      onRetry={() => {}}
    />
  );
}

export function AsyncDemo({ fail }: { fail?: boolean }) {
  const t = useFeedbackT();
  return (
    <AsyncButton
      action={async (s) => {
        const r = await wait(1500, s);
        if (fail) throw new Error('Server did not answer');
        return r;
      }}
    >
      {t('Feedback.Demo.Async.Save.Action')}
    </AsyncButton>
  );
}

export function OfflineDemo({ variant }: { variant: 'strip' | 'pill' }) {
  const t = useFeedbackT();
  const queue = useMemo(() => createPendingQueue(['rename', 'move']), []);
  return (
    <div className="space-y-2">
      <p className="text-sm">{t('Feedback.Demo.Offline.Description')}</p>
      <OfflineStrip queue={queue} variant={variant} />
    </div>
  );
}

const demoStats = [
  { id: 'gpu', label: 'GPU', value: '62 %', percent: 62 },
  { id: 'vram', label: 'VRAM', value: '9,1 / 16 Go', percent: 57 },
  { id: 'temp', label: 'Temp.', value: '74 °C', percent: 74 },
  { id: 'cpu', label: 'CPU', value: '38 %', percent: 38 },
  { id: 'ram', label: 'RAM', value: '21 / 32 Go', percent: 66 },
];

/** Reconnect dialog open on load, with the last server activity two minutes ago. */
export function ReconnectDemo() {
  const t = useFeedbackT();
  const [open, setOpen] = useState(true);
  const [now] = useState(() => Date.now());
  const lastActivityAt = useMemo(() => now - 120_000, [now]);
  return (
    <div className="space-y-2">
      <Btn
        tone="plain"
        icon={<Plug className="size-4" aria-hidden />}
        onClick={() => setOpen(true)}
      >
        {t('Feedback.Demo.Reconnect.Open.Action')}
      </Btn>
      <ReconnectDialog
        open={open}
        onClose={() => setOpen(false)}
        onRetry={() => setOpen(false)}
        nextRetryMs={4_000}
        lastActivityAt={lastActivityAt}
        now={now}
        queueCount={2}
        stats={demoStats}
      />
    </div>
  );
}

export function PushDemo() {
  const vapidPublicKey = (import.meta as { env?: Record<string, string | undefined> }).env
    ?.VITE_VAPID_PUBLIC_KEY;
  return (
    <div className="space-y-4">
      <PushPrompt />
      <PushToggle vapidPublicKey={vapidPublicKey} />
    </div>
  );
}
