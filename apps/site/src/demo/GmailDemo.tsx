import { Button, cn } from '@blue-design/ui';
import { ArrowLeft, Mail, MailOpen, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';
import { filterThreads, type MailThread } from './workModel';

// Gmail-like inbox: thread list with search, and a reading pane for the selected mail.
// Stacks on phones: the list shows first, the reader replaces it when a mail is picked.
// Sample data only: nothing here reads or sends real mail.

const THREADS: MailThread[] = [
  {
    id: 'm1',
    from: 'Léa Tremblay',
    subject: 'Réunion de mercredi',
    body: 'Bonjour, on se voit à 10 h pour revoir les maquettes du fil de discussion.',
    date: '2026-12-17',
    unread: true,
  },
  {
    id: 'm2',
    from: 'Marc Gagnon',
    subject: 'Facture de décembre',
    body: 'Voici la facture de décembre. Le paiement est attendu avant la fin de semaine.',
    date: '2026-12-16',
    unread: true,
  },
  {
    id: 'm3',
    from: 'Hexalt',
    subject: 'Nouvelle version disponible',
    body: 'La version 2.4 inclut le mode économie et les nouvelles barres de défilement.',
    date: '2026-12-15',
    unread: false,
  },
  {
    id: 'm4',
    from: 'Sofia Chen',
    subject: 'Vacances de Noël',
    body: 'Je serai absente du 24 au 2 janvier. Les tickets urgents vont à Marc.',
    date: '2026-12-10',
    unread: false,
  },
];

export function GmailDemo() {
  const t = useDemosT();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const threads = useMemo(() => filterThreads(THREADS, query), [query]);
  const current = THREADS.find((m) => m.id === selected) ?? null;

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Demo.Gmail.Title')}</h1>
        <span className="text-xs opacity-60">
          {t('Demo.Gmail.Sample.Label')} ·{' '}
          {t('Demo.Gmail.Threads.Count', { count: threads.length })}
        </span>
      </header>

      <div className="grid min-h-80 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className={cn('flex flex-col gap-2', current && 'hidden md:flex')}>
          <div className="relative">
            <Search
              aria-hidden
              className="absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-60"
            />
            <input
              type="search"
              aria-label={t('Demo.Gmail.Search.Label')}
              placeholder={t('Demo.Gmail.Search.Placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-md border border-current/20 bg-transparent py-1.5 pr-3 pl-8 text-sm"
            />
          </div>
          {threads.length === 0 ? (
            <p className="py-8 text-center opacity-70">{t('Demo.Gmail.Threads.Empty')}</p>
          ) : (
            <ul
              aria-label={t('Demo.Gmail.Inbox.Label')}
              className="divide-y divide-current/10 overflow-hidden rounded-lg border border-current/10"
            >
              {threads.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    aria-current={m.id === selected ? 'true' : undefined}
                    onClick={() => setSelected(m.id)}
                    className={cn(
                      'flex w-full items-start gap-3 px-3 py-2 text-left hover:bg-current/5',
                      m.id === selected && 'bg-current/10',
                    )}
                  >
                    {m.unread ? (
                      <Mail
                        aria-label={t('Demo.Gmail.Thread.Unread.Label')}
                        className="mt-0.5 size-4 shrink-0"
                      />
                    ) : (
                      <MailOpen aria-hidden className="mt-0.5 size-4 shrink-0 opacity-50" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate text-sm', m.unread && 'font-semibold')}>
                        {m.from}
                      </span>
                      <span className="block truncate text-sm opacity-80">{m.subject}</span>
                    </span>
                    <span className="shrink-0 text-xs opacity-60">{m.date.slice(5)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <article
          className={cn(
            'flex flex-col gap-3 rounded-lg border border-current/10 p-4',
            !current && 'hidden md:flex',
          )}
        >
          {current ? (
            <>
              <Button
                variant="ghost"
                className="self-start md:hidden"
                icon={<ArrowLeft aria-hidden className="size-4" />}
                onClick={() => setSelected(null)}
              >
                {t('Demo.Gmail.Reader.Back.Action')}
              </Button>
              <h2 className="text-lg font-semibold">{current.subject}</h2>
              <p className="text-sm opacity-70">
                {t('Demo.Gmail.Reader.From.Label', { author: current.from })} · {current.date}
              </p>
              <p className="leading-relaxed">{current.body}</p>
            </>
          ) : (
            <p className="m-auto text-center opacity-70">{t('Demo.Gmail.Reader.Empty')}</p>
          )}
        </article>
      </div>
    </section>
  );
}
