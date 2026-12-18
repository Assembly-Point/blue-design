/**
 * History.tsx: the /history page, the timeline of changes with filters, a side-by-side compare
 * and restore of one version.
 *
 * Where it lives: apps/site/src, the /history route. The store is packages/systems/src/history.
 * Problem: a change made by mistake cannot be seen or undone today. The page shows who changed
 * what and when, lets two versions be compared, and puts one back.
 * What it does: timeline newest first, filters for person, type and day range, and the state of
 * those filters and the two compared versions lives in the URL, so a link restores the view.
 * Restoring appends a "restore" entry and announces it with an Undo action.
 * Gotcha: the store is append-only; a restore never rewrites history. While the store is empty the page shows
 * the sample changes to the farm settings (farm/opsData.ts); they are saved only if one is restored.
 */

import { announce } from '@blue-design/feedback';
import {
  currentValue,
  diffVersions,
  filterEntries,
  HISTORY_TYPES,
  type HistoryEntry,
  type HistoryFilter,
  type HistoryType,
  loadHistory,
  newestFirst,
  restoreVersion,
  saveHistory,
} from '@blue-design/systems/history';
import { Button } from '@blue-design/ui';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { GitCompare, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { restoreProfile } from './demo/profileStore';
import { useFarmOpsT } from './farm/catalog.farmOps';
import { farmHistorySeed } from './farm/opsData';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const WHO_DEVICE = 'device';

type Search = Partial<Record<'who' | 'type' | 'from' | 'to' | 'a' | 'b', string>>;

function readSearch(raw: unknown): Search {
  const s = (raw ?? {}) as Record<string, unknown>;
  const pick = (k: keyof Search) =>
    typeof s[k] === 'string' && s[k] ? (s[k] as string) : undefined;
  return {
    who: pick('who'),
    type: pick('type'),
    from: pick('from'),
    to: pick('to'),
    a: pick('a'),
    b: pick('b'),
  };
}

function toFilter(s: Search): HistoryFilter {
  const type = (HISTORY_TYPES as readonly string[]).includes(s.type ?? '')
    ? (s.type as HistoryType)
    : undefined;
  return { who: s.who, type, from: s.from, to: s.to };
}

const TYPE_KEYS = {
  content: 'Site.History.Type.Content',
  restore: 'Site.History.Type.Restore',
  settings: 'Site.History.Type.Settings',
} as const;

/** Stored history, or the farm's sample settings changes while nothing has been recorded. */
const initialList = (): HistoryEntry[] => {
  const stored = loadHistory();
  return stored.length ? stored : farmHistorySeed();
};

export function History() {
  const farm = useFarmOpsT();
  const lang = useLang();
  const t = useSiteT();
  const raw = useRouterState({ select: (s) => s.location.search });
  const navigate = useNavigate();
  const search = readSearch(raw);
  const [list, setList] = useState<HistoryEntry[]>(initialList);

  const setSearch = (patch: Search) =>
    navigate({
      search: (prev: unknown) => ({ ...readSearch(prev), ...patch }) as never,
      replace: true,
    });

  const visible = newestFirst(filterEntries(list, toFilter(search)));
  const who = [...new Set(list.map((e) => e.who))];
  const a = list.find((e) => e.id === search.a);
  const b = list.find((e) => e.id === search.b);
  const rows = a && b ? diffVersions(a.after, b.after) : [];

  const whoLabel = (value: string) => (value === WHO_DEVICE ? t('Site.History.Who.Device') : value);

  function undo(subject: string, value: unknown, who: string) {
    const next = restoreVersion(loadHistory(), subject, value, who);
    if (subject === 'profile') restoreProfile(value);
    saveHistory(next);
    setList(next);
  }

  function restore(entry: HistoryEntry) {
    const previous = currentValue(list, entry.subject);
    const next = restoreVersion(list, entry.subject, entry.after, WHO_DEVICE);
    if (entry.subject === 'profile') restoreProfile(entry.after);
    saveHistory(next);
    setList(next);
    announce({
      level: 'success',
      title: t('Site.History.Restored.Title', { subject: entry.subject }),
      source: 'history',
      action: {
        label: t('Site.History.Undo.Action'),
        icon: 'undo',
        run: () => undo(entry.subject, previous, WHO_DEVICE),
      },
    });
  }

  return (
    <section>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {farm('Site.FarmOps.History.Title')}
      </h1>

      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        aria-label={farm('Site.FarmOps.History.Title')}
      >
        <label className="flex flex-col text-sm">
          {t('Site.History.Filter.Who.Label')}
          <select
            className="rounded-blue-design-sm border border-line bg-panel px-2 py-1 text-fg"
            value={search.who ?? ''}
            onChange={(e) => setSearch({ who: e.target.value || undefined })}
          >
            <option value="">{t('Site.History.Filter.All')}</option>
            {who.map((w) => (
              <option key={w} value={w}>
                {whoLabel(w)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          {t('Site.History.Filter.Type.Label')}
          <select
            className="rounded-blue-design-sm border border-line bg-panel px-2 py-1 text-fg"
            value={search.type ?? ''}
            onChange={(e) => setSearch({ type: e.target.value || undefined })}
          >
            <option value="">{t('Site.History.Filter.All')}</option>
            {HISTORY_TYPES.map((k) => (
              <option key={k} value={k}>
                {t(TYPE_KEYS[k])}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          {t('Site.History.Filter.From.Label')}
          <input
            type="date"
            className="rounded-blue-design-sm border border-line bg-panel px-2 py-1 text-fg"
            value={search.from ?? ''}
            onChange={(e) => setSearch({ from: e.target.value || undefined })}
          />
        </label>
        <label className="flex flex-col text-sm">
          {t('Site.History.Filter.To.Label')}
          <input
            type="date"
            className="rounded-blue-design-sm border border-line bg-panel px-2 py-1 text-fg"
            value={search.to ?? ''}
            onChange={(e) => setSearch({ to: e.target.value || undefined })}
          />
        </label>
      </form>

      {visible.length === 0 ? (
        <p className="mt-6 text-mute">{farm('Site.FarmOps.History.Empty')}</p>
      ) : (
        <ol className="mt-6 space-y-2">
          {visible.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center gap-2 rounded-blue-design-sm border border-line p-3"
            >
              <time className="text-sm" dateTime={new Date(entry.at).toISOString()}>
                {new Date(entry.at).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </time>
              <span className="text-sm">{whoLabel(entry.who)}</span>
              <span className="text-sm">{t(TYPE_KEYS[entry.type])}</span>
              <code className="text-sm">{entry.subject}</code>
              <span className="ml-auto flex gap-2">
                <Button
                  variant="ghost"
                  icon={<GitCompare size={14} aria-hidden />}
                  onClick={() => setSearch(a ? { b: entry.id } : { a: entry.id })}
                >
                  {t('Site.History.Compare.Action')}
                </Button>
                <Button
                  variant="ghost"
                  icon={<RotateCcw size={14} aria-hidden />}
                  onClick={() => restore(entry)}
                >
                  {t('Site.History.Restore.Action')}
                </Button>
              </span>
            </li>
          ))}
        </ol>
      )}

      {(a || b) && (
        <section className="mt-8" aria-label={t('Site.History.Compare.Title')}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t('Site.History.Compare.Title')}</h2>
            <Button
              variant="ghost"
              icon={<X size={14} aria-hidden />}
              onClick={() => setSearch({ a: undefined, b: undefined })}
            >
              {t('Site.History.Compare.Clear.Action')}
            </Button>
          </div>
          {a && b ? (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left">{t('Site.History.Compare.Field')}</th>
                  <th className="text-left">{t('Site.History.Compare.Left')}</th>
                  <th className="text-left">{t('Site.History.Compare.Right')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.field} className={r.changed ? 'font-semibold' : undefined}>
                    <td>{r.field}</td>
                    <td className="break-all">{r.left}</td>
                    <td className="break-all">{r.right}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </section>
      )}
    </section>
  );
}
