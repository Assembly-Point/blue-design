/**
 * variantPreview.ts: pure helpers behind the variant preview pages (/demo/variants and /demo/variant/<id>).
 *
 * Problem: a catalog variant (packages/<name>/src/variants.ts) is never mounted on a page, so nobody can
 * look at it or take a proof screenshot. These helpers turn the registry into a searchable, grouped
 * index and resolve the id in the URL back to one variant.
 * Gotcha: the id is the URL key, so build.mjs writes one static folder per id (demo/variant/<id>/).
 * Keep ids unique across packages; variantPreview.test.tsx fails when two share an id.
 */
import { previewId, type RegisteredVariant } from '@blue-design/variants';

export const VARIANT_ROUTE = '/demo/variant/$id';

/** Finds the variant whose preview page has this URL segment (see previewId). */
export const findVariant = (list: RegisteredVariant[], id: string): RegisteredVariant | undefined =>
  list.find((v) => previewId(v, list) === id);

/** Keeps the variants whose id, component, name, note or package contain every word of the query. */
export function filterVariants(list: RegisteredVariant[], query: string): RegisteredVariant[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return list;
  return list.filter((v) => {
    const haystack = [v.id, v.component, v.name, v.note, v.layer].join(' ').toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

/** Variants grouped by package (layer), in the registry's first-seen order. */
export function groupByLayer(list: RegisteredVariant[]): [string, RegisteredVariant[]][] {
  const groups = new Map<string, RegisteredVariant[]>();
  for (const v of list) {
    const group = groups.get(v.layer) ?? [];
    group.push(v);
    groups.set(v.layer, group);
  }
  return [...groups.entries()];
}

/** Light or dark, read from the URL (?mode=dark) so a link restores the preview. */
export type PreviewMode = 'light' | 'dark';
export const PREVIEW_WIDTHS = [390, 768, 1280] as const;
export type PreviewWidth = (typeof PREVIEW_WIDTHS)[number];

export function previewStateFrom(search: string): { mode: PreviewMode; width: PreviewWidth } {
  const params = new URLSearchParams(search);
  const width = Number(params.get('width'));
  return {
    mode: params.get('mode') === 'dark' ? 'dark' : 'light',
    width: (PREVIEW_WIDTHS as readonly number[]).includes(width) ? (width as PreviewWidth) : 1280,
  };
}
