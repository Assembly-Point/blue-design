import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VolumeIcon } from './VolumeIcon';
import { VvdIcon } from './VvdIcon';
import { VOLUME_GLYPHS } from './volumeGlyphs';
import icons from './vvd-icons.json';

describe('VOLUME_GLYPHS', () => {
  it('match vvd-icons.json exactly, so the copy never drifts from the icon set', () => {
    const all = icons as unknown as Record<string, { els: unknown[] }>;
    for (const [name, els] of Object.entries(VOLUME_GLYPHS)) {
      expect(els, name).toEqual(all[name]?.els);
    }
  });

  it('VolumeIcon draws the same SVG as VvdIcon at every level', () => {
    for (const [value, name] of [
      [0, 'volume-off'],
      [20, 'volume'],
      [50, 'volume-high'],
      [90, 'volume-max'],
    ] as const) {
      const a = render(<VolumeIcon value={value} />).container.innerHTML;
      const b = render(<VvdIcon name={name} />).container.innerHTML;
      expect(a, name).toBe(b);
    }
  });
});
