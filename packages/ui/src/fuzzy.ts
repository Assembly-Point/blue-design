export interface FuzzyMatch {
  score: number;
  /** Positions in the original text that matched, for highlighting. */
  indices: number[];
}

// Strips accents and lowercases while keeping one output char per input char.
const fold = (s: string) =>
  Array.from(s, (c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()[0] ?? c).join('');

const isBoundary = (text: string, i: number) => {
  if (i === 0) return true;
  const prev = text[i - 1] ?? '';
  const cur = text[i] ?? '';
  return /[\s\-_./:]/.test(prev) || (prev === prev.toLowerCase() && cur !== cur.toLowerCase());
};

/** Subsequence match with bonuses for runs, word starts and early hits. Null when it does not match. */
export function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
  const q = fold(query).replace(/\s+/g, '');
  if (!q) return { score: 0, indices: [] };
  const t = fold(text);
  const indices: number[] = [];
  let score = 0;
  let from = 0;
  let prev = -2;
  for (const ch of q) {
    // Prefer a word-start hit when one exists ahead, otherwise the next plain hit.
    let at = -1;
    for (let i = from; i < t.length; i++) {
      if (t[i] !== ch) continue;
      if (at === -1) at = i;
      if (i === prev + 1 || isBoundary(text, i)) {
        at = i;
        break;
      }
    }
    if (at === -1) return null;
    score += 1;
    if (at === prev + 1) score += 5;
    if (isBoundary(text, at)) score += 4;
    if (at === 0) score += 3;
    indices.push(at);
    prev = at;
    from = at + 1;
  }
  // Tighter and shorter matches win.
  score -= (indices[indices.length - 1] ?? 0) - (indices[0] ?? 0) - (q.length - 1) > 0 ? 1 : 0;
  score -= Math.min(5, Math.floor(t.length / 20));
  return { score, indices };
}

export interface FuzzyResult<T> extends FuzzyMatch {
  item: T;
}

export function fuzzySearch<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
): FuzzyResult<T>[] {
  const out: FuzzyResult<T>[] = [];
  for (const item of items) {
    const m = fuzzyMatch(query, getText(item));
    if (m) out.push({ item, ...m });
  }
  // Array.sort is stable, so ties keep the original order.
  return out.sort((a, b) => b.score - a.score);
}
