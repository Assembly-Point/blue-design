/**
 * word-diff-model.ts: the word-by-word comparison behind TextDiff, with no React in it.
 *
 * Where it lives: packages/ui, next to TextDiff.tsx. Ported from vvd-youtube-descriptions, where it
 * shows what an AI correction changed in a title or a description.
 *
 * What it gives you: diffWords(before, after) splits both texts into words and finds the longest
 * run they share, then returns three views of the same result: the before text with the removed
 * words flagged, the after text with the added words flagged, and one merged text with both.
 * Line breaks are tokens of their own, so a multi-line text keeps its layout.
 *
 * Worth knowing: by default two words are the same when they differ only by case or by the
 * punctuation stuck to them ("Hello," and "hello"), which is what a spelling or style review wants.
 * Pass { exact: true } to compare the words as typed. The table is O(words before x words after),
 * so a 2 000 word text takes a few milliseconds; do not feed it whole books.
 */

export type DiffKind = 'same' | 'del' | 'add';

export interface DiffSegment {
  /** A word, or "\n" for a line break. */
  text: string;
  kind: DiffKind;
}

export interface WordDiff {
  /** The before text; removed words are marked 'del'. */
  before: DiffSegment[];
  /** The after text; added words are marked 'add'. */
  after: DiffSegment[];
  /** Both texts in one run: removed words ('del') then added words ('add') where they differ. */
  merged: DiffSegment[];
  /** Words only in the before text, joined by single spaces. */
  removedText: string;
  removed: number;
  added: number;
}

export interface DiffOptions {
  /** Compare words exactly as typed instead of ignoring case and surrounding punctuation. */
  exact?: boolean;
}

const BREAK = '\n';

/** Words of a text, with "\n" tokens where a line ends. Blank runs collapse. */
export function tokenize(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .flatMap((line, i) => [...(i ? [BREAK] : []), ...line.split(/[ \t]+/).filter(Boolean)]);
}

const LOOSE_PUNCTUATION = /[.,;:!?«»"“”]/g;

function keyOf(word: string, exact: boolean): string {
  if (word === BREAK || exact) return word;
  return word.toLowerCase().replace(LOOSE_PUNCTUATION, '');
}

export function diffWords(before: string, after: string, options: DiffOptions = {}): WordDiff {
  const exact = options.exact === true;
  const a = tokenize(before);
  const b = tokenize(after);
  const ka = a.map((w) => keyOf(w, exact));
  const kb = b.map((w) => keyOf(w, exact));
  const n = a.length;
  const m = b.length;

  // lcs[i][j] = length of the longest shared run of a[i..] and b[j..].
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const row = lcs[i] as number[];
      const next = lcs[i + 1] as number[];
      row[j] = ka[i] === kb[j] ? (next[j + 1] ?? 0) + 1 : Math.max(next[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const at = (i: number, j: number) => (lcs[i] as number[])[j] ?? 0;

  const left: DiffSegment[] = [];
  const right: DiffSegment[] = [];
  const both: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (ka[i] === kb[j]) {
      left.push({ text: a[i] as string, kind: 'same' });
      right.push({ text: b[j] as string, kind: 'same' });
      both.push({ text: b[j] as string, kind: 'same' });
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) {
      left.push({ text: a[i] as string, kind: 'del' });
      both.push({ text: a[i] as string, kind: 'del' });
      i++;
    } else {
      right.push({ text: b[j] as string, kind: 'add' });
      both.push({ text: b[j] as string, kind: 'add' });
      j++;
    }
  }
  for (; i < n; i++) {
    left.push({ text: a[i] as string, kind: 'del' });
    both.push({ text: a[i] as string, kind: 'del' });
  }
  for (; j < m; j++) {
    right.push({ text: b[j] as string, kind: 'add' });
    both.push({ text: b[j] as string, kind: 'add' });
  }

  const gone = left.filter((s) => s.kind === 'del' && s.text !== BREAK).map((s) => s.text);
  return {
    before: left,
    after: right,
    merged: both,
    removedText: gone.join(' '),
    removed: gone.length,
    added: right.filter((s) => s.kind === 'add' && s.text !== BREAK).length,
  };
}

/** True when the two texts have no word-level difference under the given options. */
export function isSameText(before: string, after: string, options: DiffOptions = {}): boolean {
  const d = diffWords(before, after, options);
  return d.removed === 0 && d.added === 0;
}
