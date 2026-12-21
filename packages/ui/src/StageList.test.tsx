import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StageList, type StageListProps } from './StageList';

const render = (locale: 'fr' | 'en', props: StageListProps) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(StageList, props),
    ),
  );

const stages: StageListProps['stages'] = [
  { id: 'a', label: 'Fetch', state: 'done', detail: '12 found' },
  { id: 'b', label: 'Analyse', state: 'active' },
  { id: 'c', label: 'Save', state: 'todo' },
];

describe('StageList', () => {
  it('names the list and spells each state out for screen readers, in English', () => {
    const html = render('en', { stages, label: 'Refresh steps' });
    expect(html).toContain('aria-label="Refresh steps"');
    expect(html).toContain('Fetch<span class="sr-only">, done</span>');
    expect(html).toContain('Analyse<span class="sr-only">, running</span>');
    expect(html).toContain('Save<span class="sr-only">, waiting</span>');
  });
  it('speaks French when the page is in French', () => {
    const html = render('fr', { stages, label: 'Étapes' });
    expect(html).toContain(', terminé</span>');
    expect(html).toContain(', en cours</span>');
  });
  it('marks the running stage as the current step and stills its spinner for reduced motion', () => {
    const html = render('en', { stages, label: 'Steps' });
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toContain('motion-reduce:animate-none');
  });
  it('shows the detail only on rows that have one', () => {
    const html = render('en', { stages, label: 'Steps' });
    expect(html.match(/tabular-nums/g)).toHaveLength(1);
    expect(html).toContain('>12 found<');
  });
  it('announces changes politely only when asked to', () => {
    expect(render('en', { stages, label: 'Steps', live: true })).toContain('aria-live="polite"');
    expect(render('en', { stages, label: 'Steps' })).not.toContain('aria-live');
  });
});
