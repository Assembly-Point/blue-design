/**
 * nested.ts: declare grouped strings (`m.errors.timeout`) as one flat, registered catalog
 *
 * Context: some components read their text as a tree (`m.tones[tone]`). The catalog itself stays
 * flat (dotted keys), so the parity test, the missing-key log and the check script treat it like
 * every other catalog. Use defineNested for such trees; use defineMessages for flat tables.
 * Gotcha: a tree holds strings and objects only, and a key never contains a dot.
 */
import type { Locale } from './locale';
import { type Messages, registerCatalog } from './messages';

export type MessageTree = { [key: string]: string | MessageTree };

function flatten(tree: MessageTree, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else Object.assign(out, flatten(v, key));
  }
  return out;
}

function unflatten(flat: Record<string, string>): MessageTree {
  const root: MessageTree = {};
  for (const [key, text] of Object.entries(flat)) {
    const parts = key.split('.');
    let node = root;
    for (const p of parts.slice(0, -1)) {
      node[p] ??= {};
      node = node[p] as MessageTree;
    }
    node[parts[parts.length - 1] as string] = text;
  }
  return root;
}

export interface NestedMessages<T extends MessageTree> {
  messages: Messages;
  /** The strings of one language as the original tree. */
  at: (locale: Locale) => T;
}

/** Register a tree of strings in both languages; French is the source and English has its shape. */
export function defineNested<T extends MessageTree>(
  name: string,
  tables: { fr: T; en: T },
): NestedMessages<T> {
  const messages = registerCatalog(name, {
    fr: flatten(tables.fr),
    en: flatten(tables.en),
  });
  const views = new Map<Locale, T>();
  return {
    messages,
    at: (locale) => {
      let v = views.get(locale);
      if (!v) {
        // Missing English keys fall back to French so a half-translated tree still renders.
        v = unflatten({ ...messages.fr, ...messages[locale] }) as T;
        views.set(locale, v);
      }
      return v;
    },
  };
}
