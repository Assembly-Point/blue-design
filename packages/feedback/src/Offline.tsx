import { CloudUpload, WifiOff } from 'lucide-react';
import { useOnline, usePendingCount } from './hooks';
import { createPendingQueue, type PendingQueue } from './queue';
import { cx } from './ui';

const empty = createPendingQueue<never>();

/** Strip that shows only while offline, or while queued changes are waiting to sync. */
export function OfflineStrip<T>({
  queue,
  variant = 'strip',
}: {
  queue?: PendingQueue<T>;
  variant?: 'strip' | 'pill';
}) {
  const online = useOnline();
  const pending = usePendingCount(queue ?? empty);
  if (online && pending === 0) return null;
  const text = online
    ? `Syncing ${pending} ${pending === 1 ? 'change' : 'changes'}`
    : pending
      ? `You are offline. ${pending} ${pending === 1 ? 'change' : 'changes'} will sync when you reconnect.`
      : 'You are offline. Changes are saved on this device.';
  const Icon = online ? CloudUpload : WifiOff;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx(
        'flex items-center gap-2 text-sm',
        variant === 'strip'
          ? 'w-full justify-center bg-[var(--ap-warning,#b45309)] px-3 py-1.5 text-white'
          : 'fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-[var(--ap-inverse,#27272a)] px-4 py-2 text-[var(--ap-on-inverse,#fafafa)] shadow-lg',
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </div>
  );
}
