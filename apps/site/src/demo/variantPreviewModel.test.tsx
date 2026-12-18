import { collectVariants, previewId } from '@blue-design/variants';
import { describe, expect, it } from 'vitest';
import { filterVariants, findVariant, groupByLayer } from './variantPreviewModel';

const ctx = { mode: 'light' as const, skin: 'default', lang: 'fr' as const, scale: 100 };
const all = collectVariants();

describe('variant preview catalogue', () => {
  it('gives every variant its own preview page address that resolves back to it', () => {
    expect(all.length).toBeGreaterThan(50);
    const slugs = all.map((v) => previewId(v, all));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const v of all) expect(findVariant(all, previewId(v, all))).toBe(v);
  });

  it('gives every variant a renderable node, never an empty box', () => {
    for (const v of all) {
      const node = v.render(ctx);
      expect(node, v.id).not.toBeNull();
      expect(node, v.id).not.toBeUndefined();
    }
  });

  it('includes the variants that used to be invisible', () => {
    for (const id of ['inspector-docked', 'job-queue-panel', 'shell-frame']) {
      expect(findVariant(all, id), id).toBeDefined();
    }
  });

  it('filters by every word of the query and groups by package', () => {
    const hits = filterVariants(all, 'job queue');
    expect(hits.map((v) => v.id)).toContain('job-queue-panel');
    expect(hits.every((v) => /job/i.test(v.component + v.name + v.id + v.note))).toBe(true);
    expect(filterVariants(all, '   ')).toHaveLength(all.length);
    const groups = groupByLayer(all);
    expect(groups.reduce((n, [, list]) => n + list.length, 0)).toBe(all.length);
  });
});
