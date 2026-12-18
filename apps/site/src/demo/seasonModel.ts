/**
 * seasonModel.ts: the farm board, the harvest schedule, the season calendar and the farm mind map as plain data.
 *
 * Where it lives: apps/site/src/demo, read by FarmBoards.
 * Problem: Kanban, Gantt, Calendar and MindMap each want a thin shape of their own (BoardItem, GanttTask,
 * MindNode). Without one place that projects the farm into those shapes, the four views would drift apart.
 * What it does: pure functions that turn TASKS, FIELDS, VARIETIES, BUYERS and PIES from farm/domain.ts into
 * those shapes, in the language asked. Progress bars are computed from the fiction's "today".
 * Gotcha: dates are ISO strings (YYYY-MM-DD) compared as text, which is correct for that format.
 */
import type { BoardItem, GanttSegment, GanttTask, MindNode } from '@blue-design/data';
import {
  BUYERS,
  FIELDS,
  L,
  type Lang,
  PIES,
  STAGES,
  type Stage,
  TASKS,
  VARIETIES,
} from '../farm/domain';
import { BAKE_TODAY } from './pieModel';

/** Same "today" as the bake log. */
export const SEASON_TODAY = BAKE_TODAY;

const DAY = 86_400_000;
const dayNumber = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY);

/** Share of a window already behind us on `today`: 0 before it starts, 1 once it has ended. */
export function progressAt(start: string, end: string, today: string = SEASON_TODAY): number {
  const total = dayNumber(end) - dayNumber(start) + 1;
  const done = dayNumber(today) - dayNumber(start) + 1;
  return Math.max(0, Math.min(1, Math.round((done / total) * 100) / 100));
}

const STAGE_TONE: Partial<Record<Stage, BoardItem['tone']>> = { done: 'ok', review: 'warn' };

/** The farm board: one card per task, in its stage column. Order follows TASKS. */
export function boardItems(lang: Lang): BoardItem[] {
  return TASKS.map((t) => ({
    id: t.id,
    title: L(t.title, lang),
    column: t.stage,
    tone: t.tags.includes('dogfooding') ? 'acc' : STAGE_TONE[t.stage],
  }));
}

export const BOARD_STAGES: readonly Stage[] = STAGES;

/** Harvest windows per field, in order of picking. The varieties ripen early, mid or late. */
const HARVEST: Record<string, [start: string, end: string]> = {
  f2: ['2026-07-15', '2026-07-31'],
  f1: ['2026-07-20', '2026-08-05'],
  f4: ['2026-07-30', '2026-08-14'],
  f5: ['2026-08-03', '2026-08-14'],
  f3: ['2026-08-10', '2026-08-28'],
  f6: ['2026-08-15', '2026-09-05'],
};

export interface BakeWindow {
  id: string;
  title: { fr: string; en: string };
  start: string;
  end: string;
}

const BAKES: BakeWindow[] = [
  {
    id: 'bk1',
    title: { fr: 'Chaussons pour la coop', en: 'Hand pies for the co-op' },
    start: '2026-07-23',
    end: '2026-07-25',
  },
  {
    id: 'bk2',
    title: { fr: '200 tartes pour le marché', en: '200 pies for the market' },
    start: '2026-07-24',
    end: '2026-07-27',
  },
  {
    id: 'bk3',
    title: { fr: 'Tartes à croisillons de l’auberge', en: 'Lattice pies for the inn' },
    start: '2026-07-28',
    end: '2026-07-30',
  },
  {
    id: 'bk4',
    title: { fr: 'Grosse cuisson de la mi-août', en: 'Big mid-August bake' },
    start: '2026-08-10',
    end: '2026-08-14',
  },
];

const MARKET_DAYS = ['2026-07-25', '2026-08-01', '2026-08-08'];

const tone = (progress: number): GanttTask['tone'] => (progress >= 1 ? 'ok' : undefined);

export interface SeasonLabels {
  harvest: string;
  pies: string;
  market: string;
  marketName: string;
}

/** The stages of the co-op bake, drawn inside its bar (dough, oven, packing). */
function bakeStages(lang: Lang): GanttSegment[] {
  return [
    {
      title: lang === 'fr' ? 'Pâte' : 'Dough',
      start: '2026-07-23',
      end: '2026-07-23',
      tone: 'warn',
    },
    { title: lang === 'fr' ? 'Cuisson' : 'Bake', start: '2026-07-24', end: '2026-07-24' },
    {
      title: lang === 'fr' ? 'Emballage' : 'Pack',
      start: '2026-07-25',
      end: '2026-07-25',
      tone: 'ok',
    },
  ];
}

/** The harvest and pie-baking schedule, grouped in three sections. */
export function scheduleTasks(lang: Lang, labels: SeasonLabels): GanttTask[] {
  const harvest = Object.entries(HARVEST).map(([fieldId, [start, end]]): GanttTask => {
    const field = FIELDS.find((f) => f.id === fieldId);
    const progress = progressAt(start, end);
    return {
      id: `h-${fieldId}`,
      title: field?.name ?? fieldId,
      section: labels.harvest,
      start,
      end,
      progress,
      tone: tone(progress),
    };
  });
  const bakes = BAKES.map((b): GanttTask => {
    const progress = progressAt(b.start, b.end);
    return {
      id: b.id,
      title: b.title[lang],
      section: labels.pies,
      start: b.start,
      end: b.end,
      progress,
      tone: tone(progress),
      segments: b.id === 'bk1' ? bakeStages(lang) : undefined,
    };
  });
  const market = MARKET_DAYS.map(
    (day, i): GanttTask => ({
      id: `m${i + 1}`,
      title: labels.marketName,
      section: labels.market,
      start: day,
      progress: progressAt(day, day),
      tone: 'warn',
    }),
  );
  return [...harvest, ...bakes, ...market];
}

export interface CalendarLabels {
  floweringStart: string;
  floweringEnd: string;
  harvestStart: string;
  harvestEnd: string;
  market: string;
  frost: string;
}

/** Flowering, harvest windows per variety, market Saturdays and the first frost watch. */
export function seasonItems(labels: CalendarLabels): BoardItem[] {
  const items: BoardItem[] = [
    { id: 'fl-a', title: labels.floweringStart, date: '2026-05-28', tone: 'acc' },
    { id: 'fl-b', title: labels.floweringEnd, date: '2026-06-14', tone: 'acc' },
  ];
  for (const [fieldId, [start, end]] of Object.entries(HARVEST)) {
    const field = FIELDS.find((f) => f.id === fieldId);
    const variety = VARIETIES.find((v) => v.id === field?.variety);
    const name = variety?.name ?? fieldId;
    items.push(
      { id: `hs-${fieldId}`, title: `${labels.harvestStart}: ${name}`, date: start, tone: 'ok' },
      { id: `he-${fieldId}`, title: `${labels.harvestEnd}: ${name}`, date: end, tone: 'warn' },
    );
  }
  for (const [i, day] of MARKET_DAYS.entries())
    items.push({ id: `mk-${i}`, title: labels.market, date: day, tone: 'acc' });
  items.push({ id: 'frost', title: labels.frost, date: '2026-09-12', tone: 'bad' });
  return items;
}

export interface MapLabels {
  farm: string;
  fields: string;
  buyers: string;
  pies: string;
}

/** The farm as a mind map: fields (with their variety), buyers and pies hang off the farm. */
export function farmMap(lang: Lang, labels: MapLabels): MindNode[] {
  const nodes: MindNode[] = [
    { id: 'farm', title: labels.farm },
    { id: 'fields', title: labels.fields, parent: 'farm' },
    { id: 'buyers', title: labels.buyers, parent: 'farm' },
    { id: 'pies', title: labels.pies, parent: 'farm' },
  ];
  for (const f of FIELDS) {
    nodes.push({ id: f.id, title: f.name, parent: 'fields' });
    const variety = VARIETIES.find((v) => v.id === f.variety);
    if (variety) nodes.push({ id: `${f.id}-v`, title: variety.name, parent: f.id });
  }
  for (const b of BUYERS) nodes.push({ id: b.id, title: b.name, parent: 'buyers' });
  for (const p of PIES) nodes.push({ id: `pie-${p.id}`, title: L(p.name, lang), parent: 'pies' });
  return nodes;
}
