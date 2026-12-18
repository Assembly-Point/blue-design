import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageSwitcher } from './LanguageSwitcher';
import { variants } from './variants';

const wrap = (locale: 'fr' | 'en', child: ReturnType<typeof createElement>) =>
  renderToString(createElement(I18nProvider, { initialLocale: locale, persist: false }, child));

describe('LanguageSwitcher', () => {
  it('renders in each variant with an icon', () => {
    for (const variant of ['toggle', 'dropdown', 'segmented'] as const)
      expect(wrap('fr', createElement(LanguageSwitcher, { variant }))).toContain('<svg');
  });
  it('names the other language in the current one', () => {
    expect(wrap('fr', createElement(LanguageSwitcher))).toContain('Passer en English');
    expect(wrap('en', createElement(LanguageSwitcher))).toContain('Switch to Français');
  });
  it('exposes the dropdown variant to the gallery', () => {
    const own = variants.filter((v) => v.component === 'LanguageSwitcher');
    expect(own).toHaveLength(1);
    for (const v of own) expect(renderToString(v.render() as never)).toContain('<svg');
  });
});
