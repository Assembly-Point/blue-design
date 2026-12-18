/**
 * Bell.tsx: the notification bell and its inbox, the place where a person reads what happened.
 *
 * Where it lives: packages/feedback. Every app puts <NotificationBell /> in its header. It
 * reads the notification store (store.ts) and the filter rules of inbox.ts.
 *
 * What it gives you: a bell with an unread count, opened as a popover (small, next to the
 * bell) or as a full panel (the variant prop). Inside: search with highlighted matches, filters
 * (all, unread, by level), mark one or all as read, and "Open" to follow a notification's
 * href. Matching uses fuzzyMatch and highlightRuns from @blue-design/commands.
 *
 * Worth knowing: labels come from the catalog in catalog.ts, so the inbox follows the page language
 * (fr or en). Empty and no-result states have their own copy, and the list stays usable on phones.
 */
import {
  Bell as BellIcon,
  CheckCheck,
  Inbox,
  ListFilter,
  Mail,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  X,
} from 'lucide-react';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { type Lang, type MsgKey, msg, useLang } from './catalog';
import { useStore } from './hooks';
import { filterInbox, groupByDay, type InboxFilter, isFiltered, noFilter } from './inbox';
import { type Placement, placeBeside } from './placement';
import {
  type Level,
  type Notification,
  type NotificationStore,
  notifications as shared,
} from './store';
import { toasts as sharedToasts, type ToastStore } from './toasts';
import { Btn, cx, hoverBg, muted, surface } from './ui';

/** Popover width on screens from 640 px up (Tailwind's sm breakpoint); narrower screens get a sheet. */
const POPOVER_WIDTH = 384;
const SM_BREAKPOINT = 640;

/** Catalog keys for the level chips and the day group headings (the data keeps short names). */
const LEVEL_LABEL: Record<Level, MsgKey> = {
  info: 'Feedback.Bell.Filter.Info',
  success: 'Feedback.Bell.Filter.Success',
  warning: 'Feedback.Bell.Filter.Warning',
  error: 'Feedback.Bell.Filter.Error',
};
const GROUP_TITLE: Record<'today' | 'earlier', MsgKey> = {
  today: 'Feedback.Bell.Group.Today.Title',
  earlier: 'Feedback.Bell.Group.Earlier.Title',
};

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

import { BellRow, Chip, ChipIcon, levels } from './BellParts';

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
  const t = (k: MsgKey) => msg(k, lang);
  const list = useStore(store);
  const unread = list.filter((n) => !n.read).length;
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<InboxFilter>(noFilter);
  const [now, setNow] = useState(() => Date.now());
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // The popover is drawn in a portal on <body> and placed from the bell's screen position, so a
  // bell in a side drawer cannot push it off the screen.
  const [place, setPlace] = useState<Placement | null>(null);

  const measure = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r || variant !== 'popover' || window.innerWidth < SM_BREAKPOINT) {
      setPlace(null);
      return;
    }
    setPlace(
      placeBeside(r, { width: window.innerWidth, height: window.innerHeight }, POPOVER_WIDTH),
    );
  }, [variant]);

  useLayoutEffect(() => {
    if (open) measure();
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [open, measure]);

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
      const target = e.target as Node;
      if (
        variant === 'popover' &&
        !root.current?.contains(target) &&
        !panel.current?.contains(target)
      ) {
        setOpen(false);
      }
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
      title: t('Feedback.Bell.Removed.Title'),
      label: t('Feedback.Bell.Undo.Action'),
      onUndo: () => store.restore([n]),
    });
  };

  const clearAll = () => {
    const before = [...store.getState()];
    store.clear();
    toasts.undoable({
      title: t('Feedback.Bell.Cleared.Title'),
      label: t('Feedback.Bell.Undo.Action'),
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
      aria-label={t('Feedback.Bell.Title')}
      className={cx(
        surface,
        'flex flex-col shadow-xl outline-none',
        variant === 'popover'
          ? 'fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] rounded-t-xl pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-auto sm:rounded-lg sm:pb-0'
          : 'fixed inset-0 z-50 sm:inset-y-0 sm:right-0 sm:left-auto sm:w-96',
      )}
      style={
        place
          ? {
              left: place.left,
              width: place.width,
              top: place.top,
              bottom: place.bottom,
              maxHeight: place.maxHeight,
            }
          : undefined
      }
    >
      <header className="flex items-center gap-2 border-b border-[var(--ap-border)] p-2">
        <h2 className="flex-1 px-1 text-sm font-semibold">
          {t('Feedback.Bell.Title')}
          {unread > 0 && (
            <span className={cx('ml-2 text-xs font-normal', muted)}>
              {unread} {t('Feedback.Bell.Unread.Label')}
            </span>
          )}
        </h2>
        <Btn
          icon={<CheckCheck className="size-4" aria-hidden />}
          disabled={!unread}
          onClick={() => store.markAllRead()}
        >
          <span className="max-sm:sr-only">{t('Feedback.Bell.MarkAllRead.Action')}</span>
        </Btn>
        <Btn
          iconOnly
          aria-label={t('Feedback.Bell.ClearAll.Action')}
          title={t('Feedback.Bell.ClearAll.Action')}
          icon={<Trash2 className="size-4" aria-hidden />}
          disabled={!list.length}
          onClick={clearAll}
        />
        <Btn
          iconOnly
          aria-label={t('Feedback.Bell.Close.Label')}
          title={t('Feedback.Bell.Close.Label')}
          icon={<X className="size-4" aria-hidden />}
          className={variant === 'popover' ? 'sm:hidden' : undefined}
          onClick={close}
        />
      </header>

      {list.length > 0 && (
        <div className="flex flex-col gap-2 border-b border-[var(--ap-border)] p-2">
          <label className="relative block">
            <span className="sr-only">{t('Feedback.Bell.Search.Placeholder')}</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-60"
              aria-hidden
            />
            <input
              type="search"
              value={filter.query}
              placeholder={t('Feedback.Bell.Search.Placeholder')}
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
                aria-label={t('Feedback.Bell.ClearSearch.Label')}
                title={t('Feedback.Bell.ClearSearch.Label')}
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
              {t('Feedback.Bell.Filter.All')}
            </Chip>
            <Chip
              on={filter.unreadOnly}
              icon={<Mail className="size-3.5" aria-hidden />}
              onClick={() => set({ unreadOnly: !filter.unreadOnly })}
            >
              {t('Feedback.Bell.Filter.UnreadOnly')}
            </Chip>
            {levels.map((l) => (
              <Chip
                key={l}
                on={filter.level === l}
                icon={<ChipIcon level={l} on={filter.level === l} />}
                onClick={() => set({ level: filter.level === l ? 'all' : l })}
              >
                {t(LEVEL_LABEL[l])}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <Inbox className="size-8 opacity-50" aria-hidden />
            <p className={cx('text-sm', muted)}>{t('Feedback.Bell.Empty')}</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <SearchX className="size-8 opacity-50" aria-hidden />
            <p className="text-sm font-semibold">{t('Feedback.Bell.NoResults.Title')}</p>
            <p className={cx('text-sm', muted)}>{t('Feedback.Bell.NoResults.Description')}</p>
            {filtered && (
              <Btn
                icon={<RotateCcw className="size-4" aria-hidden />}
                onClick={() => setFilter(noFilter)}
              >
                {t('Feedback.Bell.ResetFilters.Action')}
              </Btn>
            )}
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.key} aria-label={t(GROUP_TITLE[g.key])}>
              <h3
                className={cx(
                  'px-3 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase',
                  muted,
                )}
              >
                {t(GROUP_TITLE[g.key])}
              </h3>
              <ul>
                {g.rows.map(({ item: n, titleHits }) => (
                  <BellRow
                    key={n.id}
                    {...{ n, titleHits, lang, now, t, store, openItem, onRowKey, dismiss }}
                  />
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
        aria-label={
          unread
            ? `${t('Feedback.Bell.Title')}, ${unread} ${t('Feedback.Bell.Unread.Label')}`
            : t('Feedback.Bell.Title')
        }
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
      {open &&
        createPortal(
          <>
            {variant === 'popover' && (
              <div
                aria-hidden
                className="fixed inset-0 z-40 bg-black/40 sm:hidden"
                onClick={close}
              />
            )}
            {body}
          </>,
          document.body,
        )}
    </div>
  );
}
