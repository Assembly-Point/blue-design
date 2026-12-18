/**
 * FarmBoards.tsx: the planning side of the farm: the task board, the harvest schedule, the season and the map.
 *
 * Where it lives: apps/site/src/demo, composed by DataDemo.
 * Problem: Kanban, Gantt, Calendar and MindMap must show the same farm as the pie tables, and the dogfooding
 * joke (Biscuit the dog tests batch 12) must live on the board as a real card.
 * What it does: projects TASKS and the season into each view (seasonModel.ts). Cards move, bars drag, and the
 * titles are re-read from the data at render time, so switching language relabels what is already on screen.
 */
import {
  type BoardItem,
  Calendar,
  Gantt,
  type GanttTask,
  Kanban,
  MindMap,
} from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { Badge } from '@blue-design/ui';
import {
  Activity,
  Archive,
  CircleCheck,
  Dog,
  Grape,
  ListTodo,
  Loader,
  ScanSearch,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DOGFOOD, FARM, L, type Lang, TASKS } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { FarmSection } from './FarmSection';
import { boardItems, farmMap, scheduleTasks, seasonItems } from './seasonModel';

const TAG_KEY = {
  harvest: 'Demo.Data.Tag.Harvest',
  pests: 'Demo.Data.Tag.Pests',
  soil: 'Demo.Data.Tag.Soil',
  pollination: 'Demo.Data.Tag.Pollination',
  pruning: 'Demo.Data.Tag.Pruning',
  pies: 'Demo.Data.Tag.Pies',
  sales: 'Demo.Data.Tag.Sales',
  qa: 'Demo.Data.Tag.Qa',
  dogfooding: 'Demo.Data.Tag.Dogfooding',
  water: 'Demo.Data.Tag.Water',
  equipment: 'Demo.Data.Tag.Equipment',
} as const;

function TaskBoard({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const [board, setBoard] = useState<BoardItem[]>(() => boardItems('fr'));
  const columns = useMemo(
    () => [
      { id: 'backlog', title: t('Demo.Data.Board.Stage.Backlog'), icon: Archive },
      { id: 'todo', title: t('Demo.Data.Board.Stage.Todo'), icon: ListTodo },
      { id: 'doing', title: t('Demo.Data.Board.Stage.Doing'), icon: Loader },
      { id: 'review', title: t('Demo.Data.Board.Stage.Review'), icon: ScanSearch },
      { id: 'done', title: t('Demo.Data.Board.Stage.Done'), icon: CircleCheck },
    ],
    [t],
  );
  // Titles follow the language; only the column and the order live in state.
  const shown = board.map((i) => {
    const task = TASKS.find((x) => x.id === i.id);
    return task ? { ...i, title: L(task.title, lang) } : i;
  });
  const meta = (item: BoardItem) => {
    const task = TASKS.find((x) => x.id === item.id);
    if (!task) return null;
    const dogfood = task.tags.includes('dogfooding');
    return (
      <div className="flex flex-col gap-1">
        {dogfood && <p className="m-0 text-fg">{L(DOGFOOD.card, lang)}</p>}
        <div className="flex flex-wrap items-center gap-1">
          {dogfood && (
            <span
              role="img"
              aria-label={t('Demo.Data.Board.Dogfood.Label')}
              className="inline-flex items-center gap-0.5 text-acc"
            >
              <Dog className="size-4" aria-hidden />
              <Grape className="size-4" aria-hidden />
            </span>
          )}
          <span>{task.owner}</span>
          <span aria-hidden>{'\u00B7'}</span>
          <span>{t('Demo.Data.Board.Days', { n: task.days })}</span>
          {task.tags.map((tag) => (
            <Badge key={tag} tone={tag === 'dogfooding' ? 'accent' : 'neutral'} variant="subtle">
              {t(TAG_KEY[tag as keyof typeof TAG_KEY])}
            </Badge>
          ))}
        </div>
      </div>
    );
  };
  return (
    <FarmSection id="board" title={t('Demo.Data.Board.Title')}>
      <Ds name="Kanban">
        <Kanban items={shown} columns={columns} onChange={setBoard} renderMeta={meta} />
      </Ds>
    </FarmSection>
  );
}

function Schedule({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const [moved, setMoved] = useState<Record<string, GanttTask>>({});
  const [occupancy, setOccupancy] = useState(false);
  const base = useMemo(
    () =>
      scheduleTasks(lang, {
        harvest: t('Demo.Data.Schedule.Section.Harvest'),
        pies: t('Demo.Data.Schedule.Section.Pies'),
        market: t('Demo.Data.Schedule.Section.Market'),
        marketName: t('Demo.Data.Schedule.Market.Name'),
      }),
    [lang, t],
  );
  const tasks = base.map((task) => {
    const edit = moved[task.id];
    return edit ? { ...task, start: edit.start, end: edit.end } : task;
  });
  return (
    <FarmSection id="schedule" title={t('Demo.Data.Schedule.Title')}>
      <button
        type="button"
        aria-pressed={occupancy}
        onClick={() => setOccupancy((on) => !on)}
        className={`flex items-center gap-1 self-start rounded-blue-design border border-line px-2 py-1 text-xs ${
          occupancy ? 'bg-acc/20 text-fg' : 'text-mute hover:text-fg'
        }`}
      >
        <Activity className="size-4" aria-hidden="true" />
        {t('Demo.Data.Schedule.Occupancy.Toggle')}
      </button>
      <Ds name="Gantt">
        <Gantt
          tasks={tasks}
          showOccupancy={occupancy}
          finishedLimit={0}
          onChangeTask={(task) => setMoved((prev) => ({ ...prev, [task.id]: task }))}
          labels={{
            title: t('Demo.Data.Schedule.Title'),
            empty: t('Demo.Data.Schedule.Empty'),
          }}
        />
      </Ds>
    </FarmSection>
  );
}

function Season({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const items = useMemo(
    () =>
      seasonItems({
        floweringStart: t('Demo.Data.Season.FloweringStart'),
        floweringEnd: t('Demo.Data.Season.FloweringEnd'),
        harvestStart: t('Demo.Data.Season.HarvestStart'),
        harvestEnd: t('Demo.Data.Season.HarvestEnd'),
        market: t('Demo.Data.Season.Market'),
        frost: t('Demo.Data.Season.Frost'),
      }),
    [t],
  );
  // The calendar is controlled: moves are kept here by id and shown on top of the seasonal items.
  const [dates, setDates] = useState<Record<string, string>>({});
  const shown = useMemo(
    () => items.map((it) => (dates[it.id] ? { ...it, date: dates[it.id] } : it)),
    [items, dates],
  );
  return (
    <FarmSection id="season" title={t('Demo.Data.Season.Title')}>
      <Ds name="Calendar">
        <Calendar
          items={shown}
          locale={lang}
          onMove={(id, date) => setDates((prev) => ({ ...prev, [id]: date }))}
        />
      </Ds>
    </FarmSection>
  );
}

function FarmMap({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const nodes = useMemo(
    () =>
      farmMap(lang, {
        farm: FARM.name,
        fields: t('Demo.Data.Map.Fields'),
        buyers: t('Demo.Data.Map.Buyers'),
        pies: t('Demo.Data.Map.Pies'),
      }),
    [lang, t],
  );
  return (
    <FarmSection id="map" title={t('Demo.Data.Map.Title')}>
      <Ds name="MindMap">
        <MindMap
          nodes={nodes}
          labels={{ title: t('Demo.Data.Map.Title'), empty: t('Demo.Data.Map.Empty') }}
        />
      </Ds>
    </FarmSection>
  );
}

/** Task board, harvest schedule, season calendar and farm map. */
export function FarmBoards() {
  const { locale } = useLocale();
  const lang: Lang = locale === 'en' ? 'en' : 'fr';
  return (
    <>
      <TaskBoard lang={lang} />
      <Schedule lang={lang} />
      <Season lang={lang} />
      <FarmMap lang={lang} />
    </>
  );
}
