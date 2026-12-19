// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SettingsWindow } from './Settings';

afterEach(cleanup);

const base = {
  variant: 'scroll',
  section: 'language',
  onSection: () => {},
  lang: 'en',
  onLang: () => {},
  about: { name: 'Demo', version: 'v1' },
} as const;

/** Ids of the sections the scroll variant rendered (each is a <section id="set-...">). */
function renderedSections(container: HTMLElement): string[] {
  return [...container.querySelectorAll('section[id^="set-"]')].map((el) =>
    el.id.replace('set-', ''),
  );
}

describe('SettingsWindow sections prop', () => {
  it('shows every built-in section by default', () => {
    const { container } = render(<SettingsWindow {...base} />);
    expect(renderedSections(container)).toEqual([
      'appearance',
      'performance',
      'language',
      'shortcuts',
      'data',
      'experimental',
      'debug',
      'about',
    ]);
  });

  it('shows only the listed sections, in the usual order', () => {
    const { container } = render(
      <SettingsWindow {...base} sections={['about', 'language', 'appearance']} />,
    );
    expect(renderedSections(container)).toEqual(['appearance', 'language', 'about']);
  });
});
