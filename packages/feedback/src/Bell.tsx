import { Bell as BellIcon, CheckCheck, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from './hooks';
import { type NotificationStore, notifications as shared } from './store';
import { Btn, cx, LevelIcon, muted, surface } from './ui';

export type BellVariant = 'popover' | 'panel';

function ago(at: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

/** Bell with unread count and an inbox. `popover` hangs under the bell, `panel` fills the screen on phones. */
export function NotificationBell({
  variant = 'popover',
  store = shared,
}: {
  variant?: BellVariant;
  store?: NotificationStore;
}) {
  const list = useStore(store);
  const unread = list.filter((n) => !n.read).length;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (variant === 'popover' && !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, variant]);

  const inbox = (
    <section
      aria-label="Notifications"
      className={cx(
        surface,
        'flex flex-col shadow-xl',
        variant === 'popover'
          ? 'absolute right-0 z-40 mt-2 max-h-[70vh] w-80 max-w-[92vw] rounded-lg'
          : 'fixed inset-0 z-50 sm:inset-y-0 sm:right-0 sm:left-auto sm:w-96',
      )}
    >
      <header className="flex items-center gap-2 border-b border-[var(--ap-border,#d4d4d8)] p-2">
        <h2 className="flex-1 px-1 text-sm font-semibold">Notifications</h2>
        <Btn
          icon={<CheckCheck className="size-4" aria-hidden />}
          disabled={!unread}
          onClick={() => store.markAllRead()}
        >
          Mark read
        </Btn>
        <Btn
          iconOnly
          aria-label="Clear all"
          icon={<Trash2 className="size-4" aria-hidden />}
          disabled={!list.length}
          onClick={() => store.clear()}
        />
        {variant === 'panel' && (
          <Btn
            iconOnly
            aria-label="Close"
            icon={<X className="size-4" aria-hidden />}
            onClick={() => {
              setOpen(false);
              btn.current?.focus();
            }}
          />
        )}
      </header>
      {list.length === 0 ? (
        <p className={cx('p-6 text-center text-sm', muted)}>Nothing new. You are all caught up.</p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {list.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => store.markRead(n.id)}
                className="flex w-full items-start gap-3 border-b border-[var(--ap-border,#e4e4e7)] p-3 text-left hover:bg-[var(--ap-hover,#f4f4f5)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ap-accent,#2563eb)]"
              >
                <LevelIcon level={n.level} className="mt-0.5 size-4" />
                <span className="min-w-0 flex-1">
                  <span className={cx('block text-sm', !n.read && 'font-semibold')}>
                    {n.title}
                    {n.count > 1 && <span className={muted}> ({n.count})</span>}
                  </span>
                  {n.body && <span className={cx('block text-sm', muted)}>{n.body}</span>}
                  <span className={cx('block text-xs', muted)}>{ago(n.at)}</span>
                </span>
                {!n.read && (
                  <span
                    role="img"
                    aria-label="Unread"
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--ap-accent,#2563eb)]"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div ref={root} className="relative inline-block">
      <button
        ref={btn}
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex size-10 items-center justify-center rounded-md border border-[var(--ap-border,#d4d4d8)] hover:bg-[var(--ap-hover,#f4f4f5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent,#2563eb)]"
      >
        <BellIcon className="size-5" aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-[var(--ap-danger,#b91c1c)] px-1 text-center text-xs leading-5 font-semibold text-white"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && inbox}
    </div>
  );
}
