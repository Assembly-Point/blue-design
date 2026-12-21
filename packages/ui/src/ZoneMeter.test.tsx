import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ZoneMeter } from './ZoneMeter';

const render = (locale: 'fr' | 'en', props: Parameters<typeof ZoneMeter>[0]) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: locale, persist: false },
      createElement(ZoneMeter, props),
    ),
  );

const base = {
  label: 'Sharpness',
  valueText: '0.82 px',
  min: 0,
  max: 2,
  good: [0, 1] as const,
  warn: [0, 1.5] as const,
};

describe('ZoneMeter', () => {
  it('exposes a meter whose value text carries the level in words, not only colour', () => {
    const html = render('en', { ...base, value: 0.82 });
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-valuenow="0.82"');
    expect(html).toContain('aria-valuetext="0.82 px, in range"');
    expect(html).toContain('data-level="good"');
  });
  it('says watch inside the warning range and out of range beyond it, in French too', () => {
    const warn = render('fr', { ...base, value: 1.2, valueText: '1,2 px' });
    expect(warn).toContain('aria-valuetext="1,2 px, à surveiller"');
    const bad = render('fr', { ...base, value: 1.9, valueText: '1,9 px' });
    expect(bad).toContain('aria-valuetext="1,9 px, hors plage"');
    expect(bad).toContain('data-level="bad"');
  });
  it('judges nothing without zones and keeps the value text as is', () => {
    const html = render('en', { label: 'Frames', value: 40, valueText: '40' });
    expect(html).toContain('data-level="neutral"');
    expect(html).toContain('aria-valuetext="40"');
  });
  it('places the marker by percent and clamps aria-valuenow to the scale', () => {
    const html = render('en', { ...base, value: 5, valueText: '5 px' });
    expect(html).toContain('left:100%');
    expect(html).toContain('aria-valuenow="2"');
  });
  it('shows the started-at tick only after the value moved away from it', () => {
    expect(render('en', { ...base, value: 1.2, startedAt: 0.2 })).toContain('data-part="started"');
    expect(render('en', { ...base, value: 1.2, startedAt: 1.19 })).not.toContain(
      'data-part="started"',
    );
  });
});
