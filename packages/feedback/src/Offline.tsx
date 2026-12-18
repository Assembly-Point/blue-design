/**
 * Offline.tsx: a thin strip that tells the person when they are offline or when their
 * changes are waiting to sync.
 *
 * Where it lives: packages/feedback. Blue Design apps are offline-first: changes are saved locally
 * and sent later. This strip is the visible part of that promise.
 *
 * What it gives you: <OfflineStrip queue={myQueue} /> shows only while the browser is offline
 * (useOnline) or while queued actions are waiting (usePendingCount on the queue from queue.ts).
 * It renders nothing when everything is in sync, so it never takes space for no reason.
 *
 * Worth knowing: pass the same queue that the app flushes when it reconnects. Without a
 * queue, the strip only reports the network state.
 */
import { CloudUpload, WifiOff } from 'lucide-react';
import { useFeedbackT } from './catalog';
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
  const t = useFeedbackT();
  const online = useOnline();
  const pending = usePendingCount(queue ?? empty);
  if (online && pending === 0) return null;
  const text = online
    ? t('Feedback.Offline.Syncing.Title', { n: pending })
    : pending
      ? t('Feedback.Offline.Pending.Description', { n: pending })
      : t('Feedback.Offline.Saved.Description');
  const Icon = online ? CloudUpload : WifiOff;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx(
        'flex items-center gap-2 text-sm',
        variant === 'strip'
          ? 'w-full justify-center bg-[var(--ap-warn)] px-3 py-1.5 text-white'
          : 'fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-[var(--ap-inverse)] px-4 py-2 text-[var(--ap-on-inverse)] shadow-lg',
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </div>
  );
}
