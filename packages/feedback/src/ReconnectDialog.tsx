/**
 * ReconnectDialog.tsx: the popup shown while the app tries to reach the server again.
 *
 * Where it lives: packages/feedback. It is a Dialog from packages/ui (popups over the page, never
 * a page change). The numbers come from reconnect-model.ts; the strings from catalog.ts.
 *
 * What it gives you: <ReconnectDialog open onClose onRetry attempt nextRetryMs lastActivityAt
 * now queueCount stats /> shows a spinner and the retry line, when the server last answered, how
 * many changes wait to sync, and an optional grid of resource tiles (label, value, bar).
 *
 * Worth knowing: the caller passes `now` and updates it, so the relative time stays true. Bars
 * change colour only by threshold token, never by size. The primary action (Retry now) sits in
 * the footer, far right, with 24 px above it.
 */

import { Dialog } from '@blue-design/ui';
import { RefreshCw } from 'lucide-react';
import { type Lang, useFeedbackT, useLang } from './catalog';
import { type BarTone, barTone, clampPercent, lastActivityLabel } from './reconnect-model';
import { Btn, cx, muted } from './ui';

export interface ReconnectStat {
  id: string;
  label: string;
  value: string;
  /** 0 to 100. Values outside the range are clamped. */
  percent: number;
}

export interface ReconnectDialogProps {
  open: boolean;
  onClose: () => void;
  onRetry: () => void;
  /** Milliseconds until the next automatic try, when one is scheduled. */
  nextRetryMs?: number;
  /** Time of the last message received from the server (epoch ms). */
  lastActivityAt?: number;
  /** Current time (epoch ms), passed in so the relative time can be refreshed by the caller. */
  now: number;
  /** Changes waiting to sync once the connection is back. */
  queueCount?: number;
  stats?: ReconnectStat[];
  lang?: Lang;
}

const toneBg: Record<BarTone, string> = {
  ok: 'bg-[var(--ap-ok)]',
  warn: 'bg-[var(--ap-warn)]',
  danger: 'bg-[var(--ap-danger)]',
};

export function ReconnectDialog({
  open,
  onClose,
  onRetry,
  nextRetryMs,
  lastActivityAt,
  now,
  queueCount = 0,
  stats,
  lang: forced,
}: ReconnectDialogProps) {
  const t = useFeedbackT();
  const lang = useLang(forced);
  const nextSeconds = nextRetryMs && nextRetryMs > 0 ? Math.ceil(nextRetryMs / 1000) : 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Feedback.Reconnect.Title')}
      footer={
        <Btn
          tone="primary"
          className="min-h-11"
          icon={<RefreshCw className="size-4" aria-hidden />}
          onClick={onRetry}
        >
          {t('Feedback.Reconnect.Retry.Action')}
        </Btn>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="m-0 flex items-center gap-2 text-sm font-medium">
            <RefreshCw className="size-4 shrink-0 motion-safe:animate-spin" aria-hidden />
            {t('Feedback.Reconnect.Retrying.Title')}
          </p>
          {nextSeconds ? (
            <p className={cx('m-0 text-sm', muted)}>
              {t('Feedback.Reconnect.NextRetry.Description', { s: nextSeconds })}
            </p>
          ) : null}
        </div>

        <div className="rounded-md border border-[var(--ap-border)] p-3 text-sm">
          <p className="m-0 font-medium">{t('Feedback.Reconnect.LastActivity.Label')}</p>
          <p className={cx('m-0', muted)}>
            {lastActivityAt === undefined
              ? t('Feedback.Reconnect.LastActivity.Unknown')
              : lastActivityLabel(lastActivityAt, now, lang)}
          </p>
          {queueCount > 0 ? (
            <p className={cx('m-0 mt-2', muted)}>
              {t('Feedback.Reconnect.Queue.Description', { n: queueCount })}
            </p>
          ) : null}
        </div>

        {stats?.length ? (
          <section aria-label={t('Feedback.Reconnect.Stats.Label')}>
            <h3 className="m-0 mb-2 text-sm font-medium">{t('Feedback.Reconnect.Stats.Label')}</h3>
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">
              {stats.map((s) => {
                const pct = clampPercent(s.percent);
                return (
                  <li key={s.id} className="rounded-md border border-[var(--ap-border)] p-2">
                    <p className={cx('m-0 text-xs', muted)}>{s.label}</p>
                    <p className="m-0 text-sm font-medium tabular-nums">{s.value}</p>
                    <div
                      role="meter"
                      aria-label={s.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={pct}
                      className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--ap-surface-2)]"
                    >
                      <div
                        className={cx('h-full rounded-full', toneBg[barTone(pct)])}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </Dialog>
  );
}
