import { Button, cn } from '@blue-design/ui';
import {
  ChevronRight,
  CircleCheck,
  File,
  Folder,
  GitMerge,
  GitPullRequest,
  List,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';
import { buildTree, type TreeEntry } from './workModel';

// GitHub-like repo view: a file tree on the left, the pull request list on the right.
// Stacks on phones. Sample data only: nothing here talks to GitHub.

type PrState = 'open' | 'merged' | 'closed';

interface Pull {
  number: number;
  title: string;
  author: string;
  state: PrState;
}

const FILES = [
  'README.md',
  'packages/ui/src/Button.tsx',
  'packages/ui/src/index.ts',
  'packages/tokens/src/icons.tsx',
  'packages/tokens/src/firstPaint.ts',
  'apps/demo/src/GithubDemo.tsx',
  'apps/demo/src/router.tsx',
  'apps/site/src/Layout.tsx',
  'CHANGELOG.md',
  'package.json',
];

const PULLS: Pull[] = [
  { number: 42, title: 'Scrollbars thématisées partout', author: 'alex', state: 'merged' },
  { number: 43, title: 'Aperçu de lien Messenger', author: 'claude', state: 'open' },
  { number: 44, title: 'Mode économie sur appareils faibles', author: 'alex', state: 'open' },
  { number: 45, title: 'Ancien thème bleu', author: 'claude', state: 'closed' },
];

const STATE_FILTERS = ['all', 'open', 'merged', 'closed'] as const;
type StateFilter = (typeof STATE_FILTERS)[number];

function TreeNode({
  node,
  depth,
  open,
  onToggle,
}: {
  node: TreeEntry;
  depth: number;
  open: ReadonlySet<string>;
  onToggle: (path: string) => void;
}) {
  const t = useDemosT();
  const isDir = node.children.length > 0;
  const expanded = open.has(node.path);
  return (
    <li role="treeitem" aria-expanded={isDir ? expanded : undefined}>
      <button
        type="button"
        aria-label={isDir ? t('Demo.Github.Tree.Expand.Label', { name: node.name }) : node.name}
        onClick={() => isDir && onToggle(node.path)}
        style={{ paddingLeft: `${depth * 1.1 + 0.5}rem` }}
        className={cn(
          'flex w-full items-center gap-1.5 py-1 pr-2 text-left text-sm hover:bg-current/5',
          !isDir && 'font-mono text-xs',
        )}
      >
        {isDir ? (
          <ChevronRight
            aria-hidden
            className={cn('size-3.5 shrink-0 opacity-70', expanded && 'rotate-90')}
          />
        ) : (
          <span aria-hidden className="w-3.5 shrink-0" />
        )}
        {isDir ? (
          <Folder aria-hidden className="size-4 shrink-0 opacity-80" />
        ) : (
          <File aria-hidden className="size-4 shrink-0 opacity-60" />
        )}
        <span className="min-w-0 truncate">{node.name}</span>
      </button>
      {isDir && expanded && (
        <ul role="group">
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              open={open}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

const FILTER_ICONS = {
  all: List,
  open: GitPullRequest,
  merged: GitMerge,
  closed: CircleCheck,
} as const;

const FILTER_KEYS = {
  all: 'Demo.Github.Filter.All.Action',
  open: 'Demo.Github.Filter.Open.Action',
  merged: 'Demo.Github.Filter.Merged.Action',
  closed: 'Demo.Github.Filter.Closed.Action',
} as const;

const STATE_KEYS = {
  open: 'Demo.Github.State.Open.Label',
  merged: 'Demo.Github.State.Merged.Label',
  closed: 'Demo.Github.State.Closed.Label',
} as const;

export function GithubDemo() {
  const t = useDemosT();
  const tree = useMemo(() => buildTree(FILES), []);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(['packages']));
  const [filter, setFilter] = useState<StateFilter>('all');

  const toggle = (path: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  const pulls = PULLS.filter((p) => filter === 'all' || p.state === filter);

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Demo.Github.Title')}</h1>
        <span className="text-xs opacity-60">{t('Demo.Github.Sample.Label')}</span>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold opacity-80">{t('Demo.Github.Files.Title')}</h2>
          <div
            role="tree"
            aria-label={t('Demo.Github.Files.Title')}
            className="max-h-96 overflow-auto rounded-lg border border-current/10 py-1 [scrollbar-width:thin]"
          >
            <ul role="group" className="m-0 list-none p-0">
              {tree.map((node) => (
                <TreeNode key={node.path} node={node} depth={0} open={open} onToggle={toggle} />
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold opacity-80">{t('Demo.Github.Pulls.Title')}</h2>
          <div
            role="group"
            aria-label={t('Demo.Github.Filter.Label')}
            className="flex flex-wrap gap-1"
          >
            {STATE_FILTERS.map((f) => {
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
          {pulls.length === 0 ? (
            <p className="py-8 text-center opacity-70">{t('Demo.Github.Pulls.Empty')}</p>
          ) : (
            <ul className="divide-y divide-current/10 rounded-lg border border-current/10">
              {pulls.map((pr) => (
                <li key={pr.number} className="flex items-start gap-3 px-3 py-2">
                  <GitPullRequest
                    aria-label={t(STATE_KEYS[pr.state])}
                    className={cn(
                      'mt-0.5 size-4 shrink-0',
                      pr.state === 'open' && 'text-acc',
                      pr.state === 'merged' && 'opacity-70',
                      pr.state === 'closed' && 'opacity-40',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{pr.title}</p>
                    <p className="text-xs opacity-70">
                      #{pr.number} · {t(STATE_KEYS[pr.state])} ·{' '}
                      {t('Demo.Github.Pull.By.Label', { author: pr.author })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
