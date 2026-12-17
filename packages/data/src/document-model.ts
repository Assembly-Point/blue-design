/** Pure document storage: a title and sanitized rich-text HTML in a KeyValueStore. No React import. */
import type { KeyValueStore } from './entity-store';

export interface DocumentState {
  title: string;
  /** Sanitized HTML from the editor: only the tags in ALLOWED_TAGS, never attributes. */
  html: string;
  /** ISO time of the last autosave, or null for a new document. */
  updated: string | null;
}

const ALLOWED_TAGS = new Set([
  'b',
  'i',
  'u',
  'strong',
  'em',
  'h1',
  'h2',
  'h3',
  'p',
  'br',
  'div',
  'ul',
  'ol',
  'li',
]);

/**
 * Keeps whitelisted tags without attributes, drops every other tag, and escapes stray `<`.
 * Text is never executed: the output is only meant for contenteditable or innerHTML of trusted tags.
 */
export function sanitizeHtml(html: string): string {
  return html.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^<>]*>|</g,
    (match, slash: string, name?: string) => {
      if (!name) return '&lt;';
      const tag = name.toLowerCase();
      return ALLOWED_TAGS.has(tag) ? `<${slash}${tag}>` : '';
    },
  );
}

export function emptyDocument(title = ''): DocumentState {
  return { title, html: '', updated: null };
}

/** Reads a saved document. A missing or corrupt value falls back to an empty document. */
export function readDocument(store: KeyValueStore, key: string, title = ''): DocumentState {
  const raw = store.getItem(key);
  if (!raw) return emptyDocument(title);
  try {
    const value = JSON.parse(raw) as Partial<DocumentState> | null;
    if (value && typeof value.title === 'string' && typeof value.html === 'string') {
      return {
        title: value.title,
        html: sanitizeHtml(value.html),
        updated: typeof value.updated === 'string' ? value.updated : null,
      };
    }
  } catch {
    // Corrupt value: fall through to an empty document.
  }
  return emptyDocument(title);
}

export function writeDocument(store: KeyValueStore, key: string, doc: DocumentState): void {
  store.setItem(
    key,
    JSON.stringify({ title: doc.title, html: sanitizeHtml(doc.html), updated: doc.updated }),
  );
}

/** Words in the document body, counting text only. */
export function wordCount(html: string): number {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}
