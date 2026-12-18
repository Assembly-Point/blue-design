/**
 * seasonModel.ts: the farm board, the harvest schedule, the season calendar and the farm mind map as plain data.
 *
 * Where it lives: apps/site/src/demo, read by FarmBoards.
 * Problem: Kanban, Gantt, Calendar and MindMap each want a thin shape of their own (BoardItem, GanttTask,
 * MindNode). Without one place that projects the farm into those shapes, the four views would drift apart.
 * What it does: pure functions that turn TASKS, FIELDS, VARIETIES, BUYERS and PIES from farm/domain.ts into
 * those shapes, in the language asked. The dates are planned around the real today (the clock), so the
 * Gantt today line and the past shading show on the live page; pass `now` to pin them in tests.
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

const DAY = 86_400_000;
const dayNumber = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY);

/** The local calendar day of `now` as YYYY-MM-DD. */
export function isoOn(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The ISO day `days` after `now` (before it when negative). */
export function dayOffset(now: Date, days: number): string {
  return isoOn(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

/** Share of a window already behind us on `today`: 0 before it starts, 1 once it has ended. */
export function progressAt(start: string, end: string, today: string = isoOn(new Date())): number {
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

/** Harvest windows per field, in days from today, in order of picking (negative: already under way). */
const HARVEST: Record<string, [start: number, end: number]> = {
  f2: [-20, -4],
  f1: [-15, 1],
  f4: [-8, 6],
  f5: [-3, 6],
  f3: [2, 14],
  f6: [5, 20],
};

export interface BakeWindow {
  id: string;
  title: { fr: string; en: string };
  /** Days from today. */
  start: number;
  end: number;
}

const BAKES: BakeWindow[] = [
  {
    id: 'bk1',
    title: { fr: 'Chaussons pour la coop', en: 'Hand pies for the co-op' },
    start: -1,
    end: 1,
  },
  {
    id: 'bk2',
    title: { fr: '200 tartes pour le marché', en: '200 pies for the market' },
    start: 0,
    end: 3,
  },
  {
    id: 'bk3',
    title: { fr: 'Tartes à croisillons de l’auberge', en: 'Lattice pies for the inn' },
    start: 4,
    end: 6,
  },
  {
    id: 'bk4',
    title: { fr: 'Grosse cuisson de la mi-août', en: 'Big mid-August bake' },
    start: 23,
    end: 27,
  },
];

/** The next three Saturdays, counting today when it is one. */
function marketDays(now: Date): string[] {
  const toSaturday = (6 - now.getDay() + 7) % 7;
  return [0, 7, 14].map((n) => dayOffset(now, toSaturday + n));
}

const tone = (progress: number): GanttTask['tone'] => (progress >= 1 ? 'ok' : undefined);

export interface SeasonLabels {
  harvest: string;
  pies: string;
  market: string;
  marketName: string;
}

/** The stages of the co-op bake, drawn inside its bar (dough, oven, packing). */
function bakeStages(lang: Lang, now: Date): GanttSegment[] {
  const day = (n: number) => dayOffset(now, n);
  return [
    {
      title: lang === 'fr' ? 'Pâte' : 'Dough',
      start: day(-1),
      end: day(-1),
      tone: 'warn',
    },
    { title: lang === 'fr' ? 'Cuisson' : 'Bake', start: day(0), end: day(0) },
    {
      title: lang === 'fr' ? 'Emballage' : 'Pack',
      start: day(1),
      end: day(1),
      tone: 'ok',
    },
  ];
}

/** The harvest and pie-baking schedule, grouped in three sections. `now` defaults to the clock. */
export function scheduleTasks(
  lang: Lang,
  labels: SeasonLabels,
  now: Date = new Date(),
): GanttTask[] {
  const today = isoOn(now);
  const harvest = Object.entries(HARVEST).map(([fieldId, [from, to]]): GanttTask => {
    const field = FIELDS.find((f) => f.id === fieldId);
    const start = dayOffset(now, from);
    const end = dayOffset(now, to);
    const progress = progressAt(start, end, today);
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
    const start = dayOffset(now, b.start);
    const end = dayOffset(now, b.end);
    const progress = progressAt(start, end, today);
    return {
      id: b.id,
      title: b.title[lang],
      section: labels.pies,
      start,
      end,
      progress,
      tone: tone(progress),
      segments: b.id === 'bk1' ? bakeStages(lang, now) : undefined,
    };
  });
  const market = marketDays(now).map(
    (day, i): GanttTask => ({
      id: `m${i + 1}`,
      title: labels.marketName,
      section: labels.market,
      start: day,
      progress: progressAt(day, day, today),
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

/** Flowering, harvest windows per variety, market Saturdays and the first frost watch, around `now`. */
export function seasonItems(labels: CalendarLabels, now: Date = new Date()): BoardItem[] {
  const items: BoardItem[] = [
    { id: 'fl-a', title: labels.floweringStart, date: dayOffset(now, -45), tone: 'acc' },
    { id: 'fl-b', title: labels.floweringEnd, date: dayOffset(now, -30), tone: 'acc' },
  ];
  for (const [fieldId, [from, to]] of Object.entries(HARVEST)) {
    const field = FIELDS.find((f) => f.id === fieldId);
    const variety = VARIETIES.find((v) => v.id === field?.variety);
    const name = variety?.name ?? fieldId;
    items.push(
      {
        id: `hs-${fieldId}`,
        title: `${labels.harvestStart}: ${name}`,
        date: dayOffset(now, from),
        tone: 'ok',
      },
      {
        id: `he-${fieldId}`,
        title: `${labels.harvestEnd}: ${name}`,
        date: dayOffset(now, to),
        tone: 'warn',
      },
    );
  }
  for (const [i, day] of marketDays(now).entries())
    items.push({ id: `mk-${i}`, title: labels.market, date: day, tone: 'acc' });
  items.push({ id: 'frost', title: labels.frost, date: dayOffset(now, 30), tone: 'bad' });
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
