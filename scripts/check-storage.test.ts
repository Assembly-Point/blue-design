import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script
import { findRawStorage } from './check-storage.mjs';

describe('raw storage check', () => {
  it('finds no raw localStorage or sessionStorage in the real code', () => {
    expect(findRawStorage()).toEqual([]);
  });

  it('flags code, ignores comments and tests, and allows the adapter and the first-paint line', () => {
    const base = mkdtempSync(join(tmpdir(), 'chk-'));
    const put = (p: string, text: string) => {
      mkdirSync(join(base, p, '..'), { recursive: true });
      writeFileSync(join(base, p), text);
    };
    put('packages/a/src/bad.ts', 'export const x = localStorage.getItem("k");\n');
    put('packages/a/src/bad2.ts', 'const s = window.sessionStorage;\n');
    put('packages/a/src/ok.ts', '// uses localStorage\n/** localStorage */\nexport const y = 1;\n');
    put('packages/a/src/ok.test.ts', 'localStorage.clear();\n');
    put('packages/core/src/storage/adapters.ts', 'localStorage.getItem("x");\n');
    put(
      'apps/s/index.html',
      '<script>localStorage.getItem("t");e.setAttribute("data-skin","x")</script>\n<script>sessionStorage.x</script>\n',
    );
    const found = findRawStorage(['packages', 'apps'], base) as string[];
    expect(found.map((l) => l.split(':').slice(0, 2).join(':')).sort()).toEqual([
      'apps/s/index.html:2',
      'packages/a/src/bad.ts:1',
      'packages/a/src/bad2.ts:1',
    ]);
  });
});
