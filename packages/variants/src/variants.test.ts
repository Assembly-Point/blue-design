import { describe, expect, it } from 'vitest';
import { buildRegistry, layerOf } from './registry';

const v = (component: string, id: string) => ({
  id,
  component,
  name: id,
  note: '',
  render: () => null,
});

describe('registry', () => {
  it('reads the layer from the glob path and drops duplicates and junk', () => {
    expect(layerOf('../../ui/src/variants.ts')).toBe('ui');
    expect(layerOf('../../charts/variants.tsx')).toBe('charts');
    const list = buildRegistry({
      '../../ui/src/variants.ts': {
        variants: [v('Button', 'a'), v('Button', 'a'), v('Button', 'b')],
      },
      '../../charts/src/variants.ts': { variants: 'nope' },
      '../../core/src/variants.ts': {},
    });
    expect(list.map((x) => [x.layer, x.key])).toEqual([
      ['ui', 'Button/a'],
      ['ui', 'Button/b'],
    ]);
  });
});
