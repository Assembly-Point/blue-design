import { highlightRuns } from '@blue-design/commands';
import { ExternalLink, Mail, MailOpen, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import type { Lang, MsgKey } from './catalog';
import { relativeTime } from './inbox';
import type { Level, Notification, NotificationStore } from './store';
import { Btn, cx, hoverBg, LevelIcon, levelColor, levelIcon, muted } from './ui';

export const levels: Level[] = ['info', 'success', 'warning', 'error'];
export function Marked({ text, hits }: { text: string; hits: number[] }) {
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
export function fullDate(at: number, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    dateStyle: 'full',
    timeStyle: 'medium',
  }).format(new Date(at));
}

export function ChipIcon({ level, on }: { level: Level; on: boolean }) {
  const I = levelIcon[level];
  return (
    <I className="size-3.5" style={on ? undefined : { color: levelColor[level] }} aria-hidden />
  );
}

export function Chip({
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

export function BellRow({
  n,
  titleHits,
  lang,
  now,
  t,
  store,
  openItem,
  onRowKey,
  dismiss,
}: {
  n: Notification;
  titleHits: number[];
  lang: Lang;
  now: number;
  t: (k: MsgKey) => string;
  store: NotificationStore;
  openItem: (n: Notification) => void;
  onRowKey: (e: KeyboardEvent, n: Notification) => void;
  dismiss: (n: Notification) => void;
}) {
  return (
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
          <span className={cx('block text-sm break-words', !n.read && 'font-semibold')}>
            <Marked text={n.title} hits={titleHits} />
            {n.count > 1 && (
              <span className="ml-1.5 font-normal tabular-nums opacity-70">({n.count})</span>
            )}
          </span>
          {n.body && <span className={cx('block text-sm break-words', muted)}>{n.body}</span>}
          <span className={cx('mt-0.5 flex flex-wrap items-center gap-x-2 text-xs', muted)}>
            {n.source && (
              <span className="rounded border border-[var(--ap-border)] px-1.5">{n.source}</span>
            )}
            <time dateTime={new Date(n.at).toISOString()} title={fullDate(n.at, lang)}>
              {relativeTime(n.at, now, lang)}
            </time>
          </span>
        </span>
        {!n.read && (
          <span
            role="img"
            aria-label={t('Feedback.Bell.Row.Unread.Label')}
            className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--ap-accent)]"
          />
        )}
      </button>
      <span className="flex shrink-0 flex-row gap-0.5 py-1.5">
        {(n.href || n.onOpen) && (
          <Btn
            iconOnly
            aria-label={t('Feedback.Bell.Open.Action')}
            title={t('Feedback.Bell.Open.Action')}
            className="min-h-8 min-w-8 border-transparent"
            icon={<ExternalLink className="size-4" aria-hidden />}
            onClick={() => openItem(n)}
          />
        )}
        <Btn
          iconOnly
          aria-label={
            n.read ? t('Feedback.Bell.MarkUnread.Action') : t('Feedback.Bell.MarkRead.Action')
          }
          title={n.read ? t('Feedback.Bell.MarkUnread.Action') : t('Feedback.Bell.MarkRead.Action')}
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
          aria-label={t('Feedback.Bell.Dismiss.Action')}
          title={t('Feedback.Bell.Dismiss.Action')}
          className="min-h-8 min-w-8 border-transparent"
          icon={<X className="size-4" aria-hidden />}
          onClick={() => dismiss(n)}
        />
      </span>
    </li>
  );
}
