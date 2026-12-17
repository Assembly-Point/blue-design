/**
 * decisions.ts: the rules for recording a verdict on a design option (keep, veto, maybe, yes, no)
 *
 * Context: APDS shows every component in several variants, and the team (Alex decides, in the
 * Vetos page) marks each one. This file holds the pure logic behind those marks, so the gallery,
 * the Vetos page and the tests all agree on what a keypress means, and it has no React in it.
 * What it implements: verdictForKey() maps a keyboard letter (k, v, m, y, n) to a verdict.
 * decide() sets a verdict on one decision in an immutable map and returns a new map.
 * Gotcha: pressing the same verdict twice clears it (null). That is the undo, so no dialog is needed.
 * A decision is keyed by its id: `component/variantId` for a variant, `cross/NN` for a cross question.
 */
import type { Decision, Verdict } from './schemas';

export type DecisionMap = Record<string, Decision>;

const KEYS: Record<string, Verdict> = { k: 'keep', v: 'veto', m: 'maybe', y: 'yes', n: 'no' };
/** Maps a pressed key to a verdict, or undefined when it is not a decision key. */
export const verdictForKey = (key: string): Verdict | undefined => KEYS[key.toLowerCase()];

/** Sets a verdict; pressing the same verdict again clears it (undo without a dialog). */
export function decide(
  map: DecisionMap,
  id: string,
  kind: Decision['kind'],
  verdict: Verdict,
  now: number,
): DecisionMap {
  const cur = map[id];
  const next = cur?.verdict === verdict ? null : verdict;
  return { ...map, [id]: { id, kind, verdict: next, comment: cur?.comment ?? '', updatedAt: now } };
}

export function comment(
  map: DecisionMap,
  id: string,
  kind: Decision['kind'],
  text: string,
  now: number,
): DecisionMap {
  const cur = map[id];
  return {
    ...map,
    [id]: { id, kind, verdict: cur?.verdict ?? null, comment: text.slice(0, 4000), updatedAt: now },
  };
}

/** Last write wins per id. Used to merge the Worker copy into the local one. */
export function mergeDecisions(local: DecisionMap, remote: Decision[]): DecisionMap {
  const out = { ...local };
  for (const r of remote) {
    const l = out[r.id];
    if (!l || r.updatedAt > l.updatedAt) out[r.id] = r;
  }
  return out;
}

export interface Progress {
  decided: number;
  total: number;
  percent: number;
}

export function progress(ids: string[], map: DecisionMap): Progress {
  const decided = ids.filter((id) => map[id]?.verdict).length;
  const total = ids.length;
  return { decided, total, percent: total === 0 ? 0 : Math.round((decided / total) * 100) };
}

export interface ExportRow {
  id: string;
  group: string;
  name: string;
  note?: string;
}

const LABEL: Record<Verdict, string> = {
  keep: 'Keep',
  veto: 'Veto',
  maybe: 'Maybe',
  yes: 'Yes',
  no: 'No',
};

export function exportJson(rows: ExportRow[], map: DecisionMap): string {
  const decisions = rows.map((r) => ({
    id: r.id,
    group: r.group,
    name: r.name,
    verdict: map[r.id]?.verdict ?? null,
    comment: map[r.id]?.comment ?? '',
  }));
  return JSON.stringify({ decisions }, null, 2);
}

/** Markdown a human or an agent can apply: one section per verdict, comments quoted. */
export function exportMarkdown(rows: ExportRow[], map: DecisionMap): string {
  const order: (Verdict | null)[] = ['veto', 'maybe', 'keep', 'no', 'yes', null];
  const lines = ['# APDS decisions', ''];
  for (const verdict of order) {
    const hit = rows.filter((r) => (map[r.id]?.verdict ?? null) === verdict);
    if (hit.length === 0) continue;
    lines.push(`## ${verdict ? LABEL[verdict] : 'Undecided'} (${hit.length})`, '');
    for (const r of hit) {
      lines.push(`- ${r.group}: ${r.name} (\`${r.id}\`)`);
      const c = map[r.id]?.comment.trim();
      if (c) lines.push(`  > ${c.replace(/\n+/g, ' ')}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
