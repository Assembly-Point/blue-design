/**
 * fuzzy.ts: forgiving search for the palette and the search box (accents, typos, partial words)
 *
 * Context: people type "reglages" and expect "Réglages", or "sauvgarder" and expect "Sauvegarder".
 * The palette, SearchBox and roadmap search all need that tolerance, and they need the same rules,
 * so the matching lives here once. Results are ranked, and the matched characters are returned so
 * the UI can emphasise them (see HighlightText).
 * What it implements: fold() removes accents and lowercases text while keeping one output character
 * per input character, so highlight indices still line up. editDistance() is a Damerau-Levenshtein
 * distance, where swapping two neighbouring letters counts as a single typo. fuzzyMatch() scores one
 * text against a query, rank() sorts a list by that score, and highlightRuns() turns the matched
 * indices into text runs to render.
 * Gotcha: the indices refer to the original text, not the folded one, which is why fold keeps lengths.
 */
export interface Match {
  score: number;
  /** Indices in the original text to highlight. */
  indices: number[];
}
export interface Ranked<T> extends Match {
  item: T;
}

/** Lowercases and strips accents, keeping exactly one output char per input char. */
export function fold(s: string): string {
  let out = '';
  for (const ch of s) {
    const f = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    out += f.length === 1 ? f : ch.toLowerCase().slice(0, 1) || ch;
  }
  return out;
}

/** Damerau-Levenshtein distance (adjacent swaps count as one typo). */
export function editDistance(a: string, b: string): number {
  const al = a.length;
  const bl = b.length;
  if (!al) return bl;
  if (!bl) return al;
  const d: number[][] = Array.from({ length: al + 1 }, (_, i) => [i, ...new Array(bl).fill(0)]);
  for (let j = 0; j <= bl; j++) (d[0] as number[])[j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const row = d[i] as number[];
      const up = d[i - 1] as number[];
      row[j] = Math.min(
        (up[j] as number) + 1,
        (row[j - 1] as number) + 1,
        (up[j - 1] as number) + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j] as number, ((d[i - 2] as number[])[j - 2] as number) + 1);
      }
    }
  }
  return (d[al] as number[])[bl] as number;
}

const range = (from: number, len: number) => Array.from({ length: len }, (_, i) => from + i);

interface Word {
  text: string;
  start: number;
}
const wordsOf = (t: string): Word[] => {
  const out: Word[] = [];
  const re = /[^\s\-_./:]+/g;
  for (let m = re.exec(t); m; m = re.exec(t)) out.push({ text: m[0], start: m.index });
  return out;
};

/** Best match of one query token inside folded text t. */
function matchToken(tok: string, t: string, words: Word[]): Match | null {
  if (t === tok) return { score: 1000, indices: range(0, t.length) };
  if (t.startsWith(tok)) return { score: 800, indices: range(0, tok.length) };
  const wp = words.find((w) => w.text.startsWith(tok));
  if (wp) return { score: 600 - Math.min(wp.start, 50), indices: range(wp.start, tok.length) };
  const at = t.indexOf(tok);
  if (at >= 0) return { score: 400 - Math.min(at, 50), indices: range(at, tok.length) };
  // Subsequence, rewarding word starts and runs.
  const idx: number[] = [];
  let from = 0;
  let score = 100;
  let prev = -2;
  for (const ch of tok) {
    let hit = -1;
    for (let i = from; i < t.length; i++) {
      if (t[i] !== ch) continue;
      if (hit === -1) hit = i;
      if (i === prev + 1 || words.some((w) => w.start === i)) {
        hit = i;
        break;
      }
    }
    if (hit === -1) {
      idx.length = 0;
      break;
    }
    if (hit === prev + 1) score += 8;
    if (words.some((w) => w.start === hit)) score += 6;
    idx.push(hit);
    prev = hit;
    from = hit + 1;
  }
  if (idx.length === tok.length && tok.length >= 2) {
    const span = (idx[idx.length - 1] as number) - (idx[0] as number);
    return { score: score - Math.min(span, 60), indices: idx };
  }
  // Typo tolerance against whole words and word prefixes.
  // Also tries any slice of a word, so "lwe" still finds the "le" in "toggle".
  const allow = tok.length >= 6 ? 2 : tok.length >= 3 ? 1 : 0;
  if (allow) {
    let best: Match | null = null;
    for (const w of words) {
      const whole = editDistance(tok, w.text);
      if (whole <= allow)
        best = { score: 250 - whole * 60, indices: range(w.start, w.text.length) };
      for (let i = 0; i < w.text.length; i++) {
        for (let len = Math.max(1, tok.length - allow); len <= tok.length + allow; len++) {
          if (i + len > w.text.length) break;
          const dist = editDistance(tok, w.text.slice(i, i + len));
          if (dist > allow) continue;
          const s = 250 - dist * 60 - (i === 0 ? 20 : 40);
          if (!best || s > best.score) best = { score: s, indices: range(w.start + i, len) };
        }
      }
    }
    if (best) return best;
  }
  return null;
}

/** Match a query (space separated tokens, all must match) against text. */
export function fuzzyMatch(query: string, text: string): Match | null {
  const toks = fold(query).split(/\s+/).filter(Boolean);
  if (!toks.length) return { score: 0, indices: [] };
  const t = fold(text);
  const words = wordsOf(t);
  let score = 0;
  const all = new Set<number>();
  for (const tok of toks) {
    const m = matchToken(tok, t, words);
    if (!m) return null;
    score += m.score;
    for (const i of m.indices) all.add(i);
  }
  score -= Math.min(30, Math.floor(t.length / 4));
  return { score, indices: [...all].sort((a, b) => a - b) };
}

/**
 * Ranks items by the best of their text fields. Primary text is weighted fully,
 * extras (keywords, descriptions) at 60%. Empty query keeps input order.
 */
export function rank<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
  getExtra?: (item: T) => string[],
): Ranked<T>[] {
  if (!query.trim()) return items.map((item) => ({ item, score: 0, indices: [] }));
  const out: Ranked<T>[] = [];
  for (const item of items) {
    let m = fuzzyMatch(query, getText(item));
    if (!m && getExtra) {
      for (const x of getExtra(item)) {
        const e = fuzzyMatch(query, x);
        if (e && (!m || e.score * 0.6 > m.score)) m = { score: e.score * 0.6, indices: [] };
      }
    }
    if (m) out.push({ item, ...m });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Splits text into [chunk, highlighted] runs for rendering. */
export function highlightRuns(text: string, indices: number[]): Array<[string, boolean]> {
  const set = new Set(indices);
  const runs: Array<[string, boolean]> = [];
  Array.from(text).forEach((ch, i) => {
    const on = set.has(i);
    const last = runs[runs.length - 1];
    if (last && last[1] === on) last[0] += ch;
    else runs.push([ch, on]);
  });
  return runs;
}
