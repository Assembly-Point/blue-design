import { I18nProvider, useLocale } from '@blue-design/i18n/core';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

/** jsdom has no layout: a button measures 10 px per character plus 40 px of padding. */
function stubLayout() {
  return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const width = (this.textContent?.length ?? 0) * 10 + 40;
    return { width, height: 36, x: 0, y: 0, top: 0, left: 0, right: width, bottom: 36 } as DOMRect;
  });
}

/** Same shape as the language toggle: the label is the other language's short name. */
function Toggle() {
  const { locale, setLocale } = useLocale();
  const other = locale === 'fr' ? 'en' : 'fr';
  return (
    <Button onClick={() => setLocale(other)} icon={<i />}>
      {locale === 'fr' ? 'English' : 'FR'}
    </Button>
  );
}

describe('Button width lock', () => {
  beforeEach(() => {
    stubLayout();
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('keeps the width when a label changes to a shorter one', () => {
    const { rerender } = render(
      <I18nProvider initialLocale="en" persist={false}>
        <Button icon={<i />}>Copy for AI</Button>
      </I18nProvider>,
    );
    const button = screen.getByRole('button');
    const minWidth = button.style.minWidth;
    expect(minWidth).toBe('150px');
    rerender(
      <I18nProvider initialLocale="en" persist={false}>
        <Button icon={<i />}>Copied</Button>
      </I18nProvider>,
    );
    expect(button.style.minWidth).toBe(minWidth);
  });

  it('widens to a longer label instead of cutting it (Pause after Play)', () => {
    const { rerender } = render(
      <I18nProvider initialLocale="en" persist={false}>
        <Button icon={<i />}>Play</Button>
      </I18nProvider>,
    );
    const button = screen.getByRole('button');
    expect(button.style.minWidth).toBe('80px');
    rerender(
      <I18nProvider initialLocale="en" persist={false}>
        <Button icon={<i />}>Pause</Button>
      </I18nProvider>,
    );
    expect(button.style.minWidth).toBe('90px');
    expect(button.style.width).toBe('');
    expect(button.style.maxWidth).toBe('');
    expect(button.querySelector('span')?.style.fontSize).toBe('');
    expect(button.querySelector('span')?.className).not.toMatch(/truncate|text-ellipsis/);
  });

  it('never cuts a label, whatever its length', () => {
    render(
      <I18nProvider initialLocale="en" persist={false}>
        <Button icon={<i />}>Enregistrer la progression du projet</Button>
      </I18nProvider>,
    );
    const label = screen.getByRole('button').querySelector('span');
    expect(label?.className).not.toMatch(/truncate|text-ellipsis|overflow-hidden/);
    expect(label?.style.fontSize).toBe('');
  });

  it('measures a longer label again after the language changes', () => {
    render(
      <I18nProvider initialLocale="en" persist={false}>
        <Toggle />
      </I18nProvider>,
    );
    const button = screen.getByRole('button');
    // "FR" locked the button at 60 px; "English" needs 110 px.
    expect(button.style.minWidth).toBe('60px');
    act(() => button.click());
    expect(button.textContent).toBe('English');
    expect(button.style.minWidth).toBe('110px');
    expect(button.querySelector('span')?.style.fontSize).toBe('');
  });
});
