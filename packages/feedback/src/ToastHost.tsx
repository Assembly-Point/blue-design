import { Undo2, X } from 'lucide-react';
import { useStore } from './hooks';
import { toasts as shared, type Toast, type ToastStore } from './toasts';
import { Btn, cx, LevelIcon, levelColor, muted, surface } from './ui';

export type ToastVariant = 'toast' | 'snackbar' | 'rail';

interface Props {
  variant?: ToastVariant;
  store?: ToastStore;
}

function Dismiss({ store, t }: { store: ToastStore; t: Toast }) {
  return (
    <Btn
      iconOnly
      aria-label="Dismiss"
      icon={<X className="size-4" aria-hidden />}
      className="border-transparent"
      onClick={() => store.dismiss(t.id)}
    />
  );
}

function ActionBtn({ t }: { t: Toast }) {
  if (!t.action) return null;
  return (
    <Btn tone="primary" icon={<Undo2 className="size-4" aria-hidden />} onClick={t.action.run}>
      {t.action.label}
    </Btn>
  );
}

function Countdown({ t }: { t: Toast }) {
  if (!t.ms) return null;
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left"
      style={{
        background: levelColor[t.level],
        animation: `apds-countdown ${t.ms}ms linear forwards`,
      }}
    />
  );
}

/** Mount once near the root. Three looks: corner cards, a timed undo bar, a top notice rail. */
export function ToastHost({ variant = 'toast', store = shared }: Props) {
  const list = useStore(store);
  const place = {
    toast: 'right-4 bottom-4 items-end',
    snackbar: 'inset-x-0 bottom-4 items-center px-3',
    rail: 'inset-x-0 top-0 items-stretch',
  }[variant];
  return (
    <div
      aria-live="polite"
      className={cx('pointer-events-none fixed z-50 flex flex-col gap-2', place)}
    >
      <style>{'@keyframes apds-countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}'}</style>
      {list.map((t) =>
        variant === 'rail' ? (
          <div
            key={t.id}
            role={t.level === 'error' ? 'alert' : 'status'}
            className={cx(
              surface,
              'pointer-events-auto flex items-center gap-3 border-x-0 border-t-0 px-4 py-2',
            )}
            style={{ borderBottomColor: levelColor[t.level] }}
          >
            <LevelIcon level={t.level} />
            <p className="min-w-0 flex-1 text-sm">
              <span className="font-semibold">{t.title}</span>
              {t.body && <span className={muted}> {t.body}</span>}
            </p>
            <ActionBtn t={t} />
            <Dismiss store={store} t={t} />
          </div>
        ) : variant === 'snackbar' ? (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto relative flex w-full max-w-md items-center gap-3 overflow-hidden rounded-lg bg-[var(--ap-inverse,#27272a)] py-2 pr-2 pl-4 text-[var(--ap-on-inverse,#fafafa)] shadow-lg"
          >
            <p className="min-w-0 flex-1 text-sm">{t.title}</p>
            <ActionBtn t={t} />
            <Countdown t={t} />
          </div>
        ) : (
          <div
            key={t.id}
            role={t.level === 'error' ? 'alert' : 'status'}
            className={cx(
              surface,
              'pointer-events-auto relative flex w-80 max-w-[92vw] items-start gap-3 overflow-hidden rounded-lg p-3 shadow-lg',
            )}
          >
            <LevelIcon level={t.level} className="mt-0.5 size-5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.body && <p className={cx('text-sm', muted)}>{t.body}</p>}
              {t.action && (
                <div className="mt-2">
                  <ActionBtn t={t} />
                </div>
              )}
            </div>
            <Dismiss store={store} t={t} />
            <Countdown t={t} />
          </div>
        ),
      )}
    </div>
  );
}
