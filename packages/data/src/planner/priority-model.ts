/**
 * priority-model.ts: how a task's priority is scored from impact, urgency and ease, and how tasks are ranked.
 *
 * Context: ported from Blue List (priority-ui-scoring-urgency.js baseline formula, triage-axes.js axes,
 * dashboard-model.js nextAction, keep-model.js reorderPlan). PriorityTriangle.tsx edits the three axes.
 * Problem: one number per task so lists sort the same everywhere, plus a human label for it ("Critique"),
 * the single best task to do next, and a drag-and-drop reorder that rewrites as few records as possible.
 * What it does: priorityScore gives 0..10 (impact 60 percent, ease 40 percent, plus a pull from urgency up to 3);
 * levelOf maps a score to a level; nextAction picks late work, then today's, then the best unplanned task;
 * reorderPlan returns only the ids whose `ord` must change (midpoint of the neighbours).
 * Gotcha: levels, axes and their words are data (PRIORITY_LEVELS, PRIORITY_AXES), so apps and the triangle
 * share them. Impact is stored in 0..5 steps and counts double in the score, like Blue List.
 */

export type PlannerLang = 'fr' | 'en';
export type LevelTone = 'mute' | 'ok' | 'info' | 'warn' | 'bad';

export interface PriorityLevel {
  id: 'none' | 'low' | 'mid' | 'high' | 'critical';
  /** Lowest score of the level. */
  min: number;
  tone: LevelTone;
  label: Record<PlannerLang, string>;
}

export const PRIORITY_LEVELS: readonly PriorityLevel[] = [
  { id: 'none', min: 0, tone: 'mute', label: { fr: 'Aucune', en: 'None' } },
  { id: 'low', min: 2.5, tone: 'info', label: { fr: 'Basse', en: 'Low' } },
  { id: 'mid', min: 4.5, tone: 'ok', label: { fr: 'Moyenne', en: 'Medium' } },
  { id: 'high', min: 6.5, tone: 'warn', label: { fr: 'Haute', en: 'High' } },
  { id: 'critical', min: 8.5, tone: 'bad', label: { fr: 'Critique', en: 'Critical' } },
];

export interface PriorityInputs {
  /** 0..5 steps. */
  impact: number;
  /** 0..4 steps. */
  urgency: number;
  /** 0..10 steps. */
  ease: number;
}

export type AxisKey = keyof PriorityInputs;

export interface PriorityAxis {
  key: AxisKey;
  steps: number;
  label: Record<PlannerLang, string>;
  /** Words for the values, spread evenly over 0..steps. */
  texts: Record<PlannerLang, readonly string[]>;
}

/** The three triangle axes, top, bottom right and bottom left (same order as Blue List). */
export const PRIORITY_AXES: readonly PriorityAxis[] = [
  {
    key: 'impact',
    steps: 5,
    label: { fr: 'Impact', en: 'Impact' },
    texts: {
      fr: ['Aucun', 'Faible', 'Modéré', 'Notable', 'Élevé', 'Majeur'],
      en: ['None', 'Small', 'Moderate', 'Notable', 'High', 'Major'],
    },
  },
  {
    key: 'urgency',
    steps: 4,
    label: { fr: 'Urgence', en: 'Urgency' },
    texts: {
      fr: ['Aucune', 'Bientôt', 'Assez vite', 'Vite', 'Au plus vite'],
      en: ['None', 'Soon', 'Fairly soon', 'Quick', 'Right away'],
    },
  },
  {
    key: 'ease',
    steps: 10,
    label: { fr: 'Facilité', en: 'Ease' },
    texts: {
      fr: ['Très difficile', 'Difficile', 'Moyenne', 'Facile', 'Très facile'],
      en: ['Very hard', 'Hard', 'Medium', 'Easy', 'Very easy'],
    },
  },
];

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/** The word for `value` on `axis`. */
export function axisText(axis: PriorityAxis, value: number, lang: PlannerLang): string {
  const list = axis.texts[lang];
  const i = Math.round((clamp(value, 0, axis.steps) / axis.steps) * (list.length - 1));
  return list[i] ?? '';
}

/** 0..10. Impact and ease carry the weight, urgency pulls the score up (Blue List baseline). */
export function priorityScore(p: PriorityInputs): number {
  const impact10 = clamp(p.impact, 0, 5) * 2;
  const ease10 = clamp(p.ease, 0, 10);
  const pull = (clamp(p.urgency, 0, 4) / 4) * 3;
  return Math.round(clamp(impact10 * 0.6 + ease10 * 0.4 + pull, 0, 10) * 10) / 10;
}

export function levelOf(score: number): PriorityLevel {
  let found = PRIORITY_LEVELS[0] as PriorityLevel;
  for (const l of PRIORITY_LEVELS) if (score >= l.min) found = l;
  return found;
}

export interface RankTask {
  id: string;
  done?: boolean;
  /** Planned day, ISO yyyy-mm-dd. Empty when unplanned. */
  day?: string;
  /** Score 0..10. */
  priority: number;
  /** Due day, ISO, used to break ties. */
  due?: string;
  /** Manual order inside a list. */
  ord?: number;
}

/** Highest priority first, then earliest due, then manual order. */
export function byPriority(a: RankTask, b: RankTask): number {
  if (a.priority !== b.priority) return b.priority - a.priority;
  const ad = a.due || '9999-99-99';
  const bd = b.due || '9999-99-99';
  if (ad !== bd) return ad < bd ? -1 : 1;
  return (a.ord ?? 0) - (b.ord ?? 0);
}

const open = (t: RankTask): boolean => !t.done;

/** Open work planned before `today`, best first. */
export function lateTasks<T extends RankTask>(tasks: readonly T[], today: string): T[] {
  return tasks.filter((t) => open(t) && t.day && t.day < today).sort(byPriority);
}

/** Open work planned on `today`, best first. */
export function todayTasks<T extends RankTask>(tasks: readonly T[], today: string): T[] {
  return tasks.filter((t) => open(t) && t.day === today).sort(byPriority);
}

/** Open work with no planned day, best first. */
export function unplannedTasks<T extends RankTask>(tasks: readonly T[]): T[] {
  return tasks.filter((t) => open(t) && !t.day).sort(byPriority);
}

export interface NextAction<T> {
  task: T;
  from: 'late' | 'today' | 'backlog';
}

/** "What now?": late work first, then today's, then the best unplanned task. Null when nothing is open. */
export function nextAction<T extends RankTask>(
  tasks: readonly T[],
  today: string,
): NextAction<T> | null {
  const late = lateTasks(tasks, today)[0];
  if (late) return { task: late, from: 'late' };
  const now = todayTasks(tasks, today)[0];
  if (now) return { task: now, from: 'today' };
  const best = unplannedTasks(tasks)[0];
  return best ? { task: best, from: 'backlog' } : null;
}

function cleanOrd(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : null;
}

/**
 * Drag and drop inside one list (already sorted). `index` is where the moved item lands among the OTHER items.
 * Returns the items whose `ord` changes: normally only the moved one (midpoint of its neighbours), all of them
 * (renumbered 1024, 2048, ...) when a neighbour has no ord or the gap got too small. Empty when nothing moves.
 */
export function reorderPlan(
  group: readonly { id: string; ord?: number }[],
  movedId: string,
  index: number,
): { id: string; ord: number }[] {
  const moved = group.find((n) => n.id === movedId);
  if (!moved) return [];
  const rest = group.filter((n) => n.id !== movedId);
  const at = clamp(Math.trunc(index), 0, rest.length);
  const finalOrder = [...rest.slice(0, at), moved, ...rest.slice(at)];
  if (finalOrder.every((n, i) => n === group[i])) return [];
  const prev = at > 0 ? cleanOrd(rest[at - 1]?.ord) : null;
  const next = at < rest.length ? cleanOrd(rest[at]?.ord) : null;
  const prevOk = at === 0 || prev !== null;
  const nextOk = at === rest.length || next !== null;
  if (prevOk && nextOk) {
    let ord: number | null = null;
    if (prev === null && next === null) ord = 1024;
    else if (prev === null && next !== null) ord = next - 1024;
    else if (next === null && prev !== null) ord = prev + 1024;
    else if (prev !== null && next !== null && next - prev >= 0.01) ord = (prev + next) / 2;
    if (ord !== null) return [{ id: movedId, ord: cleanOrd(ord) as number }];
  }
  const out: { id: string; ord: number }[] = [];
  finalOrder.forEach((n, i) => {
    const o = (i + 1) * 1024;
    if (cleanOrd(n.ord) !== o) out.push({ id: n.id, ord: o });
  });
  return out;
}
