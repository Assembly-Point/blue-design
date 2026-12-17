import { describe, expect, it } from 'vitest';
import {
  comment,
  decide,
  exportMarkdown,
  mergeDecisions,
  progress,
  verdictForKey,
} from './decisions';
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

describe('decisions', () => {
  it('toggles a verdict off when pressed twice and keeps the comment', () => {
    let m = decide({}, 'Button/a', 'variant', 'keep', 1);
    m = comment(m, 'Button/a', 'variant', 'nice', 2);
    expect(m['Button/a']?.verdict).toBe('keep');
    m = decide(m, 'Button/a', 'variant', 'keep', 3);
    expect(m['Button/a']).toMatchObject({ verdict: null, comment: 'nice' });
  });

  it('merges remote decisions by newest write', () => {
    const local = decide({}, 'a', 'variant', 'veto', 10);
    const out = mergeDecisions(local, [
      { id: 'a', kind: 'variant', verdict: 'keep', comment: '', updatedAt: 5 },
      { id: 'b', kind: 'variant', verdict: 'maybe', comment: '', updatedAt: 5 },
    ]);
    expect(out.a?.verdict).toBe('veto');
    expect(out.b?.verdict).toBe('maybe');
  });

  it('counts only decided ids and maps keys', () => {
    const m = decide({}, 'a', 'variant', 'keep', 1);
    expect(progress(['a', 'b'], m)).toEqual({ decided: 1, total: 2, percent: 50 });
    expect(progress([], m).percent).toBe(0);
    expect(verdictForKey('K')).toBe('keep');
    expect(verdictForKey('x')).toBeUndefined();
  });

  it('exports vetoes first with comments', () => {
    let m = decide({}, 'a', 'variant', 'keep', 1);
    m = decide(m, 'b', 'variant', 'veto', 1);
    m = comment(m, 'b', 'variant', 'too round', 2);
    const md = exportMarkdown(
      [
        { id: 'a', group: 'Button', name: 'Pill' },
        { id: 'b', group: 'Button', name: 'Square' },
        { id: 'c', group: 'Button', name: 'Ghost' },
      ],
      m,
    );
    expect(md.indexOf('## Veto')).toBeLessThan(md.indexOf('## Keep'));
    expect(md).toContain('> too round');
    expect(md).toContain('## Undecided (1)');
  });
});
