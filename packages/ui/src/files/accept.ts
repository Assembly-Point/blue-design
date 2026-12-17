/** What a drop zone or picker takes: '.png', 'image/*', 'image/png', or a list of those. */
export type Accept = string | readonly string[];

export interface FileLike {
  name: string;
  type: string;
}

/** Lowercased tokens, from 'image/*, .pdf' or ['image/*', '.pdf']. */
export function parseAccept(accept?: Accept): string[] {
  if (!accept) return [];
  const list = typeof accept === 'string' ? accept.split(',') : accept;
  return list.map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function extOf(name: string): string {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i).toLowerCase() : '';
}

/** True when the file matches any token; an empty accept takes everything. */
export function matchesAccept(file: FileLike, accept?: Accept): boolean {
  const tokens = parseAccept(accept);
  if (tokens.length === 0) return true;
  const type = file.type.toLowerCase();
  const ext = extOf(file.name);
  return tokens.some((t) => {
    if (t.startsWith('.')) return ext === t;
    if (t.endsWith('/*')) return type.startsWith(t.slice(0, -1));
    return type === t;
  });
}

/** Value for an <input accept> attribute. */
export function acceptAttr(accept?: Accept): string | undefined {
  const tokens = parseAccept(accept);
  return tokens.length ? tokens.join(',') : undefined;
}
