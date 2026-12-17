import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script without types
import { scan } from '../scripts/find-hardcoded.mjs';
import { createI18n, I18nProvider } from './context';
import { format, placeholders } from './format';
import { LanguageSwitcher } from './LanguageSwitcher';
import { detectLocale, matchLocale } from './locale';
import { assertParity, defineMessages, parityIssues, translate } from './messages';
import { frTypography } from './typography';
import { uiMessages } from './ui-messages';
import { variants } from './variants';

const NB = ' ';

describe('frTypography', () => {
  it('puts a non-breaking space before a colon', () => {
    expect(frTypography('Nom : Alex')).toBe(`Nom${NB}: Alex`);
  });
  it('leaves a colon without space alone (times, urls)', () => {
    expect(frTypography('12:30 https://a.ca')).toBe('12:30 https://a.ca');
  });
  it('removes the space before ? ! ;', () => {
    expect(frTypography('Vraiment ? Oui ! Non ; peut-être')).toBe('Vraiment? Oui! Non; peut-être');
  });
  it('pads guillemets with non-breaking spaces', () => {
    expect(frTypography('« bonjour »')).toBe(`«${NB}bonjour${NB}»`);
    expect(frTypography('«bonjour»')).toBe(`«${NB}bonjour${NB}»`);
  });
  it('uses typographic apostrophes', () => {
    expect(frTypography("l'été d'Alex")).toBe('l’été d’Alex');
  });
});

describe('format', () => {
  it('interpolates', () => {
    expect(format('Salut {name}', { name: 'Alex' }, 'en')).toBe('Salut Alex');
  });
  it('throws on a missing value', () => {
    expect(() => format('Hi {name}', {}, 'en')).toThrow(/name/);
  });
  const en = '{n, plural, =0 {No files} one {# file} other {# files}}';
  it('plurals in English', () => {
    expect(format(en, { n: 0 }, 'en')).toBe('No files');
    expect(format(en, { n: 1 }, 'en')).toBe('1 file');
    expect(format(en, { n: 1234 }, 'en')).toBe('1,234 files');
  });
  it('treats 0 and 1 as singular in French', () => {
    const fr = '{n, plural, one {# fichier} other {# fichiers}}';
    expect(format(fr, { n: 0 }, 'fr')).toBe('0 fichier');
    expect(format(fr, { n: 1 }, 'fr')).toBe('1 fichier');
    expect(format(fr, { n: 2 }, 'fr')).toBe('2 fichiers');
  });
  it('select with other fallback and nested interpolation', () => {
    const s = '{g, select, f {Elle, {name}} other {Iel, {name}}}';
    expect(format(s, { g: 'f', name: 'A' }, 'en')).toBe('Elle, A');
    expect(format(s, { g: 'x', name: 'A' }, 'en')).toBe('Iel, A');
  });
  it('applies typography to the template, not to values', () => {
    expect(format('Total : {v}', { v: 'a ?' }, 'fr')).toBe(`Total${NB}: a ?`);
  });
  it('lists placeholders, including nested ones', () => {
    expect(placeholders('{n, plural, one {# {thing}} other {# x}} {who}')).toEqual([
      'n',
      'thing',
      'who',
    ]);
  });
});

describe('locale detection', () => {
  it('matches regional tags', () => {
    expect(matchLocale('fr-CA')).toBe('fr');
    expect(matchLocale('EN-us')).toBe('en');
    expect(matchLocale('de')).toBeUndefined();
  });
  it('prefers URL, then storage, then browser, then fr', () => {
    expect(detectLocale({ search: '?lang=en', stored: 'fr', languages: ['fr'] })).toBe('en');
    expect(detectLocale({ search: '?lang=zz', stored: 'en', languages: ['fr'] })).toBe('en');
    expect(detectLocale({ stored: null, languages: ['de', 'en-GB'] })).toBe('en');
    expect(detectLocale({ languages: ['de'] })).toBe('fr');
    expect(detectLocale({})).toBe('fr');
  });
});

describe('messages', () => {
  const m = defineMessages(
    { hello: 'Bonjour {name}', count: '{n, plural, one {# chose} other {# choses}}' },
    { hello: 'Hello {name}', count: '{n, plural, one {# thing} other {# things}}' },
  );
  it('translates per locale', () => {
    expect(translate(m, 'fr', 'hello', { name: 'A' })).toBe('Bonjour A');
    expect(translate(m, 'en', 'count', { n: 3 })).toBe('3 things');
  });
  it('passes parity', () => {
    expect(parityIssues(m)).toEqual([]);
    expect(() => assertParity(m)).not.toThrow();
  });
  it('the package own catalog passes parity', () => {
    expect(parityIssues(uiMessages)).toEqual([]);
  });
  it('fails parity on a missing key, empty text or changed placeholders', () => {
    const bad = {
      fr: { a: 'x', b: 'y {n}', c: '', d: 'seul' },
      en: { a: 'x', b: 'y {count}', c: 'z' },
    };
    const issues = parityIssues(bad);
    expect(issues.map((i) => `${i.key}:${i.problem}`)).toEqual([
      'b:placeholders',
      'c:empty',
      'd:missing-en',
    ]);
    expect(() => assertParity(bad)).toThrow(/parity failed/);
    expect(parityIssues({ fr: {}, en: { z: 'z' } })[0]?.problem).toBe('missing-fr');
  });
  it('rejects missing and extra keys at compile time', () => {
    // @ts-expect-error en lacks "b"
    defineMessages({ a: 'a', b: 'b' }, { a: 'a' });
    // @ts-expect-error en has an unknown key
    defineMessages({ a: 'a' }, { a: 'a', z: 'z' });
  });
});

const hiMessages = defineMessages({ hi: 'Salut {n}' }, { hi: 'Hi {n}' });
const { useT, T } = createI18n(hiMessages);
const Probe = () => createElement('span', null, useT()('hi', { n: 2 }));

describe('React bindings', () => {
  const wrap = (locale: 'fr' | 'en', child: ReturnType<typeof createElement>) =>
    renderToString(createElement(I18nProvider, { initialLocale: locale, persist: false }, child));

  it('useT follows the provider locale', () => {
    expect(wrap('fr', createElement(Probe))).toContain('Salut 2');
    expect(wrap('en', createElement(Probe))).toContain('Hi 2');
  });
  it('<T> renders the message', () => {
    expect(wrap('en', createElement(T, { id: 'hi', values: { n: 5 } }))).toContain('Hi 5');
  });
  it('LanguageSwitcher renders in each variant with an icon', () => {
    for (const variant of ['toggle', 'dropdown', 'segmented'] as const) {
      const html = wrap('fr', createElement(LanguageSwitcher, { variant }));
      expect(html).toContain('<svg');
    }
    expect(wrap('fr', createElement(LanguageSwitcher))).toContain('Passer en English');
    expect(wrap('en', createElement(LanguageSwitcher))).toContain('Switch to Français');
  });
  it('exports three variants that render', () => {
    expect(variants).toHaveLength(3);
    for (const v of variants) expect(renderToString(v.render() as never)).toContain('<svg');
  });
});

describe('find-hardcoded scan', () => {
  it('flags text and attributes, ignores expressions and marked lines', () => {
    const src = [
      '<button title="Save file">Enregistrer</button>',
      '<input placeholder="Search" />',
      '<p>{t("x")}</p>',
      '<p>Hello</p> {/* i18n-ignore */}',
      '<div className="flex" data-x="ok" />',
    ].join('\n');
    const hits = scan(src).map((h: { line: number; kind: string }) => `${h.line}:${h.kind}`);
    expect(hits).toEqual(['1:title', '1:text', '2:placeholder']);
  });
});

describe('missing keys', () => {
  it('falls back to the other language and reports once per key and language', async () => {
    const { setMissingKeyHandler } = await import('./messages');
    const seen: string[] = [];
    setMissingKeyHandler(({ key, locale, fallback }) => seen.push(`${locale}:${key}:${fallback}`));
    const m = { fr: { a: 'Un' }, en: {} } as unknown as Parameters<typeof translate>[0];
    expect(translate(m, 'en', 'a')).toBe('Un');
    expect(translate(m, 'en', 'a')).toBe('Un');
    expect(translate(m, 'en', 'zzz')).toBe('zzz');
    expect(seen).toEqual(['en:a:other', 'en:zzz:key']);
    setMissingKeyHandler(undefined);
  });
});
