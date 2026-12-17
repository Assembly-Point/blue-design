/**
 * Bell.tsx: the notification bell and its inbox, the place where a person reads what happened.
 *
 * Where it lives: packages/feedback. Every app puts <NotificationBell /> in its header. It
 * reads the notification store (store.ts) and the filter rules of inbox.ts.
 *
 * What it gives you: a bell with an unread count, opened as a popover (small, next to the
 * bell) or as a full panel (the variant prop). Inside: search with highlighted matches, filters
 * (all, unread, by level), mark one or all as read, and "Open" to follow a notification's
 * href. Matching uses fuzzyMatch and highlightRuns from @apds/commands.
 *
 * Worth knowing: labels come from MSG in messages.ts, so the inbox follows the page language
 * (fr or en). Empty and no-result states have their own copy, and the list stays usable on phones.
 */
import { highlightRuns } from '@apds/commands';
import {
  Bell as BellIcon,
  CheckCheck,
  ExternalLink,
  Inbox,
  ListFilter,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  X,
} from 'lucide-react';
import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from './hooks';
import {
  filterInbox,
  groupByDay,
  type InboxFilter,
  isFiltered,
  noFilter,
  relativeTime,
} from './inbox';
import { type Lang, MSG, type MsgKey, useLang } from './messages';
import {
  type Level,
  type Notification,
  type NotificationStore,
  notifications as shared,
} from './store';
import { toasts as sharedToasts, type ToastStore } from './toasts';
import { Btn, cx, hoverBg, LevelIcon, levelColor, levelIcon, muted, surface } from './ui';

export type BellVariant = 'popover' | 'panel';

interface Props {
  variant?: BellVariant;
  store?: NotificationStore;
  /** Where the Undo snackbar for dismiss and clear is shown. */
  toasts?: ToastStore;
  lang?: Lang;
  /** Router navigation for items with an `href`. Defaults to a full page load. */
  onNavigate?: (href: string) => void;
}

const levels: Level[] = ['info', 'success', 'warning', 'error'];

function Marked({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  let at = 0;
  return (
    <>
      {highlightRuns(text, hits).map(([chunk, on]) => {
        const key = at;
        at += chunk.length;
        return on ? (
          <mark
            key={key}
            className="rounded-sm bg-[color-mix(in_srgb,var(--ap-accent)_30%,transparent)] text-inherit"
          >
            {chunk}
          </mark>
        ) : (
          <span key={key}>{chunk}</span>
        );
      })}
    </>
  );
}

/** Full local date and time, shown as the tooltip of a relative time ("2 min ago"). */
function fullDate(at: number, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    dateStyle: 'full',
    timeStyle: 'medium',
  }).format(new Date(at));
}

function ChipIcon({ level, on }: { level: Level; on: boolean }) {
  const I = levelIcon[level];
  return (
    <I className="size-3.5" style={on ? undefined : { color: levelColor[level] }} aria-hidden />
  );
}

function Chip({
  on,
  icon,
  children,
  ...rest
}: { on: boolean; icon: React.ReactNode } & React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-pressed={on}
      {...rest}
      className={cx(
        'inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium',
        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ap-accent)]',
        on
          ? 'border-transparent bg-[var(--ap-accent-solid)] text-[var(--ap-accent-text)]'
          : cx('border-[var(--ap-border)]', hoverBg),
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * Bell with an unread badge and an inbox: search, level and unread filters, open, mark read and
 * dismiss per item, mark all read and clear (both reversible with Undo). `popover` hangs under
 * the bell on desktop and becomes a bottom sheet on phones; `panel` is a full-height drawer.
 */
export function NotificationBell({
  variant = 'popover',
  store = shared,
  toasts = sharedToasts,
  lang: forced,
  onNavigate,
}: Props) {
  const lang = useLang(forced);
  const t = (k: MsgKey) => MSG[k][lang];
  const list = useStore(store);
  const unread = list.filter((n) => !n.read).length;
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<InboxFilter>(noFilter);
  const [now, setNow] = useState(() => Date.now());
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    btn.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    panel.current?.focus();
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (variant === 'popover' && !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      clearInterval(tick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, variant, close]);

  const rows = useMemo(() => filterInbox(list, filter), [list, filter]);
  const groups = useMemo(() => groupByDay(rows, now), [rows, now]);

  const rowButtons = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-row-main]') ?? []);

  const openItem = (n: Notification) => {
    store.markRead(n.id);
    if (n.onOpen) n.onOpen();
    else if (n.href) onNavigate ? onNavigate(n.href) : window.location.assign(n.href);
    close();
  };

  const dismiss = (n: Notification) => {
    store.remove(n.id);
    toasts.undoable({
      title: t('removed'),
      label: t('undo'),
      onUndo: () => store.restore([n]),
    });
  };

  const clearAll = () => {
    const before = [...store.getState()];
    store.clear();
    toasts.undoable({
      title: t('cleared'),
      label: t('undo'),
      onUndo: () => store.restore(before),
    });
  };

  const onRowKey = (e: KeyboardEvent, n: Notification) => {
    const btns = rowButtons();
    const i = btns.indexOf(e.currentTarget as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btns[Math.min(btns.length - 1, i + 1)]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (i <= 0) panel.current?.querySelector<HTMLElement>('input')?.focus();
      else btns[i - 1]?.focus();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      dismiss(n);
      (btns[i + 1] ?? btns[i - 1] ?? panel.current)?.focus();
    }
  };

  const set = (patch: Partial<InboxFilter>) => setFilter((f) => ({ ...f, ...patch }));
  const filtered = isFiltered(filter);

  const body = (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label={t('notifications')}
      className={cx(
        surface,
        'flex flex-col shadow-xl outline-none',
        variant === 'popover'
          ? 'fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] rounded-t-xl pb-[env(safe-area-inset-bottom)] sm:absolute sm:inset-x-auto sm:right-0 sm:bottom-auto sm:z-40 sm:mt-2 sm:max-h-[min(36rem,calc(100dvh-5rem))] sm:w-96 sm:rounded-lg sm:pb-0'
          : 'fixed inset-0 z-50 sm:inset-y-0 sm:right-0 sm:left-auto sm:w-96',
      )}
    >
      <header className="flex items-center gap-2 border-b border-[var(--ap-border)] p-2">
        <h2 className="flex-1 px-1 text-sm font-semibold">
          {t('notifications')}
          {unread > 0 && (
            <span className={cx('ml-2 text-xs font-normal', muted)}>
              {unread} {t('unread')}
            </span>
          )}
        </h2>
        <Btn
          icon={<CheckCheck className="size-4" aria-hidden />}
          disabled={!unread}
          onClick={() => store.markAllRead()}
        >
          <span className="max-sm:sr-only">{t('markAllRead')}</span>
        </Btn>
        <Btn
          iconOnly
          aria-label={t('clearAll')}
          title={t('clearAll')}
          icon={<Trash2 className="size-4" aria-hidden />}
          disabled={!list.length}
          onClick={clearAll}
        />
        <Btn
          iconOnly
          aria-label={t('close')}
          title={t('close')}
          icon={<X className="size-4" aria-hidden />}
          className={variant === 'popover' ? 'sm:hidden' : undefined}
          onClick={close}
        />
      </header>

      {list.length > 0 && (
        <div className="flex flex-col gap-2 border-b border-[var(--ap-border)] p-2">
          <label className="relative block">
            <span className="sr-only">{t('search')}</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-60"
              aria-hidden
            />
            <input
              type="search"
              value={filter.query}
              placeholder={t('search')}
              onChange={(e) => set({ query: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  rowButtons()[0]?.focus();
                }
              }}
              className="h-9 w-full rounded-md border border-[var(--ap-border)] bg-transparent pr-8 pl-8 text-sm [&::-webkit-search-cancel-button]:hidden focus-visible:outline-2 focus-visible:outline-[var(--ap-accent)]"
            />
            {filter.query && (
              <button
                type="button"
                aria-label={t('clearSearch')}
                title={t('clearSearch')}
                onClick={() => set({ query: '' })}
                className={cx(
                  'absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded',
                  hoverBg,
                )}
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
          <div className="flex flex-wrap gap-1.5">
            <Chip
              on={filter.level === 'all' && !filter.unreadOnly}
              icon={<ListFilter className="size-3.5" aria-hidden />}
              onClick={() => set({ level: 'all', unreadOnly: false })}
            >
              {t('all')}
            </Chip>
            <Chip
              on={filter.unreadOnly}
              icon={<Mail className="size-3.5" aria-hidden />}
              onClick={() => set({ unreadOnly: !filter.unreadOnly })}
            >
              {t('unreadOnly')}
            </Chip>
            {levels.map((l) => (
              <Chip
                key={l}
                on={filter.level === l}
                icon={<ChipIcon level={l} on={filter.level === l} />}
                onClick={() => set({ level: filter.level === l ? 'all' : l })}
              >
                {t(l)}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <Inbox className="size-8 opacity-50" aria-hidden />
            <p className={cx('text-sm', muted)}>{t('empty')}</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <SearchX className="size-8 opacity-50" aria-hidden />
            <p className="text-sm font-semibold">{t('noResults')}</p>
            <p className={cx('text-sm', muted)}>{t('noResultsHint')}</p>
            {filtered && (
              <Btn
                icon={<RotateCcw className="size-4" aria-hidden />}
                onClick={() => setFilter(noFilter)}
              >
                {t('resetFilters')}
              </Btn>
            )}
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.key} aria-label={t(g.key)}>
              <h3
                className={cx(
                  'px-3 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase',
                  muted,
                )}
              >
                {t(g.key)}
              </h3>
              <ul>
                {g.rows.map(({ item: n, titleHits }) => (
                  <li
                    key={n.id}
                    className="flex items-start gap-1 border-b border-[var(--ap-border)] pr-1 last:border-b-0"
                  >
                    <button
                      type="button"
                      data-row-main
                      onClick={() => openItem(n)}
                      onKeyDown={(e) => onRowKey(e, n)}
                      className={cx(
                        'flex min-w-0 flex-1 items-start gap-3 p-3 text-left',
                        hoverBg,
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ap-accent)]',
                      )}
                    >
                      <LevelIcon level={n.level} className="mt-0.5 size-4" />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cx('block text-sm break-words', !n.read && 'font-semibold')}
                        >
                          <Marked text={n.title} hits={titleHits} />
                          {n.count > 1 && (
                            <span className="ml-1.5 font-normal tabular-nums opacity-70">
                              ({n.count})
                            </span>
                          )}
                        </span>
                        {n.body && (
                          <span className={cx('block text-sm break-words', muted)}>{n.body}</span>
                        )}
                        <span
                          className={cx(
                            'mt-0.5 flex flex-wrap items-center gap-x-2 text-xs',
                            muted,
                          )}
                        >
                          {n.source && (
                            <span className="rounded border border-[var(--ap-border)] px-1.5">
                              {n.source}
                            </span>
                          )}
                          <time
                            dateTime={new Date(n.at).toISOString()}
                            title={fullDate(n.at, lang)}
                          >
                            {relativeTime(n.at, now, lang)}
                          </time>
                        </span>
                      </span>
                      {!n.read && (
                        <span
                          role="img"
                          aria-label={t('unreadOnly')}
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--ap-accent)]"
                        />
                      )}
                    </button>
                    <span className="flex shrink-0 flex-row gap-0.5 py-1.5">
                      {(n.href || n.onOpen) && (
                        <Btn
                          iconOnly
                          aria-label={t('open')}
                          title={t('open')}
                          className="min-h-8 min-w-8 border-transparent"
                          icon={<ExternalLink className="size-4" aria-hidden />}
                          onClick={() => openItem(n)}
                        />
                      )}
                      <Btn
                        iconOnly
                        aria-label={n.read ? t('markUnread') : t('markRead')}
                        title={n.read ? t('markUnread') : t('markRead')}
                        className="min-h-8 min-w-8 border-transparent"
                        icon={
                          n.read ? (
                            <Mail className="size-4" aria-hidden />
                          ) : (
                            <MailOpen className="size-4" aria-hidden />
                          )
                        }
                        onClick={() => (n.read ? store.markUnread(n.id) : store.markRead(n.id))}
                      />
                      <Btn
                        iconOnly
                        aria-label={t('dismiss')}
                        title={t('dismiss')}
                        className="min-h-8 min-w-8 border-transparent"
                        icon={<X className="size-4" aria-hidden />}
                        onClick={() => dismiss(n)}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </section>
  );

  return (
    <div ref={root} className="relative inline-block">
      <button
        ref={btn}
        type="button"
        aria-label={unread ? `${t('notifications')}, ${unread} ${t('unread')}` : t('notifications')}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'relative inline-flex size-10 items-center justify-center rounded-md border border-[var(--ap-border)]',
          hoverBg,
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)]',
        )}
      >
        <BellIcon className="size-5" aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-[var(--ap-danger)] px-1 text-center text-xs leading-5 font-semibold text-white"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && variant === 'popover' && (
        <div aria-hidden className="fixed inset-0 z-40 bg-black/40 sm:hidden" onClick={close} />
      )}
      {open && body}
    </div>
  );
}
