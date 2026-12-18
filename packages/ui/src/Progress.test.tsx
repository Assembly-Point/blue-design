import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Progress } from './Progress';

const render = (locale: 'fr' | 'en', props: Parameters<typeof Progress>[0]) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(Progress, props),
    ),
  );

describe('Progress with count and time left', () => {
  it('shows the count, the time left and the matching aria value text in French', () => {
    const html = render('fr', {
      label: 'Diagrammes',
      value: 10,
      max: 20,
      count: true,
      remainingMs: 10_000,
    });
    expect(html).toContain('aria-valuenow="10"');
    expect(html).toContain('10 sur 20, environ 10 s restant');
    expect(html).toContain('aria-valuetext="10 sur 20, environ 10 s restant"');
    expect(html).toContain('50\u00a0%');
  });
  it('says it is estimating while there is no rate yet, in English', () => {
    const html = render('en', {
      label: 'Diagrams',
      value: 0,
      max: 29,
      count: true,
      remainingMs: null,
    });
    expect(html).toContain('0 of 29, estimating time left');
  });
  it('reports done and failed states instead of a count', () => {
    expect(render('en', { label: 'Export', value: 29, max: 29, status: 'done' })).toContain('Done');
    expect(render('fr', { label: 'Export', value: 3, max: 29, status: 'error' })).toContain(
      'Échec',
    );
  });
  it('keeps indeterminate work without a number', () => {
    const html = render('en', { label: 'Export', count: true });
    expect(html).not.toContain('aria-valuenow');
    expect(html).toContain('Working…');
  });
  it('keeps the plain bar when no detail is asked for', () => {
    const html = render('en', { label: 'Export', value: 40 });
    expect(html).not.toContain('aria-valuetext');
  });
});
