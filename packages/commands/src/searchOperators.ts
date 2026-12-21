/**
 * searchOperators.ts: turns "key:value" words in a search box into removable chips.
 *
 * Context: people type "invoice year:2024 type:pdf" and expect two filter chips plus the free text
 * "invoice". Ported from vvd-photo-metadata's instant search, with its domain keys removed: the app
 * passes the keys it supports. The chip's remove button rewrites the input text, so the input stays
 * the single source of truth (and the URL can carry it as one `q` parameter).
 * What it implements: parseSearchOperators() splits input into free text and operators (values may
 * be quoted to hold spaces: author:"Jane Doe"), and removeOperator() deletes one operator from the
 * input text without disturbing the rest.
 * Gotcha: keys are matched case-insensitively against the allowed list; an unknown "word:thing"
 * stays free text, so typing a URL or a time (12:30) never becomes a chip.
 */
export interface SearchOperator {
  key: string;
  value: string;
  /** The exact text typed, for removal. */
  raw: string;
}
export interface ParsedSearch {
  text: string;
  operators: SearchOperator[];
}

const WORD = /(?:[^\s"]+:"[^"]*"|"[^"]*"|\S+)/g;

export function parseSearchOperators(input: string, keys: readonly string[]): ParsedSearch {
  const allowed = new Set(keys.map((k) => k.toLowerCase()));
  const operators: SearchOperator[] = [];
  const text: string[] = [];
  for (const word of input.match(WORD) ?? []) {
    const colon = word.indexOf(':');
    const key = colon > 0 ? word.slice(0, colon).toLowerCase() : '';
    const rest = colon > 0 ? word.slice(colon + 1) : '';
    if (allowed.has(key) && rest !== '') {
      const value =
        rest.startsWith('"') && rest.endsWith('"') && rest.length > 1 ? rest.slice(1, -1) : rest;
      operators.push({ key, value, raw: word });
    } else text.push(word);
  }
  return { text: text.join(' '), operators };
}

/** Input text with one operator removed (first exact match), whitespace tidied. */
export function removeOperator(input: string, op: SearchOperator): string {
  const at = input.indexOf(op.raw);
  if (at < 0) return input;
  return `${input.slice(0, at)}${input.slice(at + op.raw.length)}`.replace(/\s+/g, ' ').trim();
}
