import { afterEach, describe, expect, it } from 'vitest';
import { ripple, rippleStyle } from './ripple';

function host(token?: string): HTMLElement {
  const el = document.createElement('button');
  if (token !== undefined) el.style.setProperty('--ap-ripple', token);
  document.body.append(el);
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ripple', () => {
  it('follows the skin token: wave for Aero skins, soft for anything else', () => {
    expect(rippleStyle(host('wave'))).toBe('wave');
    expect(rippleStyle(host('soft'))).toBe('soft');
    expect(rippleStyle(host())).toBe('soft');
    expect(rippleStyle(host('sparkly'))).toBe('soft');
  });

  it('draws bouncing rings in wave and a single circle in soft', () => {
    const wave = host('wave');
    ripple(wave, 5, 5);
    const waveLayer = wave.querySelector<HTMLElement>('.blue-design-ripple-layer');
    expect(waveLayer?.dataset.ripple).toBe('wave');
    expect(waveLayer?.querySelectorAll('.blue-design-ring').length).toBe(10);

    const soft = host('soft');
    ripple(soft, 5, 5);
    const softLayer = soft.querySelector<HTMLElement>('.blue-design-ripple-layer');
    expect(softLayer?.dataset.ripple).toBe('soft');
    expect(softLayer?.querySelectorAll('.blue-design-ring').length).toBe(1);
  });

  it('removes its layer once the animation ends', async () => {
    const el = host('wave');
    ripple(el);
    await Promise.resolve();
    await Promise.resolve();
    expect(el.querySelector('.blue-design-ripple-layer')).toBeNull();
  });
});
