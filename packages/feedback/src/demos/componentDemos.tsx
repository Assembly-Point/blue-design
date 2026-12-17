import { Bell, Copy, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AsyncButton } from '../AsyncButton';
import { NotificationBell } from '../Bell';
import { ConfirmSheet, InlineConfirm } from '../Confirm';
import { msg } from '../catalog';
import { ErrorBlock } from '../ErrorBlock';
import { OfflineStrip } from '../Offline';
import { PushPrompt } from '../PushPrompt';
import { PushToggle } from '../PushToggle';
import { createPendingQueue } from '../queue';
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
  const store = useMemo(() => createToastStore(), []);
  const [last, setLast] = useState('');
  const fire = async (same: boolean) => {
    for (let i = 1; i <= 5; i++) {
      store.show({
        level: 'info',
        title: same ? 'Sync complete' : `Sync step ${i}`,
        body: same ? undefined : 'Each toast has its own title.',
      });
      if (i < 5) await new Promise((r) => setTimeout(r, 250));
    }
  };
  return (
    <div className="relative flex min-h-48 flex-wrap items-start gap-2 [transform:translateZ(0)] overflow-hidden">
      <Btn
        icon={<Plus className="size-4" aria-hidden />}
        onClick={() =>
          store.show({ level: 'success', title: 'Project saved', body: 'All changes are stored.' })
        }
      >
        {msg('Feedback.Demo.Notify.Action')}
      </Btn>
      <Btn icon={<Copy className="size-4" aria-hidden />} onClick={() => void fire(true)}>
        Fire the same toast 5 times
      </Btn>
      <Btn icon={<Shuffle className="size-4" aria-hidden />} onClick={() => void fire(false)}>
        {msg('Feedback.Demo.Toast.Hint')}
      </Btn>
      <Btn
        icon={<Trash2 className="size-4" aria-hidden />}
        onClick={() =>
          store.undoable({
            title: 'Item deleted',
            onUndo: () => setLast('Restored'),
            onCommit: () => setLast('Deleted for good'),
          })
        }
      >
        {msg('Feedback.Demo.DeleteUndo.Action')}
      </Btn>
      <span role="status" className="text-sm">
        {last}
      </span>
      <ToastHost variant={variant} store={store} />
    </div>
  );
}

export function BellDemo({ variant }: { variant: 'popover' | 'panel' }) {
  const store = useMemo(() => {
    const s = createNotificationStore();
    s.notify({ title: 'Backup finished', level: 'success' });
    s.notify({ title: 'Sync failed', body: 'Server did not answer.', level: 'error' });
    s.notify({ title: 'New version ready', level: 'info' });
    return s;
  }, []);
  return (
    <div className="flex min-h-72 items-start justify-end gap-2">
      <Btn
        icon={<Bell className="size-4" aria-hidden />}
        onClick={() => store.notify({ title: `Update ${store.getState().length + 1}` })}
      >
        {msg('Feedback.Demo.AddOne.Action')}
      </Btn>
      <NotificationBell variant={variant} store={store} />
    </div>
  );
}

export function InlineConfirmDemo({ word }: { word?: string }) {
  const [notice, setNotice] = useState('');
  return (
    <div className="space-y-2">
      <InlineConfirm
        label={msg('Feedback.Demo.DeleteAccount.Label')}
        word={word}
        message="This removes your account and cannot be undone."
        onConfirm={() => setNotice('Deleted')}
        onCancel={() => setNotice('Kept')}
      />
      <p role="status" className="text-sm">
        {notice}
      </p>
    </div>
  );
}

export function ConfirmSheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn
        tone="danger"
        icon={<Trash2 className="size-4" aria-hidden />}
        onClick={() => setOpen(true)}
      >
        {msg('Feedback.Demo.RemoveTeam.Action')}
      </Btn>
      <ConfirmSheet
        open={open}
        title={msg('Feedback.Demo.RemoveTeam.Title')}
        message="Every member loses access. This cannot be undone."
        word="remove"
        confirmLabel={msg('Feedback.Demo.RemoveTeam.Action')}
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

export function SheetDemo({ placement }: { placement: 'bottom' | 'centered' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn icon={<Plus className="size-4" aria-hidden />} onClick={() => setOpen(true)}>
        {msg('Feedback.Demo.OpenSheet.Action')}
      </Btn>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={msg('Feedback.Demo.Details.Title')}
        placement={placement}
      >
        <p className="text-sm">{msg('Feedback.Demo.Sheet.Hint')}</p>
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
  return (
    <AsyncButton
      action={async (s) => {
        const r = await wait(1500, s);
        if (fail) throw new Error('Server did not answer');
        return r;
      }}
    >
      {msg('Feedback.Demo.Save.Action')}
    </AsyncButton>
  );
}

export function OfflineDemo({ variant }: { variant: 'strip' | 'pill' }) {
  const queue = useMemo(() => createPendingQueue(['rename', 'move']), []);
  return (
    <div className="space-y-2">
      <p className="text-sm">{msg('Feedback.Demo.Offline.Hint')}</p>
      <OfflineStrip queue={queue} variant={variant} />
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
