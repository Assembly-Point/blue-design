import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

const trail: Crumb[] = [
  { id: 'a', label: 'Design', href: '/section/design', icon: 'I1' },
  { id: 'b', label: 'Layers', href: '/section/layers', icon: 'I2' },
  { id: 'c', label: 'Elements' },
];

const render = (locale: 'fr' | 'en', items: Crumb[]) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(Breadcrumbs, { items }),
    ),
  );

describe('Breadcrumbs', () => {
  it('names the nav in the active language', () => {
    expect(render('fr', trail)).toContain('aria-label="Fil d’Ariane"');
    expect(render('en', trail)).toContain('aria-label="Breadcrumbs"');
  });
  it('links every crumb but the last and marks the last as the current page', () => {
    const html = render('en', trail);
    expect(html).toContain('href="/section/design"');
    expect(html).toContain('href="/section/layers"');
    expect(html).toContain('aria-current="page"');
    expect(html.match(/<a /g)).toHaveLength(2);
  });
  it('folds a middle crumb with an icon to the icon on phones but keeps its name readable', () => {
    expect(render('en', trail)).toMatch(/max-md:sr-only[^>]*>Layers</);
  });
  it('keeps the name of a middle crumb that has no icon', () => {
    const html = render('en', [
      trail[0] as Crumb,
      { id: 'm', label: 'Middle', href: '/m' },
      trail[2] as Crumb,
    ]);
    expect(html).not.toMatch(/max-md:sr-only[^>]*>Middle</);
  });
  it('draws nothing for an empty trail', () => {
    expect(render('en', [])).toBe('');
  });
});
