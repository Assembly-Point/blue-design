import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Lightbox } from './Lightbox';

const render = (locale: 'fr' | 'en') =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(Lightbox, {
        open: true,
        onClose: () => undefined,
        src: 'diagram.svg',
        alt: 'Sample',
        title: 'Title',
      }),
    ),
  );

describe('Lightbox', () => {
  it('shows the zoom controls and the fitted level in French', () => {
    const html = render('fr');
    expect(html).toContain('Agrandir');
    expect(html).toContain('Réduire');
    expect(html).toContain('Zoom 100');
  });

  it('shows the zoom controls in English', () => {
    const html = render('en');
    expect(html).toContain('Zoom in');
    expect(html).toContain('Zoom out');
    expect(html).toContain('Zoom 100%');
  });
});
