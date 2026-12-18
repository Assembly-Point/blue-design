import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Pager } from './Pager';

const render = (locale: 'fr' | 'en', page: number) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(Pager, {
        pages: 12,
        page,
        onPageChange: () => undefined,
        renderPage: (index: number) => `slide ${index + 1}`,
      }),
    ),
  );

describe('Pager toolbar', () => {
  it('shows the position of page 3 of 12 in French', () => {
    expect(render('fr', 2)).toContain('Page 3 sur 12');
  });
  it('shows the position of page 3 of 12 in English', () => {
    expect(render('en', 2)).toContain('Page 3 of 12');
  });
});
