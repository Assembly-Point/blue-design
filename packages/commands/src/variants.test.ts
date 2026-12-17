import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { variants } from './variants';

describe('variants', () => {
  it('has unique ids and every variant renders', () => {
    expect(new Set(variants.map((v) => v.id)).size).toBe(variants.length);
    for (const v of variants) expect(renderToString(v.render() as never).length).toBeGreaterThan(0);
  });
});
