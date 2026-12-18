/**
 * ShareList.tsx: a public progress page that reads like a note: title, date, then checklists of projects, tasks
 * and sub tasks, each with a progress circle, and one overall bar pinned at the top centre with the time left.
 *
 * Context: the share page of an app (Blue Design: /design/share?v=) passes a ShareView; the app decides who may
 * see it. Read only: nothing here changes the tasks.
 * What it implements: the overall roll-up (share-model.ts) in a sticky bar, a top level entry with children as a
 * section (heading, its own thin bar and percent), and nested rows indented per level. Done rows dim, without
 * strikethrough. Estimates show on the right of each row, a parent shows its done count.
 * Gotcha: the paper and yellow come from the --ap-note-* tokens (light-dark()), passed to the rows as --share-*,
 * so the page follows the light or dark theme without a class.
 */

import {
  formatMinutes,
  type Rollup,
  rollup,
  rollupAll,
  type ShareTask,
  type ShareView,
} from '@blue-design/core/share';
import { useLocale } from '@blue-design/i18n/core';
import type { CSSProperties } from 'react';
import { useDataT } from './catalog';
import { ProgressRing } from './ProgressRing';

export interface ShareListProps {
  view: ShareView;
}

const PAPER: CSSProperties = {
  ['--share-acc' as string]: 'var(--ap-note-accent)',
  ['--share-track' as string]: 'var(--ap-note-track)',
  ['--share-paper' as string]: 'var(--ap-note-paper)',
  ['--share-ink' as string]: 'var(--ap-note-ink)',
  ['--share-mute' as string]: 'var(--ap-note-mute)',
  ['--share-line' as string]: 'var(--ap-note-line)',
};

function usePercent() {
  const { locale } = useLocale();
  const fmt = new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    style: 'percent',
    maximumFractionDigits: 0,
  });
  return (p: number) => fmt.format(p);
}

function Bar({ progress, thick }: { progress: number; thick?: boolean }) {
  return (
    <div
      className={`w-full overflow-hidden rounded-full ${thick ? 'h-2.5' : 'h-1.5'}`}
      style={{ background: 'var(--share-line)' }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${Math.round(progress * 1000) / 10}%`, background: 'var(--share-acc)' }}
      />
    </div>
  );
}

function Row({ task, depth }: { task: ShareTask; depth: number }) {
  const t = useDataT();
  const pct = usePercent();
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const r = rollup(task);
  const kids = task.children ?? [];
  const done = r.progress >= 1;
  const side =
    kids.length > 0
      ? `${r.doneCount}/${r.count}`
      : r.progress > 0 && !done
        ? pct(r.progress)
        : r.estimate > 0
          ? formatMinutes(r.estimate, lang)
          : '';
  return (
    <li>
      <div
        className="flex items-start gap-3 py-2"
        style={{ paddingInlineStart: depth * 30, borderBottom: '1px solid var(--share-line)' }}
      >
        <span className="flex">
          <ProgressRing
            progress={r.progress}
            size={depth === 0 ? 24 : 21}
            label={t('Data.Share.Task.Label', { title: task.title, percent: pct(r.progress) })}
          />
        </span>
        <span
          className="min-w-0 flex-1 break-words text-[17px] leading-snug"
          style={{ color: done ? 'var(--share-mute)' : 'var(--share-ink)' }}
        >
          {task.title}
        </span>
        {side && (
          <span
            className="shrink-0 pt-0.5 text-sm tabular-nums"
            style={{ color: 'var(--share-mute)' }}
          >
            {side}
          </span>
        )}
      </div>
      {kids.length > 0 && (
        <ul className="m-0 list-none p-0">
          {kids.map((k) => (
            <Row key={k.id} task={k} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Section({ task }: { task: ShareTask }) {
  const pct = usePercent();
  const r = rollup(task);
  return (
    <section className="mt-8">
      <div className="mb-1 flex items-baseline gap-3">
        <h2 className="m-0 min-w-0 flex-1 break-words font-bold text-[22px] leading-tight">
          {task.title}
        </h2>
        <span
          className="shrink-0 font-semibold text-sm tabular-nums"
          style={{ color: 'var(--share-mute)' }}
        >
          {pct(r.progress)}
        </span>
      </div>
      <div className="mb-2">
        <Bar progress={r.progress} />
      </div>
      <ul className="m-0 list-none p-0">
        {(task.children ?? []).map((k) => (
          <Row key={k.id} task={k} depth={0} />
        ))}
      </ul>
    </section>
  );
}

function Overall({ all }: { all: Rollup }) {
  const t = useDataT();
  const pct = usePercent();
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const done = all.count > 0 && all.progress >= 1;
  const time =
    all.estimate > 0
      ? t('Data.Share.Left.Label', {
          left: formatMinutes(all.remaining, lang),
          total: formatMinutes(all.estimate, lang),
        })
      : '';
  return (
    <div
      className="sticky top-0 z-10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-md"
      style={{ background: 'color-mix(in srgb, var(--share-paper) 85%, transparent)' }}
    >
      <div
        role="progressbar"
        aria-label={t('Data.Share.Overall.Label')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(all.progress * 100)}
        aria-valuetext={[pct(all.progress), time].filter(Boolean).join(', ')}
        className="mx-auto flex max-w-[26rem] flex-col items-center gap-1.5 text-center"
      >
        <span className="font-bold text-[28px] leading-none tabular-nums">{pct(all.progress)}</span>
        <Bar progress={all.progress} thick />
        <span className="text-[13px]" style={{ color: 'var(--share-mute)' }}>
          {done
            ? t('Data.Share.AllDone.Label')
            : [time, t('Data.Share.Count.Label', { done: all.doneCount, count: all.count })]
                .filter(Boolean)
                .join(' · ')}
        </span>
      </div>
    </div>
  );
}

export function ShareList({ view }: ShareListProps) {
  const t = useDataT();
  const { locale } = useLocale();
  const all = rollupAll(view.items);
  const date = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(view.updatedAt));
  // Loose tasks (no children) at the top level gather in one list; entries with children become sections.
  const loose = view.items.filter((i) => !i.children?.length);
  const sections = view.items.filter((i) => i.children?.length);
  return (
    <div
      className="min-h-dvh"
      style={{ ...PAPER, background: 'var(--share-paper)', color: 'var(--share-ink)' }}
    >
      <Overall all={all} />
      <article className="mx-auto max-w-[40rem] px-5 pt-3 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <p className="m-0 text-center text-[13px]" style={{ color: 'var(--share-mute)' }}>
          {t('Data.Share.Updated.Label', { date })}
        </p>
        <h1 className="mt-4 mb-0 break-words font-bold text-[30px] leading-tight">{view.title}</h1>
        {view.note && (
          <p className="mt-2 mb-0 whitespace-pre-line text-[17px] leading-snug">{view.note}</p>
        )}
        {view.items.length === 0 && (
          <p className="mt-10 text-center" style={{ color: 'var(--share-mute)' }}>
            {t('Data.Share.Empty')}
          </p>
        )}
        {loose.length > 0 && (
          <ul className="m-0 mt-6 list-none p-0">
            {loose.map((k) => (
              <Row key={k.id} task={k} depth={0} />
            ))}
          </ul>
        )}
        {sections.map((s) => (
          <Section key={s.id} task={s} />
        ))}
      </article>
    </div>
  );
}
