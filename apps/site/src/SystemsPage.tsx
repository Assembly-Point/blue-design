/**
 * SystemsPage.tsx: the /systems page, the full task tree of APDS with a progress bar at every level.
 *
 * Where it lives: apps/site/src, the /systems route. The tree is the `c` (children) field of site/roadmap.json.
 * Problem: "how far along is the whole system?" needs an answer that adds up. A flat list hides
 * which parts are blocked, and a single percentage hides the detail.
 * What it does: shows the tasks as a nested tree you can expand and collapse, with a bar per task
 * and an overall figure. SystemsProgress counts only the leaves, so the bars always add up.
 * Gotcha: a parent is never counted itself, only its leaves. Giving a parent a status does not change
 * the progress, and a parent with no children shows nothing to count.
 */
import { Button } from '@apds/ui';
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { usePagesT } from './catalog.pages';
import { type RoadmapItem, type RoadmapStatus, useRoadmap } from './data';
import { useSiteT } from './i18n';

/** A task. A leaf has a status; a parent is the sum of its children. Lives in site/roadmap.json as `c`. */
interface Task {
  t: string;
  s?: RoadmapStatus;
  c?: Task[];
}
type Item = RoadmapItem & { c?: Task[] };

const GROUPS = ['Systems', 'App shell'];
/** Display names of GROUPS: the group ids stay as data, only the heading is translated. */
const GROUP_TITLE: Record<
  string,
  'Site.Systems.Group.Systems.Title' | 'Site.Systems.Group.Shell.Title'
> = {
  Systems: 'Site.Systems.Group.Systems.Title',
  'App shell': 'Site.Systems.Group.Shell.Title',
};
const COLOR = {
  done: 'text-ok',
  doing: 'text-acc',
  next: 'text-warn',
  later: 'text-mute',
} as const;
const FILL = { done: 'bg-ok', doing: 'bg-acc' } as const;

interface Counts {
  total: number;
  done: number;
  doing: number;
}

/** Leaf counts only: a parent is never counted itself, so the bars always add up. */
function count(t: Task, fallback: RoadmapStatus): Counts {
  if (!t.c?.length) {
    const s = t.s ?? fallback;
    return { total: 1, done: s === 'done' ? 1 : 0, doing: s === 'doing' ? 1 : 0 };
  }
  return t.c.reduce<Counts>(
    (a, c) => {
      const n = count(c, fallback);
      return { total: a.total + n.total, done: a.done + n.done, doing: a.doing + n.doing };
    },
    { total: 0, done: 0, doing: 0 },
  );
}

const pct = (n: Counts) => (n.total ? Math.round(((n.done + n.doing / 2) / n.total) * 100) : 0);

function statusOf(n: Counts, roadmap: RoadmapStatus): RoadmapStatus {
  if (n.total > 0 && n.done === n.total) return 'done';
  if (n.done + n.doing > 0) return 'doing';
  return roadmap === 'done' || roadmap === 'doing' ? 'next' : roadmap;
}

function Bar({ n, label }: { n: Counts; label: string }) {
  const w = (x: number) => `${n.total ? (x / n.total) * 100 : 0}%`;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct(n)}
      aria-valuetext={`${n.done} done, ${n.doing} in progress, of ${n.total}`}
      className="flex h-2 min-w-20 flex-1 overflow-hidden rounded-full bg-line"
    >
      <div className={`${FILL.done} transition-[width]`} style={{ width: w(n.done) }} />
      <div
        className={`${FILL.doing} opacity-70 transition-[width]`}
        style={{ width: w(n.doing) }}
      />
    </div>
  );
}

function Row({
  task,
  id,
  depth,
  fallback,
  open,
  toggle,
}: {
  task: Task;
  id: string;
  depth: number;
  fallback: RoadmapStatus;
  open: Set<string>;
  toggle: (id: string) => void;
}) {
  const n = count(task, fallback);
  const pad = { paddingLeft: `${depth * 1.25}rem` };
  if (!task.c?.length) {
    const s = task.s ?? fallback;
    return (
      <li
        className="flex items-start gap-2.5 border-b border-line/60 py-2 pr-1 text-sm"
        style={pad}
      >
        <span className="w-4 shrink-0" />
        <span className={`mt-px w-14 shrink-0 text-xs ${COLOR[s]}`}>{s}</span>
        <span className="min-w-0 flex-1">{task.t}</span>
      </li>
    );
  }
  const isOpen = open.has(id);
  return (
    <li className="border-b border-line/60">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => toggle(id)}
        style={pad}
        className="flex w-full cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1.5 border-0 bg-transparent py-2.5 pr-1 text-left text-inherit hover:bg-panel"
      >
        <ChevronRight
          aria-hidden
          className={`size-4 shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`}
        />
        <span className={`min-w-0 flex-1 basis-48 ${depth === 0 ? 'font-medium' : 'text-sm'}`}>
          {task.t}
        </span>
        <span className="flex basis-full items-center gap-2.5 pl-[1.625rem] sm:basis-64 sm:pl-0">
          <Bar n={n} label={task.t} />
          <span className="w-9 shrink-0 text-right text-xs tabular-nums text-mute">{pct(n)}%</span>
          <span className="w-12 shrink-0 text-right text-xs tabular-nums text-mute">
            {n.done}/{n.total}
          </span>
        </span>
      </button>
      {isOpen && (
        <ul className="m-0 list-none p-0">
          {task.c.map((c, i) => (
            <Row
              key={c.t}
              task={c}
              id={`${id}.${i}`}
              depth={depth + 1}
              fallback={fallback}
              open={open}
              toggle={toggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

const asTask = (i: Item): Task => ({ t: i.t, s: i.s, c: i.c });

function initialOpen(): Set<string> {
  const v = new URLSearchParams(window.location.search).get('open');
  return new Set(v ? v.split(',') : []);
}

export function SystemsProgress() {
  const t = usePagesT();
  const site = useSiteT();
  const { data, isPending, isError } = useRoadmap();
  const [open, setOpen] = useState(initialOpen);

  const commit = useCallback((next: Set<string>) => {
    setOpen(next);
    const url = new URL(window.location.href);
    if (next.size) url.searchParams.set('open', [...next].join(','));
    else url.searchParams.delete('open');
    window.history.replaceState(window.history.state, '', url);
  }, []);
  const toggle = (id: string) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    commit(next);
  };

  const groups = useMemo(
    () =>
      GROUPS.map((g) => {
        const items = ((data?.items ?? []) as Item[]).filter((i) => i.g === g);
        const tops = items.map((i) => ({ i, task: asTask(i) }));
        const total = tops.reduce<Counts>(
          (a, { task, i }) => {
            const n = count(task, i.s);
            return { total: a.total + n.total, done: a.done + n.done, doing: a.doing + n.doing };
          },
          { total: 0, done: 0, doing: 0 },
        );
        return { g, tops, total };
      }),
    [data],
  );
  const all = groups.reduce<Counts>(
    (a, { total: n }) => ({
      total: a.total + n.total,
      done: a.done + n.done,
      doing: a.doing + n.doing,
    }),
    { total: 0, done: 0, doing: 0 },
  );

  const parentIds = () => {
    const ids: string[] = [];
    const walk = (t: Task, id: string) => {
      if (!t.c?.length) return;
      ids.push(id);
      for (const [k, c] of t.c.entries()) walk(c, `${id}.${k}`);
    };
    for (const { g, tops } of groups)
      for (const [k, { task }] of tops.entries()) walk(task, `${g}.${k}`);
    return ids;
  };

  if (isPending) return <p className="text-mute">{site('Site.State.Loading')}</p>;
  if (isError || !data) return <p className="text-bad">{t('Site.Systems.Load.Error')}</p>;

  return (
    <>
      <div className="mb-6 rounded-apds border border-line bg-panel p-4">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <strong className="text-lg">{t('Site.Systems.Overall.Title', { pct: pct(all) })}</strong>
          <span className="text-sm text-mute">
            {t('Site.Systems.Counts.Description', {
              done: all.done,
              doing: all.doing,
              todo: all.total - all.done - all.doing,
            })}
          </span>
        </div>
        <Bar n={all} label={t('Site.Systems.Progress.Label')} />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            icon={<ChevronsUpDown className="size-4" />}
            onClick={() => commit(new Set(parentIds()))}
          >
            {t('Site.Systems.ExpandAll.Action')}
          </Button>
          <Button icon={<ChevronsDownUp className="size-4" />} onClick={() => commit(new Set())}>
            {t('Site.Systems.CollapseAll.Action')}
          </Button>
        </div>
      </div>
      {groups.map(({ g, tops, total }) => {
        const title = t(GROUP_TITLE[g] ?? 'Site.Systems.Group.Systems.Title');
        return (
          <section key={g} className="mb-8">
            <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h2 className="m-0 text-xl font-semibold">{title}</h2>
              <span className="flex min-w-48 flex-1 basis-64 items-center gap-2.5">
                <Bar n={total} label={t('Site.Systems.Group.Progress.Label', { group: title })} />
                <span className="w-9 shrink-0 text-right text-xs tabular-nums text-mute">
                  {pct(total)}%
                </span>
                <span className="w-12 shrink-0 text-right text-xs tabular-nums text-mute">
                  {total.done}/{total.total}
                </span>
              </span>
            </div>
            <ul className="m-0 list-none p-0">
              {tops.map(({ i, task }, k) => (
                <Row
                  key={i.t}
                  task={{ ...task, s: statusOf(count(task, i.s), i.s) }}
                  id={`${g}.${k}`}
                  depth={0}
                  fallback={i.s}
                  open={open}
                  toggle={toggle}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

export function Systems() {
  const t = usePagesT();
  const site = useSiteT();
  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        {site('Site.Page.Systems.Title')}
      </h1>
      <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">
        {t('Site.Systems.Description')}
      </p>
      <SystemsProgress />
    </>
  );
}
