import { Badge, Button, Input } from '@blue-design/ui';
import { Bug, Circle, CircleCheck, CircleDot, List, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { useCommsT } from './catalog.comms';
import {
  advance,
  fieldNameOf,
  filterIssues,
  PEST_ISSUES,
  PEST_STATUSES,
  type PestStatus,
  pestOf,
  sortIssues,
} from './pestIssues';

// Pests and diseases tracker: a sighting is a ticket with a severity, a field and a status.
// Pressing the status icon moves the ticket one step: reported, treating, resolved.

const STATUS_ICON = { reported: Circle, treating: CircleDot, resolved: CircleCheck } as const;

const FILTER_ICONS = {
  all: List,
  reported: Circle,
  treating: CircleDot,
  resolved: CircleCheck,
} as const;

const FILTER_KEYS = {
  all: 'Demo.Pests.Filter.All.Action',
  reported: 'Demo.Pests.Filter.Reported.Action',
  treating: 'Demo.Pests.Filter.Treating.Action',
  resolved: 'Demo.Pests.Filter.Resolved.Action',
} as const;

const STATUS_KEYS = {
  reported: 'Demo.Pests.Status.Reported.Label',
  treating: 'Demo.Pests.Status.Treating.Label',
  resolved: 'Demo.Pests.Status.Resolved.Label',
} as const;

const SEVERITY_KEYS = {
  high: 'Demo.Pests.Severity.High.Label',
  medium: 'Demo.Pests.Severity.Medium.Label',
  low: 'Demo.Pests.Severity.Low.Label',
} as const;

const SEVERITY_TONE = { high: 'bad', medium: 'warn', low: 'neutral' } as const;

export function IssuesDemo() {
  const t = useCommsT();
  const lang = useLang();
  const [statuses, setStatuses] = useState<Record<string, PestStatus>>({});
  const [filter, setFilter] = useState<PestStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const issues = useMemo(
    () => sortIssues(PEST_ISSUES.map((i) => ({ ...i, status: statuses[i.id] ?? i.status }))),
    [statuses],
  );
  const rows = useMemo(
    () => filterIssues(issues, filter, query, lang),
    [issues, filter, query, lang],
  );

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="m-0 text-xl font-semibold">{t('Demo.Pests.Title')}</h1>
        <span className="text-sm text-mute" role="status">
          {t('Demo.Pests.Count', { count: rows.length })}
        </span>
      </header>

      <div className="flex flex-wrap items-end gap-2">
        <Ds name="Input" className="min-w-0 flex-1">
          <Input
            type="search"
            label={t('Demo.Pests.Search.Label')}
            placeholder={t('Demo.Pests.Search.Placeholder')}
            icon={<Search aria-hidden className="size-4" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Ds>
        <Ds name="Button">
          <div
            role="group"
            aria-label={t('Demo.Pests.Filter.Label')}
            className="flex flex-wrap gap-1"
          >
            {(['all', ...PEST_STATUSES] as const).map((f) => {
              const FilterIcon = FILTER_ICONS[f];
              return (
                <Button
                  key={f}
                  variant={filter === f ? 'primary' : 'ghost'}
                  icon={<FilterIcon aria-hidden className="size-4" />}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {t(FILTER_KEYS[f])}
                </Button>
              );
            })}
          </div>
        </Ds>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-mute">{t('Demo.Pests.Empty')}</p>
      ) : (
        <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-blue-design border border-line p-0">
          {rows.map((issue) => {
            const pest = pestOf(issue);
            const Icon = STATUS_ICON[issue.status];
            const next = advance(issue.status);
            const done = issue.status === 'resolved';
            return (
              <li key={issue.id} className="flex items-start gap-3 px-3 py-2 hover:bg-acc/10">
                <Button
                  variant="ghost"
                  className="mt-0.5 shrink-0 px-1.5"
                  disabled={done}
                  aria-label={
                    done
                      ? t('Demo.Pests.Done.Label', { id: issue.id })
                      : t('Demo.Pests.Advance.Action', {
                          id: issue.id,
                          status: t(STATUS_KEYS[next]),
                        })
                  }
                  icon={<Icon aria-hidden className={done ? 'size-4 text-ok' : 'size-4'} />}
                  onClick={() => setStatuses((prev) => ({ ...prev, [issue.id]: next }))}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <Bug aria-hidden className="size-4 shrink-0 text-mute" />
                    <span className="text-sm font-medium">{pest?.name[lang]}</span>
                    {pest && (
                      <Badge tone={SEVERITY_TONE[pest.severity]}>
                        {t(SEVERITY_KEYS[pest.severity])}
                      </Badge>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-mute">
                    {fieldNameOf(issue)} · {issue.note[lang]}
                  </span>
                  <span className="mt-0.5 block text-xs text-mute">
                    <code className="font-mono">{issue.id}</code> · {t(STATUS_KEYS[issue.status])}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
