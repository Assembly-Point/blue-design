import { Button, cn } from '@blue-design/ui';
import { Circle, CircleCheck, CircleDot, List, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';

// Linear-like issue list: status filter, fuzzy-ish search, keyboard-friendly rows.

type Status = 'todo' | 'doing' | 'done';

interface Issue {
  id: string;
  title: string;
  status: Status;
}

const ISSUES: Issue[] = [
  { id: 'APD-101', title: 'Vérifier les tokens du thème sombre', status: 'doing' },
  { id: 'APD-102', title: 'Ajouter les scrollbars thématisées', status: 'todo' },
  { id: 'APD-103', title: 'Corriger le focus du menu contextuel', status: 'done' },
  { id: 'APD-104', title: 'Mode économie sur appareils faibles', status: 'todo' },
  { id: 'APD-105', title: 'Aperçu de lien Messenger', status: 'doing' },
];

const STATUS_ICON: Record<Status, typeof Circle> = {
  todo: Circle,
  doing: CircleDot,
  done: CircleCheck,
};

const FILTERS = ['all', 'todo', 'doing', 'done'] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_ICONS = { all: List, todo: Circle, doing: CircleDot, done: CircleCheck } as const;

const FILTER_KEYS = {
  all: 'Demo.Issues.Filter.All.Action',
  todo: 'Demo.Issues.Filter.Todo.Action',
  doing: 'Demo.Issues.Filter.Doing.Action',
  done: 'Demo.Issues.Filter.Done.Action',
} as const;

const STATUS_KEYS = {
  todo: 'Demo.Issues.Status.Todo.Label',
  doing: 'Demo.Issues.Status.Doing.Label',
  done: 'Demo.Issues.Status.Done.Label',
} as const;

export function IssuesDemo() {
  const t = useDemosT();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ISSUES.filter(
      (issue) =>
        (filter === 'all' || issue.status === filter) &&
        (q === '' || `${issue.id} ${issue.title}`.toLowerCase().includes(q)),
    );
  }, [filter, query]);

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Demo.Issues.Title')}</h1>
        <span className="text-sm opacity-70">{t('Demo.Issues.Count', { count: rows.length })}</span>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-60"
          />
          <input
            type="search"
            aria-label={t('Demo.Issues.Search.Label')}
            placeholder={t('Demo.Issues.Search.Placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-current/20 bg-transparent py-1.5 pr-3 pl-8 text-sm"
          />
        </div>
        <div role="group" className="flex gap-1">
          {FILTERS.map((f) => {
            const FilterIcon = FILTER_ICONS[f];
            return (
              <Button
                key={f}
                variant={filter === f ? 'primary' : 'ghost'}
                icon={<FilterIcon size={14} aria-hidden />}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {t(FILTER_KEYS[f])}
              </Button>
            );
          })}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center opacity-70">{t('Demo.Issues.Empty')}</p>
      ) : (
        <ul className="divide-y divide-current/10 rounded-lg border border-current/10">
          {rows.map((issue) => {
            const Icon = STATUS_ICON[issue.status];
            return (
              <li
                key={issue.id}
                className={cn('flex items-center gap-3 px-3 py-2 hover:bg-current/5')}
              >
                <Icon aria-label={t(STATUS_KEYS[issue.status])} className="size-4 shrink-0" />
                <span className="font-mono text-xs opacity-70">{issue.id}</span>
                <span className="min-w-0 flex-1 truncate">{issue.title}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
