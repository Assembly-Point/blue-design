import { describe, expect, it } from 'vitest';
import { firstLoadAssets, overBudget } from './check-bundle-lib.mjs';

describe('firstLoadAssets', () => {
  it('keeps the entry module, preloads and local stylesheets', () => {
    const html = `<head>
      <script type="module" crossorigin src="/design/assets/index-a.js"></script>
      <link rel="modulepreload" crossorigin href="/design/assets/vendor-b.js">
      <link rel="stylesheet" crossorigin href="/design/assets/index-c.css">
      <link rel="icon" href="/design/favicon.svg">
      <link rel="stylesheet" href="https://fonts.example/x.css">
      <script src="/design/legacy.js"></script>
    </head>`;
    expect(firstLoadAssets(html)).toEqual({
      js: ['/design/assets/index-a.js', '/design/assets/vendor-b.js'],
      css: ['/design/assets/index-c.css'],
    });
  });
});

describe('overBudget', () => {
  it('flags sizes above their limit and metrics with no limit', () => {
    expect(overBudget({ a: 10, b: 30, c: 5 }, { a: 10, b: 20 })).toEqual(['b', 'c']);
  });
  it('passes when every size is within its limit', () => {
    expect(overBudget({ a: 10 }, { a: 11 })).toEqual([]);
  });
});
