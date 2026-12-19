import { ExternalLink, Trash2, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import { type Lang, msg, useLang } from './catalog';
import { useStore } from './hooks';
import { toasts as shared, type Toast, type ToastStore } from './toasts';
import { Btn, cx, LevelIcon, levelColor, muted, surface } from './ui';

export type ToastVariant = 'toast' | 'snackbar' | 'rail';

interface Props {
  variant?: ToastVariant;
  store?: ToastStore;
  /** Most toasts shown at once for the `toast` variant, newest first. */
  max?: number;
  /** CSS length under the top bar. Defaults to the `--ap-topbar-h` variable (3.5rem). */
  top?: string;
  lang?: Lang;
}

/** One line per toast, keyed by id, so a new toast is announced alone and a removal is silent. */
function Announce({ role, items }: { role: 'status' | 'alert'; items: Toast[] }) {
  return (
    <div role={role} aria-atomic="false" aria-relevant="additions" className="sr-only">
      {items.map((t) => (
        <p key={t.id}>{t.body ? `${t.title}. ${t.body}` : t.title}</p>
      ))}
    </div>
  );
}

function Dismiss({ store, t, lang }: { store: ToastStore; t: Toast; lang: Lang }) {
  return (
    <Btn
      iconOnly
      aria-label={msg('Feedback.Toast.Close.Label', lang)}
      title={msg('Feedback.Toast.Close.Label', lang)}
      icon={<X className="size-4" aria-hidden />}
      className="border-transparent"
      onClick={() => store.dismiss(t.id)}
    />
  );
}

function ActionBtn({ t }: { t: Toast }) {
  if (!t.action) return null;
  const Icon = t.action.icon === 'open' ? ExternalLink : Undo2;
  return (
    <Btn tone="primary" icon={<Icon className="size-4" aria-hidden />} onClick={t.action.run}>
      {t.action.label}
    </Btn>
  );
}

/** "(2)" after the title when identical toasts folded together. */
function Count({ t }: { t: Toast }) {
  if (t.count < 2) return null;
  return <span className="ml-1.5 font-normal tabular-nums opacity-70">({t.count})</span>;
}

function Countdown({ t, paused }: { t: Toast; paused?: boolean }) {
  if (!t.ms) return null;
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left"
      style={{
        background: levelColor[t.level],
        animation: `blue-design-countdown ${t.ms}ms linear forwards`,
        animationPlayState: paused ? 'paused' : 'running',
      }}
    />
  );
}

/** Flash on the toast whose count just went up. Remounted by key, colour and opacity only. */
function Pulse({ t }: { t: Toast }) {
  if (t.count < 2) return null;
  return (
    <span
      aria-hidden
      className="blue-design-pulse pointer-events-none absolute inset-0 rounded-lg"
      style={{ background: levelColor[t.level] }}
    />
  );
}

const css = `
@keyframes blue-design-countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes blue-design-pulse{from{opacity:.35}to{opacity:0}}
.blue-design-pulse{animation:blue-design-pulse 700ms ease-out both}
@media (prefers-reduced-motion:reduce){.blue-design-pulse{display:none}}
@keyframes blue-design-toast-in{from{opacity:0;transform:translateX(1.5rem)}to{opacity:1;transform:none}}
@keyframes blue-design-toast-in-top{from{opacity:0;transform:translateY(-1rem)}to{opacity:1;transform:none}}
.blue-design-toast{animation:blue-design-toast-in 220ms cubic-bezier(.2,.8,.2,1) both}
@media (max-width:639px){.blue-design-toast{animation-name:blue-design-toast-in-top}}
@media (prefers-reduced-motion:reduce){.blue-design-toast{animation:none}}
`;

/**
 * Mount once near the root. Default `toast`: top right under the top bar, newest on top, full width
 * on phones, paused while hovered or focused. Other looks: a timed undo bar, a top notice rail.
 */
export function ToastHost({
  variant = 'toast',
  store = shared,
  max = 4,
  top,
  lang: forced,
}: Props) {
  const lang = useLang(forced);
  const all = useStore(store);
  const [paused, setPaused] = useState(false);
  const hold = (on: boolean) => {
    setPaused(on);
    if (on) store.pause();
    else store.resume();
  };
  const list = variant === 'toast' ? [...all].reverse().slice(0, max) : all;
  const hidden = variant === 'toast' ? all.length - list.length : 0;
  const place = {
    toast:
      'inset-x-3 items-stretch sm:inset-x-auto sm:right-4 sm:items-end top-[calc(env(safe-area-inset-top,0px)+var(--ap-topbar-h)+0.5rem)]',
    snackbar: 'inset-x-0 bottom-4 items-center px-3',
    rail: 'inset-x-0 top-0 items-stretch',
  }[variant];
  return (
    // No aria-live here: each toast is already a role=status or role=alert, so a wrapper live region
    // would announce every message twice.
    // biome-ignore lint/a11y/noStaticElementInteractions: hover and focus only pause the timers
    <div
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={(e) => {
        // Moving focus from one toast button to another is not leaving: keep the timers paused.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hold(false);
      }}
      style={variant === 'toast' && top ? { top } : undefined}
      className={cx('pointer-events-none fixed z-[60] flex flex-col gap-2', place)}
    >
      <style>{css}</style>
      {/* Screen readers hear the text only, once per toast, from regions that are always mounted:
          the visible toasts hold buttons (Undo, Close), which must not be read as part of the message. */}
      <Announce role="status" items={all.filter((t) => t.level !== 'error')} />
      <Announce role="alert" items={all.filter((t) => t.level === 'error')} />
      {list.map((t) =>
        variant === 'rail' ? (
          <div
            key={t.id}
            className={cx(
              surface,
              'pointer-events-auto flex items-center gap-3 border-x-0 border-t-0 px-4 py-2',
            )}
            style={{ borderBottomColor: levelColor[t.level] }}
          >
            <LevelIcon level={t.level} />
            <p className="min-w-0 flex-1 text-sm">
              <span className="font-semibold">
                {t.title}
                <Count t={t} />
              </span>
              {t.body && <span className={muted}> {t.body}</span>}
            </p>
            <ActionBtn t={t} />
            <Dismiss store={store} t={t} lang={lang} />
          </div>
        ) : variant === 'snackbar' ? (
          <div
            key={t.id}
            className="pointer-events-auto relative flex w-full max-w-md items-center gap-3 overflow-hidden rounded-lg bg-[var(--ap-inverse)] py-2 pr-2 pl-4 text-[var(--ap-on-inverse)] shadow-lg"
          >
            <p className="min-w-0 flex-1 text-sm">
              {t.title}
              <Count t={t} />
            </p>
            <ActionBtn t={t} />
            <Countdown key={t.count} t={t} paused={paused} />
          </div>
        ) : (
          <div
            key={t.id}
            className={cx(
              surface,
              'blue-design-toast pointer-events-auto relative flex min-w-64 w-full items-start gap-3 overflow-hidden rounded-lg p-3 shadow-lg sm:w-80 sm:max-w-[92vw]',
            )}
          >
            <Pulse key={t.count} t={t} />
            <LevelIcon level={t.level} className="mt-0.5 size-5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {t.title}
                <Count t={t} />
              </p>
              {t.body && <p className={cx('text-sm', muted)}>{t.body}</p>}
              {t.action && (
                <div className="mt-2">
                  <ActionBtn t={t} />
                </div>
              )}
            </div>
            <Dismiss store={store} t={t} lang={lang} />
            <Countdown key={t.count} t={t} paused={paused} />
          </div>
        ),
      )}
      {variant === 'toast' && (hidden > 0 || list.length >= 2) && (
        <div className="pointer-events-auto flex items-center justify-end gap-2">
          {hidden > 0 && (
            <span
              className={cx(surface, 'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums')}
            >
              +{hidden} {msg('Feedback.Toast.Hidden.Label', lang)}
            </span>
          )}
          {list.length >= 2 && (
            <Btn
              iconOnly
              aria-label={msg('Feedback.Toast.DismissAll.Action', lang)}
              title={msg('Feedback.Toast.DismissAll.Action', lang)}
              icon={<Trash2 className="size-4" aria-hidden />}
              className="border-transparent"
              onClick={() => {
                for (const t of all) store.dismiss(t.id);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
