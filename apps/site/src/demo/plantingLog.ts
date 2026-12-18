/**
 * plantingLog.ts: the planting log of Ferme Bleuet told as a git history: commits, one branch per field, pull requests.
 *
 * Where it lives: apps/site/src/demo, read by GithubDemo.tsx.
 * Problem: the repository demo showed a software project. The meta joke is that the farm tracks its bushes
 * like code, so a planting is a commit, a field is a branch and a big change is a pull request.
 * What it does: lists the commits and pull requests (text in both languages), builds the branch name of each
 * field from FIELDS, and draws a diff as a row map: a grid where each cell is a bush that was kept, planted
 * or removed.
 * Gotcha: sample data only. The row map is deterministic: the same change always draws the same grid.
 */
import { FIELDS, type Field, type Text } from '../farm/domain';

export type CellState = 'kept' | 'added' | 'removed';

export interface RowChange {
  /** 0-based row numbers of the map that were planted or removed. */
  added: readonly number[];
  removed: readonly number[];
}

export const MAP_ROWS = 8;
export const MAP_COLS = 10;

/** One cell per bush: planted rows are "added", removed rows are "removed", the rest are "kept". */
export function rowMap(change: RowChange, rows = MAP_ROWS, cols = MAP_COLS): CellState[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from(
      { length: cols },
      (): CellState =>
        change.added.includes(r) ? 'added' : change.removed.includes(r) ? 'removed' : 'kept',
    ),
  );
}

/** Rows of a map by state, like the "+3 -1" of a diff. Every cell of a row shares its state. */
export function mapStats(grid: readonly (readonly CellState[])[]): Record<CellState, number> {
  const out: Record<CellState, number> = { kept: 0, added: 0, removed: 0 };
  for (const row of grid) out[row[0] ?? 'kept']++;
  return out;
}

const slug = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** One branch per field, named like `field/butte-a-gilles`. */
export interface Branch {
  name: string;
  field: Field;
}

export const branchName = (field: Field): string => `field/${slug(field.name)}`;
export const BRANCHES: Branch[] = FIELDS.map((field) => ({ name: branchName(field), field }));

export interface Commit {
  sha: string;
  fieldId: string;
  message: Text;
  author: string;
  date: string;
  change: RowChange;
}

const T = (fr: string, en: string): Text => ({ fr, en });

export const COMMITS: Commit[] = [
  {
    sha: 'a3f9c21',
    fieldId: 'f2',
    message: T('Planter 400 Duke à la Butte à Gilles', 'Plant 400 Duke in Butte à Gilles'),
    author: 'Gilles',
    date: '2026-05-12',
    change: { added: [5, 6, 7], removed: [] },
  },
  {
    sha: '7be04d8',
    fieldId: 'f1',
    message: T(
      'Remplacer les plants morts du Champ du Ruisseau',
      'Replace dead bushes in Champ du Ruisseau',
    ),
    author: 'Wren',
    date: '2026-05-09',
    change: { added: [2], removed: [2] },
  },
  {
    sha: 'c18e5b3',
    fieldId: 'f3',
    message: T(
      'Ajouter la rangée 9 de Liberty au Rang des Outardes',
      'Add Liberty row 9 to Rang des Outardes',
    ),
    author: 'Gilles',
    date: '2026-05-04',
    change: { added: [7], removed: [] },
  },
  {
    sha: '5d2a9f0',
    fieldId: 'f5',
    message: T(
      'Retirer la vieille rangée de Northland (soulèvement du gel)',
      'Remove the old Northland row (frost heave)',
    ),
    author: 'Noor',
    date: '2026-04-28',
    change: { added: [], removed: [0] },
  },
  {
    sha: 'e60b7a4',
    fieldId: 'f4',
    message: T(
      'Planter 2 rangées de Chandler au Grand Ouest',
      'Plant 2 rows of Chandler in Le Grand Ouest',
    ),
    author: 'Marie-Ève',
    date: '2026-04-21',
    change: { added: [6, 7], removed: [] },
  },
  {
    sha: '19d4c68',
    fieldId: 'f6',
    message: T('Laisser La Sauvage au repos (aucun changement)', 'Let La Sauvage rest (no change)'),
    author: 'Biscuit',
    date: '2026-04-15',
    change: { added: [], removed: [] },
  },
];

export type PullState = 'open' | 'merged' | 'closed';

export interface Pull {
  number: number;
  fieldId: string;
  title: Text;
  author: string;
  state: PullState;
  change: RowChange;
}

export const PULLS: Pull[] = [
  {
    number: 31,
    fieldId: 'f2',
    title: T('Planter 400 Duke à la Butte à Gilles', 'Plant 400 Duke in Butte à Gilles'),
    author: 'Gilles',
    state: 'open',
    change: { added: [5, 6, 7], removed: [] },
  },
  {
    number: 30,
    fieldId: 'f1',
    title: T(
      'Remplacer les plants morts du Champ du Ruisseau',
      'Replace dead bushes in Champ du Ruisseau',
    ),
    author: 'Wren',
    state: 'merged',
    change: { added: [2], removed: [2] },
  },
  {
    number: 29,
    fieldId: 'f3',
    title: T('Ajouter la rangée 9 de Liberty', 'Add Liberty row 9'),
    author: 'Gilles',
    state: 'merged',
    change: { added: [7], removed: [] },
  },
  {
    number: 28,
    fieldId: 'f5',
    title: T('Retirer la rangée de Northland', 'Remove the Northland row'),
    author: 'Noor',
    state: 'closed',
    change: { added: [], removed: [0, 1] },
  },
];

export const fieldOf = (id: string): Field | undefined => FIELDS.find((f) => f.id === id);

/** Commits and pulls of one branch, or of every branch when `branch` is null. */
export function forBranch<T extends { fieldId: string }>(
  items: readonly T[],
  branch: string | null,
): T[] {
  if (!branch) return [...items];
  const field = BRANCHES.find((b) => b.name === branch)?.field;
  return items.filter((i) => i.fieldId === field?.id);
}
