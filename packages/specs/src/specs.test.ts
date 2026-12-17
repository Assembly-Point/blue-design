import { readFileSync } from 'node:fs';
import { type ComponentSpec, SPEC_STATES, specIssues, specManifest } from '@apds/core';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BUILTIN_SPECS } from './builtin';
import { specToReact } from './react';
import { variants } from './variants';

describe('the spec contract', () => {
  it('every builtin spec answers every state, a11y, wiki and variant requirement', () => {
    expect(BUILTIN_SPECS.flatMap((s) => specIssues(s))).toEqual([]);
  });

  it('ids are unique and every variant renders markup', () => {
    const ids = BUILTIN_SPECS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(variants.length).toBe(BUILTIN_SPECS.reduce((n, s) => n + s.variants.length, 0));
    for (const v of variants) {
      const html = renderToStaticMarkup(createElement('div', null, v.render({} as never)));
      expect(html.length, `${v.component}/${v.id}`).toBeGreaterThan(12);
    }
  });

  it('reports a spec that is missing states, a11y notes or French copy', () => {
    const bad = {
      ...BUILTIN_SPECS[0],
      states: { empty: 'x', loading: '', error: 'x', disabled: 'x' },
      a11y: [],
      wiki: { en: 'x', fr: '' },
      i18nKeys: ['nope.key'],
    } as ComponentSpec;
    const issues = specIssues(bad, new Set(['ok.key']));
    expect(issues.join('\n')).toContain('missing state "loading"');
    expect(issues.join('\n')).toContain('a11y');
    expect(issues.join('\n')).toContain('en and fr');
    expect(issues.join('\n')).toContain('unknown i18n key "nope.key"');
    expect(SPEC_STATES).toHaveLength(4);
  });

  it('the manifest lists every spec with its props, variants and states', () => {
    const m = specManifest(BUILTIN_SPECS);
    expect(m.components.map((c) => c.id)).toEqual(BUILTIN_SPECS.map((s) => s.id));
    const button = m.components.find((c) => c.id === 'button');
    expect(button?.props.find((p) => p.name === 'variant')?.type).toBe(
      'primary | secondary | ghost',
    );
    expect(button?.props.find((p) => p.name === 'label')?.default).toBe('Button');
    expect(JSON.parse(JSON.stringify(m))).toEqual(m);
  });

  it('props that fail the schema fall back to the defaults when rendered', () => {
    const text = BUILTIN_SPECS.find((s) => s.id === 'text') as ComponentSpec;
    const html = renderToStaticMarkup(
      createElement('div', null, specToReact(text, { size: 'huge' })),
    );
    expect(html).toContain('font-size:16px');
  });

  it('el() holds no user-facing literals: words come from props or message keys', () => {
    const src = readFileSync(new URL('./builtin.ts', import.meta.url), 'utf8');
    const els = src
      .split(/\n {2}el: /)
      .slice(1)
      .map((chunk) => chunk.split(/\n\}\);/)[0] ?? '');
    expect(els.length).toBe(BUILTIN_SPECS.length);
    for (const body of els) {
      expect(body).not.toMatch(/\btext:\s*['"`]/);
      expect(body).not.toMatch(/>[A-Za-z][^<$]*</);
    }
  });
});
