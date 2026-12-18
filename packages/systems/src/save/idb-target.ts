/**
 * idb-target.ts: the "This device" save target, kept in IndexedDB instead of localStorage
 *
 * Context: localStorage has a small quota and holds strings only, so a large document saved there can
 * fail silently. IndexedDB holds large values, and idbKeyValue (from @blue-design/core/storage) wraps it.
 * What it implements: createIdbTarget(kv) returns a local SaveTarget. save() writes the document; when
 * IndexedDB refuses the write (quota, private mode) the target throws, so the status line shows an error
 * instead of "saved". load() reads it back for a reload.
 * Gotcha: the local kind and label match createLocalTarget, so the status line treats both the same.
 */
import type { IdbKeyValue } from '@blue-design/core/storage';
import type { SaveDoc, SaveTarget } from './types';

export function createIdbTarget(kv: IdbKeyValue, prefix = 'doc:'): SaveTarget {
  return {
    kind: 'local',
    label: 'This device',
    durability: 1,
    async save(doc) {
      const ok = await kv.set(prefix + doc.id, doc);
      if (!ok) throw new Error('IndexedDB write failed');
    },
    async load(id) {
      return (await kv.get<SaveDoc>(prefix + id)) ?? null;
    },
  };
}
