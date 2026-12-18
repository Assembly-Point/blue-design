/**
 * registry.ts: turns the variant modules found across packages into one flat, ordered list
 *
 * Context: each package (ui, feedback, systems and so on) describes its design options in a
 * variants file. The gallery need one list of all of them, in a stable order,
 * with no duplicates. This file is the pure step between "many modules" and "one list".
 * What it implements: buildRegistry() takes the module map Vite's import.meta.glob gives us, reads
 * each module's `variants` array, skips malformed entries, drops duplicates by key, and tags each
 * entry with its layer (the package folder name). variantKey() builds `component/id`, the key the
 * decisions are stored under. componentsOf() lists component names in first-seen order.
 * Gotcha: paths are sorted before reading, so the first package wins a duplicate key, every time.
 * Pure on purpose, so it can be unit tested with a plain object instead of a real glob.
 */
import type { RegisteredVariant, VariantMeta } from './types';

export const variantKey = (v: Pick<VariantMeta, 'component' | 'id'>): string =>
  `${v.component}/${v.id}`;

/** Folder name of a package from a glob path such as `../../ui/src/variants.ts`. */
export function layerOf(path: string): string {
  const m = /\.\.\/([^/]+)\/(?:src\/)?variants\.tsx?$/.exec(path);
  return m?.[1] ?? 'unknown';
}

/** Turns glob results into a flat, de-duplicated, ordered list. Pure, so it can be tested. */
export function buildRegistry(modules: Record<string, unknown>): RegisteredVariant[] {
  const seen = new Set<string>();
  const out: RegisteredVariant[] = [];
  for (const path of Object.keys(modules).sort()) {
    const list = (modules[path] as { variants?: unknown }).variants;
    if (!Array.isArray(list)) continue;
    const layer = layerOf(path);
    for (const raw of list as VariantMeta[]) {
      if (!raw || typeof raw.id !== 'string' || typeof raw.component !== 'string') continue;
      const key = variantKey(raw);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...raw, layer, key });
    }
  }
  return out;
}

/** Component names in first-seen order. */
export const componentsOf = (variants: RegisteredVariant[]): string[] => [
  ...new Set(variants.map((v) => v.component)),
];

/**
 * The URL segment of one variant's preview page: its id, or `<layer>-<id>` when another package
 * uses the same id (for example `demo`), so every preview page has its own address.
 */
export function previewId(v: RegisteredVariant, list: RegisteredVariant[]): string {
  const clashes = list.filter((x) => x.id === v.id).length > 1;
  return clashes ? `${v.component}-${v.id}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase() : v.id;
}
