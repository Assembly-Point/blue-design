// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemePicker } from './ThemePicker';
import { SKINS } from './theme';

afterEach(cleanup);

/** Skin choices are the radios inside the group labelled with the skin label. */
function skinRadioCount(container: HTMLElement): number {
  const group = container.querySelector('[role="radiogroup"], fieldset');
  return group ? group.querySelectorAll('input[type="radio"], button').length : 0;
}

describe('ThemePicker skins prop', () => {
  it('offers every skin by default', () => {
    const { container } = render(<ThemePicker variant="list" locale="en" />);
    const labels = container.textContent ?? '';
    expect(labels).toContain('Assembly Point');
    expect(skinRadioCount(container)).toBeGreaterThanOrEqual(SKINS.length);
  });

  it('lists only the given skins', () => {
    const { container } = render(
      <ThemePicker variant="list" locale="en" skins={['assembly-point', 'default']} />,
    );
    const text = container.textContent ?? '';
    expect(text).toContain('Assembly Point');
    expect(text).not.toContain('Retro');
  });

  it('hides the style list when only one skin is offered', () => {
    const { container } = render(
      <ThemePicker variant="list" locale="en" skins={['assembly-point']} />,
    );
    expect(container.textContent ?? '').not.toContain('Assembly Point');
  });
});
