/**
 * DocLive.tsx: the live examples drawn next to the code snippets of the handbook topics.
 *
 * Where it lives: apps/site/src, used by DocTopicPage.tsx. The ids come from LiveId in docTopics.types.ts.
 * Problem: a handbook that only shows code asks the reader to believe it. These examples run the same
 * components the snippets import, on the real farm data, so the page proves what it says.
 * What it does: DocLive picks the example by id. Each real component sits in a <Ds> frame, so the design
 * lens names it. The offline example keeps its crates through registerKey, like the code beside it.
 * Gotcha: examples are small on purpose (one idea each) and use only tokens for colour.
 */

import { registerKey } from '@blue-design/core/storage';
import { type BoardItem, type Column, DataTable, Kanban } from '@blue-design/data';
import { useTheme } from '@blue-design/tokens';
import { Badge, Button, Dialog, Switch } from '@blue-design/ui';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  type LucideIcon,
  Scissors,
  Sprout,
  Sunrise,
  Sunset,
  Trash2,
  Triangle,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useHandbookT } from './catalog.handbook';
import type { LiveId } from './docTopics.types';
import { L, PIES, type PieRecipe, TASKS, VARIETIES } from './farm/domain';
import { Ds } from './farm/xray';
import { useLang } from './useLang';

function BerryShapes() {
  const t = useHandbookT();
  const bluecrop = VARIETIES.find((v) => v.id === 'bluecrop');
  const cell =
    'flex min-w-[8.5rem] flex-1 flex-col items-center gap-2.5 rounded-blue-design border border-line bg-panel px-3 py-4 text-center text-xs text-mute';
  return (
    <div className="flex flex-wrap gap-2.5">
      <div className={cell}>
        <span className="size-7 rounded-full bg-acc" aria-hidden />
        {t('Site.Handbook.Shapes.Circle.Label')}
      </div>
      <div className={cell}>
        <span className="size-7 rounded-md border border-line bg-bg" aria-hidden />
        {t('Site.Handbook.Shapes.Square.Label')}
      </div>
      <div className={cell}>
        <Triangle className="size-7 text-warn" aria-hidden />
        {t('Site.Handbook.Shapes.Triangle.Label')}
      </div>
      <div className={cell}>
        <Sprout className="size-7 text-ok" aria-hidden />
        {t('Site.Handbook.Shapes.Icon.Label')}
      </div>
      <div className={cell}>
        <span className="text-sm font-semibold text-fg">{bluecrop?.name}</span>
        {t('Site.Handbook.Shapes.Text.Label')}
      </div>
    </div>
  );
}

function PieTable() {
  const t = useHandbookT();
  const lang = useLang();
  const columns = useMemo<Column<PieRecipe>[]>(
    () => [
      {
        id: 'name',
        header: t('Site.Handbook.Pie.Name.Label'),
        accessor: (p) => L(p.name, lang),
        sortable: true,
      },
      {
        id: 'berries',
        header: t('Site.Handbook.Pie.Berries.Label'),
        accessor: (p) => p.berriesG,
        type: 'number',
        sortable: true,
        width: 110,
      },
      {
        id: 'price',
        header: t('Site.Handbook.Pie.Price.Label'),
        accessor: (p) => p.priceCad,
        type: 'number',
        sortable: true,
        width: 100,
      },
    ],
    [t, lang],
  );
  return (
    <Ds name="DataTable">
      <DataTable
        id="handbook-pies"
        rows={PIES}
        columns={columns}
        rowId={(p) => p.id}
        height={260}
        urlSync={false}
        emptyText={t('Site.Handbook.Pie.Empty.Label')}
      />
    </Ds>
  );
}

function HarvestDialog() {
  const t = useHandbookT();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Ds name="Dialog">
        <Button variant="primary" icon={<Scissors aria-hidden />} onClick={() => setOpen(true)}>
          {t('Site.Handbook.Harvest.Open.Action')}
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title={t('Site.Handbook.Harvest.Title')}
          footer={
            <>
              <Button variant="ghost" icon={<X aria-hidden />} onClick={() => setOpen(false)}>
                {t('Site.Handbook.Harvest.Cancel.Action')}
              </Button>
              <Button
                variant="primary"
                icon={<Scissors aria-hidden />}
                onClick={() => {
                  setDone(true);
                  setOpen(false);
                }}
              >
                {t('Site.Handbook.Harvest.Confirm.Action')}
              </Button>
            </>
          }
        >
          {t('Site.Handbook.Harvest.Body')}
        </Dialog>
      </Ds>
      <p role="status" className="m-0 text-sm text-mute">
        {done ? t('Site.Handbook.Harvest.Done.Label') : ''}
      </p>
    </div>
  );
}

const RIPE = [
  { token: '--ap-ok', key: 'Site.Handbook.Tokens.Ok.Label' },
  { token: '--ap-warn', key: 'Site.Handbook.Tokens.Warn.Label' },
  { token: '--ap-danger', key: 'Site.Handbook.Tokens.Danger.Label' },
  { token: '--ap-accent', key: 'Site.Handbook.Tokens.Accent.Label' },
] as const;

function RipeTokens() {
  const t = useHandbookT();
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-2.5 p-0">
      {RIPE.map((r) => (
        <li
          key={r.token}
          className="flex items-center gap-2.5 rounded-blue-design border border-line bg-panel p-3"
        >
          <span
            aria-hidden
            className="size-8 shrink-0 rounded-full border border-line"
            style={{ background: `var(${r.token})` }}
          />
          <span className="min-w-0 text-sm">
            <span className="block font-semibold">{t(r.key)}</span>
            <code className="text-xs text-mute">{r.token}</code>
          </span>
        </li>
      ))}
    </ul>
  );
}

function DawnDusk() {
  const t = useHandbookT();
  const { resolvedMode, setMode } = useTheme();
  const now = t(
    resolvedMode === 'light' ? 'Site.Handbook.Theme.Light.Label' : 'Site.Handbook.Theme.Dark.Label',
  );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Ds name="Button">
        <div className="flex gap-2">
          <Button
            icon={<Sunrise aria-hidden />}
            pearl={resolvedMode === 'light'}
            onClick={() => setMode('light')}
          >
            {t('Site.Handbook.Theme.Dawn.Action')}
          </Button>
          <Button
            icon={<Sunset aria-hidden />}
            pearl={resolvedMode === 'dark'}
            onClick={() => setMode('dark')}
          >
            {t('Site.Handbook.Theme.Dusk.Action')}
          </Button>
        </div>
      </Ds>
      <span className="text-sm text-mute">{t('Site.Handbook.Theme.Now.Label', { mode: now })}</span>
    </div>
  );
}

interface Crate {
  id: number;
  synced: boolean;
}

/** Declared once, so "export my data" and "delete everything" find the crates with no extra code. */
const crates = registerKey<Crate[]>({
  key: 'apds:site:handbook-crates',
  version: 1,
  label: 'Handbook demo: crates picked',
  fallback: [],
  format: 'json',
});

function OfflinePicking() {
  const t = useHandbookT();
  const [online, setOnline] = useState(true);
  const [list, setList] = useState<Crate[]>(() => crates.get());
  useEffect(() => crates.subscribe((v) => setList(v)), []);
  const pending = list.filter((c) => !c.synced).length;
  const goOnline = (next: boolean) => {
    setOnline(next);
    if (next) crates.update((l) => l.map((c) => ({ ...c, synced: true })));
  };
  const StatusIcon: LucideIcon = online ? Cloud : CloudOff;
  return (
    <div className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Ds name="Switch">
          <span className="inline-flex min-h-11 items-center gap-2 text-sm">
            <Switch
              checked={online}
              onChange={goOnline}
              label={t('Site.Handbook.Offline.Network.Label')}
            />
            {t('Site.Handbook.Offline.Network.Label')}
          </span>
        </Ds>
        <Button
          icon={<Sprout aria-hidden />}
          variant="primary"
          onClick={() => crates.update((l) => [...l, { id: l.length + 1, synced: online }])}
        >
          {t('Site.Handbook.Offline.Pick.Action')}
        </Button>
        <Button
          variant="ghost"
          icon={<Trash2 aria-hidden />}
          disabled={list.length === 0}
          onClick={() => crates.set([])}
        >
          {t('Site.Handbook.Offline.Reset.Action')}
        </Button>
      </div>
      <p role="status" className="m-0 flex items-center gap-2 text-sm text-mute">
        <StatusIcon className="size-4 shrink-0" aria-hidden />
        {t(online ? 'Site.Handbook.Offline.Online.Status' : 'Site.Handbook.Offline.Offline.Status')}
      </p>
      {list.length === 0 ? (
        <p className="m-0 text-sm text-mute">{t('Site.Handbook.Offline.Empty.Label')}</p>
      ) : (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {list.map((c) => (
            <li key={c.id}>
              <Badge tone={c.synced ? 'ok' : 'warn'}>
                {c.synced ? (
                  <CheckCircle2 className="mr-1 size-3.5" aria-hidden />
                ) : (
                  <CloudOff className="mr-1 size-3.5" aria-hidden />
                )}
                {t('Site.Handbook.Offline.Crate.Label', { n: c.id })}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <p className="m-0 text-xs text-mute">
        {t('Site.Handbook.Offline.Pending.Label', { count: pending })} ·{' '}
        {t('Site.Handbook.Offline.Synced.Label', { count: list.length - pending })}
      </p>
    </div>
  );
}

/** Two tasks on the handbook board, as in the snippet: the dogfooding card starts in Review. */
const BOARD_IDS = ['t9', 't2'] as const;
const START: Record<string, string> = { t9: 'review', t2: 'done' };

function DogKanban() {
  const t = useHandbookT();
  const lang = useLang();
  const [where, setWhere] = useState<Record<string, string>>(START);
  const columns = [
    { id: 'review', title: t('Site.Handbook.Board.Review.Title') },
    { id: 'done', title: t('Site.Handbook.Board.Done.Title') },
  ];
  const items: BoardItem[] = BOARD_IDS.flatMap((id) => {
    const task = TASKS.find((x) => x.id === id);
    if (!task) return [];
    return [
      {
        id,
        title: L(task.title, lang),
        column: where[id],
        tone: id === 't9' ? ('acc' as const) : undefined,
      },
    ];
  });
  return (
    <Ds name="Kanban">
      <Kanban
        items={items}
        columns={columns}
        onChange={(next) =>
          setWhere(Object.fromEntries(next.map((i) => [i.id, i.column ?? 'review'])))
        }
      />
    </Ds>
  );
}

const EXAMPLES: Record<LiveId, () => ReactNode> = {
  'berry-shapes': () => <BerryShapes />,
  'pie-table': () => <PieTable />,
  'harvest-dialog': () => <HarvestDialog />,
  'ripe-tokens': () => <RipeTokens />,
  'dawn-dusk': () => <DawnDusk />,
  'offline-picking': () => <OfflinePicking />,
  'dog-kanban': () => <DogKanban />,
};

/** The live example for a snippet, or nothing for an unknown id. */
export function DocLive({ id }: { id: LiveId }) {
  const t = useHandbookT();
  const render = EXAMPLES[id];
  if (!render) return null;
  return (
    <section aria-label={t('Site.Handbook.Live.Title')} className="mt-3">
      <h3 className="m-0 mb-2 text-xs font-semibold uppercase tracking-wide text-mute">
        {t('Site.Handbook.Live.Title')}
      </h3>
      {render()}
    </section>
  );
}
