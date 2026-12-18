/**
 * share.ts: the numbers behind a shared progress view (a public list of projects, tasks and sub tasks).
 *
 * Context: lives in @blue-design/core so the Worker (link previews) and ShareList (packages/data) share it. ShareList draws a tree of tasks with a progress circle on each row and an overall bar on top. The
 * app keeps the tree; this file only works out what to show, so the maths is tested apart from the drawing.
 * What it implements: a task is done, or partly done (progress 0..1), and may carry a time estimate in minutes.
 * A parent's estimate is the sum of its children's; its progress is their average weighted by estimate. When
 * no task in a group has an estimate, every task weighs the same. pickTree keeps only the chosen ids (a chosen
 * node keeps its whole subtree; an unchosen parent stays as the frame of its chosen descendants).
 * Gotcha: a leaf with no estimate inside a group that has estimates weighs the group's average, so one
 * forgotten estimate neither vanishes nor dominates.
 */

export interface ShareTask {
  id: string;
  title: string;
  /** Done tasks count as progress 1 whatever `progress` says. */
  done?: boolean;
  /** Partial progress of a leaf, 0..1. Ignored on parents, which roll up their children. */
  progress?: number;
  /** Time estimate of a leaf, in minutes. Ignored on parents. */
  estimate?: number;
  children?: ShareTask[];
}

export interface ShareView {
  title: string;
  /** Short line under the title, optional. */
  note?: string;
  /** Epoch ms of the last publish. */
  updatedAt: number;
  /** Top level entries: usually projects, each with tasks and sub tasks. */
  items: ShareTask[];
}

export interface Rollup {
  /** 0..1. */
  progress: number;
  /** Minutes estimated for the whole subtree; 0 when nothing has an estimate. */
  estimate: number;
  /** Minutes of that estimate still to do. */
  remaining: number;
  /** Leaves done and leaves in total. */
  doneCount: number;
  count: number;
}

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

function leafProgress(t: ShareTask): number {
  return t.done ? 1 : clamp01(t.progress ?? 0);
}

/** Progress, estimates and counts of one task and its subtree. */
export function rollup(task: ShareTask): Rollup {
  const kids = task.children ?? [];
  if (kids.length === 0) {
    const p = leafProgress(task);
    const e = task.estimate && task.estimate > 0 ? task.estimate : 0;
    return {
      progress: p,
      estimate: e,
      remaining: e * (1 - p),
      doneCount: p >= 1 ? 1 : 0,
      count: 1,
    };
  }
  return combine(kids.map(rollup));
}

/** Rolls several siblings into one, as if they shared a parent. */
export function combine(parts: Rollup[]): Rollup {
  if (parts.length === 0) return { progress: 0, estimate: 0, remaining: 0, doneCount: 0, count: 0 };
  const withEst = parts.filter((p) => p.estimate > 0);
  const estimate = withEst.reduce((s, p) => s + p.estimate, 0);
  // Parts without an estimate weigh the average of those with one, or 1 each when none has one.
  const fallback = withEst.length > 0 ? estimate / withEst.length : 1;
  let weight = 0;
  let sum = 0;
  for (const p of parts) {
    const w = p.estimate > 0 ? p.estimate : fallback;
    weight += w;
    sum += w * p.progress;
  }
  return {
    progress: weight > 0 ? sum / weight : 0,
    estimate,
    remaining: parts.reduce((s, p) => s + p.remaining, 0),
    doneCount: parts.reduce((s, p) => s + p.doneCount, 0),
    count: parts.reduce((s, p) => s + p.count, 0),
  };
}

/** The whole view as one roll-up, for the overall bar. */
export function rollupAll(items: ShareTask[]): Rollup {
  return combine(items.map(rollup));
}

/** Keeps the chosen ids: a chosen node keeps its subtree, an unchosen parent keeps only its chosen descendants. */
export function pickTree(items: ShareTask[], chosen: ReadonlySet<string>): ShareTask[] {
  const out: ShareTask[] = [];
  for (const t of items) {
    if (chosen.has(t.id)) {
      out.push(t);
      continue;
    }
    const kids = pickTree(t.children ?? [], chosen);
    if (kids.length > 0) out.push({ ...t, children: kids });
  }
  return out;
}

/** Every id in a tree, depth first. */
export function allIds(items: ShareTask[]): string[] {
  return items.flatMap((t) => [t.id, ...allIds(t.children ?? [])]);
}

/** Minutes as "2 h 30", "45 min" or "3 j 2 h" (8 h work days are not assumed: a day is 24 h of calendar). */
export function formatMinutes(min: number, lang: 'fr' | 'en' = 'fr'): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h < 48) return rest ? `${h} h ${String(rest).padStart(2, '0')}` : `${h} h`;
  const d = Math.floor(h / 24);
  const rh = h % 24;
  const day = lang === 'fr' ? 'j' : 'd';
  return rh ? `${d} ${day} ${rh} h` : `${d} ${day}`;
}

/** Light check of a view read from the network, so a bad payload shows the error state instead of crashing. */
export function isShareView(v: unknown): v is ShareView {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return typeof o.title === 'string' && Array.isArray(o.items);
}
