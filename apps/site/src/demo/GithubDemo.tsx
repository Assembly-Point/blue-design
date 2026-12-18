import { Badge, Button, cn, LineTabs, tabId, tabPanelId } from '@blue-design/ui';
import { GitBranch, GitCommitHorizontal, GitPullRequest, ListFilter } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { useCommsT } from './catalog.comms';
import { BRANCHES, COMMITS, fieldOf, forBranch, PULLS, type PullState } from './plantingLog';
import { RowMap } from './RowMap';

// The planting log (blueberry farm sample data) told as a version history: one branch per field, a commit per planting,
// a pull request for the big changes, and a row map for the diff. Sample data only.

type Tab = 'commits' | 'pulls';
type PickedKind = { kind: 'commit'; id: string } | { kind: 'pull'; id: number } | null;

const FILTERS = ['all', 'open', 'merged', 'closed'] as const;
const FILTER_KEYS = {
  all: 'Demo.Planting.Filter.All.Action',
  open: 'Demo.Planting.Filter.Open.Action',
  merged: 'Demo.Planting.Filter.Merged.Action',
  closed: 'Demo.Planting.Filter.Closed.Action',
} as const;

const STATE_KEYS = {
  open: 'Demo.Planting.State.Open.Label',
  merged: 'Demo.Planting.State.Merged.Label',
  closed: 'Demo.Planting.State.Closed.Label',
} as const;

const STATE_TONE = { open: 'accent', merged: 'ok', closed: 'neutral' } as const;

const rowButton =
  'flex w-full items-start gap-3 whitespace-normal border-0 bg-transparent px-3 py-2 text-left text-fg hover:bg-acc/10';

export function GithubDemo() {
  const t = useCommsT();
  const lang = useLang();
  const [branch, setBranch] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('pulls');
  const [filter, setFilter] = useState<'all' | PullState>('all');
  const [picked, setPicked] = useState<PickedKind>({ kind: 'pull', id: 31 });

  const commits = forBranch(COMMITS, branch);
  const pulls = forBranch(PULLS, branch).filter((p) => filter === 'all' || p.state === filter);

  const shown =
    picked?.kind === 'commit'
      ? COMMITS.find((c) => c.sha === picked.id)
      : picked?.kind === 'pull'
        ? PULLS.find((p) => p.number === picked.id)
        : undefined;
  const shownField = shown ? fieldOf(shown.fieldId) : undefined;

  const pickTab = (id: string) => {
    setTab(id as Tab);
    setPicked(null);
  };

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="m-0 text-xl font-semibold">{t('Demo.Planting.Title')}</h1>
        <span className="text-xs text-mute">{t('Demo.Planting.Sample.Label')}</span>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)]">
        <div className="flex flex-col gap-2">
          <h2 className="m-0 text-sm font-semibold text-mute">
            {t('Demo.Planting.Branches.Title')}
          </h2>
          <ul className="m-0 max-h-44 list-none divide-y divide-line overflow-y-auto rounded-blue-design border border-line p-0 md:max-h-none">
            <li>
              <button
                type="button"
                aria-current={branch === null ? 'true' : undefined}
                onClick={() => setBranch(null)}
                className={cn(rowButton, 'items-center', branch === null && 'bg-acc/15')}
              >
                <GitBranch aria-hidden className="size-4 shrink-0 text-mute" />
                <span className="text-sm">{t('Demo.Planting.Branches.All.Action')}</span>
              </button>
            </li>
            {BRANCHES.map((b) => (
              <li key={b.name}>
                <button
                  type="button"
                  aria-current={branch === b.name ? 'true' : undefined}
                  onClick={() => setBranch(b.name)}
                  className={cn(rowButton, branch === b.name && 'bg-acc/15')}
                >
                  <GitBranch aria-hidden className="mt-0.5 size-4 shrink-0 text-mute" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-xs">{b.name}</span>
                    <span className="block text-xs text-mute">
                      {t('Demo.Planting.Branches.Bushes.Label', { count: b.field.bushes })}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <Ds name="LineTabs">
            <LineTabs
              label={t('Demo.Planting.Tabs.Label')}
              value={tab}
              onChange={pickTab}
              tabs={[
                {
                  id: 'pulls',
                  label: t('Demo.Planting.Tabs.Pulls.Label'),
                  icon: <GitPullRequest aria-hidden className="size-4" />,
                },
                {
                  id: 'commits',
                  label: t('Demo.Planting.Tabs.Commits.Label'),
                  icon: <GitCommitHorizontal aria-hidden className="size-4" />,
                },
              ]}
            />
          </Ds>

          <div
            role="tabpanel"
            id={tabPanelId(tab)}
            aria-labelledby={tabId(tab)}
            className="flex flex-col gap-2"
          >
            {tab === 'pulls' ? (
              <>
                <Ds name="Button">
                  <div
                    role="group"
                    aria-label={t('Demo.Planting.Filter.Label')}
                    className="flex flex-wrap gap-1"
                  >
                    {FILTERS.map((f) => (
                      <Button
                        key={f}
                        variant={filter === f ? 'primary' : 'ghost'}
                        icon={<ListFilter aria-hidden className="size-4" />}
                        aria-pressed={filter === f}
                        onClick={() => setFilter(f)}
                      >
                        {t(FILTER_KEYS[f])}
                      </Button>
                    ))}
                  </div>
                </Ds>
                {pulls.length === 0 ? (
                  <p className="py-6 text-center text-mute">{t('Demo.Planting.Pulls.Empty')}</p>
                ) : (
                  <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-blue-design border border-line p-0">
                    {pulls.map((pr) => (
                      <li key={pr.number}>
                        <button
                          type="button"
                          aria-current={
                            picked?.kind === 'pull' && picked.id === pr.number ? 'true' : undefined
                          }
                          onClick={() => setPicked({ kind: 'pull', id: pr.number })}
                          className={cn(
                            rowButton,
                            picked?.kind === 'pull' && picked.id === pr.number && 'bg-acc/15',
                          )}
                        >
                          <GitPullRequest
                            aria-hidden
                            className={cn(
                              'mt-0.5 size-4 shrink-0',
                              pr.state === 'open' ? 'text-acc' : 'text-mute',
                            )}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm">{pr.title[lang]}</span>
                            <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mute">
                              #{pr.number}
                              <Badge tone={STATE_TONE[pr.state]}>{t(STATE_KEYS[pr.state])}</Badge>
                              {t('Demo.Planting.Pull.By.Label', { author: pr.author })}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : commits.length === 0 ? (
              <p className="py-6 text-center text-mute">{t('Demo.Planting.Commits.Empty')}</p>
            ) : (
              <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-blue-design border border-line p-0">
                {commits.map((c) => (
                  <li key={c.sha}>
                    <button
                      type="button"
                      aria-current={
                        picked?.kind === 'commit' && picked.id === c.sha ? 'true' : undefined
                      }
                      onClick={() => setPicked({ kind: 'commit', id: c.sha })}
                      className={cn(
                        rowButton,
                        picked?.kind === 'commit' && picked.id === c.sha && 'bg-acc/15',
                      )}
                    >
                      <GitCommitHorizontal
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-mute"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm">{c.message[lang]}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mute">
                          <code className="font-mono">{c.sha}</code>
                          {c.author} · {c.date}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-2 rounded-blue-design border border-line bg-panel p-3">
            <h2 className="m-0 text-sm font-semibold">{t('Demo.Planting.Diff.Title')}</h2>
            {shown && shownField ? (
              <RowMap change={shown.change} field={shownField.name} />
            ) : (
              <p className="m-0 text-sm text-mute">{t('Demo.Planting.Diff.Empty')}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
