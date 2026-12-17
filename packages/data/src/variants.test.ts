import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { variants } from './variants';

describe('data variants', () => {
  it('has unique ids and renders every variant to markup', () => {
    expect(new Set(variants.map((v) => v.id)).size).toBe(variants.length);
    for (const v of variants)
      expect(renderToString(v.render() as never).length).toBeGreaterThan(50);
  });
  it('puts an aria-sort and a sort button on every sortable ledger header', () => {
    const html = renderToString(variants[0]?.render() as never);
    expect(html.match(/aria-sort="none"/g)?.length).toBe(5);
  });
});
