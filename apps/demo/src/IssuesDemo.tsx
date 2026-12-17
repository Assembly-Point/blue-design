/**
 * IssuesDemo.tsx: a small ticket list that proves the list pattern works in French and English.
 *
 * Where it lives: apps/demo/src, one section of the Showcase page.
 * Problem: most apps end up with a list you can filter, search and step through with the keyboard.
 * Getting it right (labels, plural counts, empty state) in two languages is the thing that breaks.
 * What it does: filters tickets by status (all, todo, doing, done), searches them, and shows a count
 * and an empty message. Every string goes through defineMessages, so the French and English text
 * are checked together.
 * Gotcha: the default language is French (the product's first language), so add the English
 * string in the same defineMessages call or the English page will show a missing key.
 */
import { createI18n, defineMessages } from '@apds/i18n';
import { Button, cn } from '@apds/ui';
import { Circle, CircleCheck, CircleDot, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

// Linear-like issue list: status filter, fuzzy-ish search, keyboard-friendly rows.

const messages = defineMessages(
  {
    title: 'Tickets',
    search: 'Rechercher un ticket',
    all: 'Tous',
    todo: 'À faire',
    doing: 'En cours',
    done: 'Terminé',
    empty: 'Aucun ticket ne correspond.',
    count: '{count} tickets',
  },
  {
    title: 'Issues',
    search: 'Search an issue',
    all: 'All',
    todo: 'Todo',
    doing: 'In progress',
    done: 'Done',
    empty: 'No issue matches.',
    count: '{count} issues',
  },
);

const { useT } = createI18n(messages);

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

export function IssuesDemo() {
  const t = useT();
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
        <h1 className="text-xl font-semibold">{t('title')}</h1>
        <span className="text-sm opacity-70">{t('count', { count: rows.length })}</span>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-60"
          />
          <input
            type="search"
            aria-label={t('search')}
            placeholder={t('search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-current/20 bg-transparent py-1.5 pr-3 pl-8 text-sm"
          />
        </div>
        <div role="group" className="flex gap-1">
          {FILTERS.map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'primary' : 'ghost'}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {t(f)}
            </Button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center opacity-70">{t('empty')}</p>
      ) : (
        <ul className="divide-y divide-current/10 rounded-lg border border-current/10">
          {rows.map((issue) => {
            const Icon = STATUS_ICON[issue.status];
            return (
              <li
                key={issue.id}
                className={cn('flex items-center gap-3 px-3 py-2 hover:bg-current/5')}
              >
                <Icon aria-label={t(issue.status)} className="size-4 shrink-0" />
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
