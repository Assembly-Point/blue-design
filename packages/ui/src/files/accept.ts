/**
 * accept.ts: deciding whether a file is allowed, the same way the picker and the drop zone do.
 *
 * Where it lives: packages/ui/src/files, the file-handling toolkit used by every app that
 * takes uploads (drop zones, pickers, imports). The rules here are pure functions, so they
 * are easy to test and do not touch the DOM.
 *
 * What it gives you: an Accept value (for example '.png', 'image/*', or a list of those),
 * parseAccept() to turn it into lowercase tokens, matchesAccept(file) to test one file,
 * extOf() to read a file extension, and acceptAttr() to build the accept attribute of an
 * <input type="file">. An empty accept takes every file.
 *
 * Worth knowing: matching uses the file's MIME type and its extension, so a file renamed
 * to .png but really a PDF can still pass a '.png' rule. Check real content before you trust it.
 */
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
