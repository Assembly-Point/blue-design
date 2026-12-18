// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { BUILTIN_SPECS } from '@blue-design/specs';
import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, it } from 'vitest';
import { registerElements } from './elements';
import { exportHtml } from './export';
import { emptyProject, makeNode } from './model';

const axeSource = readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8',
);

beforeAll(registerElements);

/** Parses the exported page and runs axe on it. Colour contrast needs layout, which jsdom lacks. */
async function audit(html: string) {
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  dom.window.eval(axeSource);
  const axe = (
    dom.window as unknown as {
      axe: {
        run: (
          c: unknown,
          o: unknown,
        ) => Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
      };
    }
  ).axe;
  const res = await axe.run(dom.window.document, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return { doc: dom.window.document, violations: res.violations.map((v) => v.id) };
}

describe('exported HTML for every spec', () => {
  for (const spec of BUILTIN_SPECS) {
    it(`${spec.id}: parses and passes axe in every variant`, async () => {
      const root = spec.variants.map((v) => ({
        ...makeNode(spec.id, { ...spec.defaults, ...spec.demo, ...v.props }),
        children: spec.container ? [makeNode('text', { text: 'Child' })] : [],
      }));
      const { doc, violations } = await audit(exportHtml({ ...emptyProject(), root }));
      expect(doc.querySelector('parsererror')).toBeNull();
      expect(doc.querySelectorAll('.ap-page > *').length).toBeGreaterThanOrEqual(1);
      expect(violations).toEqual([]);
    });
  }
});
