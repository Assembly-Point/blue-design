import { describe, expect, it } from 'vitest';
import { BUILTIN_SPECS } from './builtin';
import { localizedSpecCopy, SPEC_FR } from './builtin.fr';

describe('the French copy of the specs', () => {
  it('every builtin spec has French states, a11y notes and variant notes in the same shape', () => {
    for (const spec of BUILTIN_SPECS) {
      const fr = SPEC_FR[spec.id];
      expect(fr, spec.id).toBeDefined();
      expect(fr?.a11y.length, spec.id).toBe(spec.a11y.length);
      for (const v of spec.variants) expect(fr?.variants[v.id], `${spec.id}/${v.id}`).toBeTruthy();
    }
  });

  it('serves the French text in French and the English text otherwise', () => {
    const button = BUILTIN_SPECS.find((s) => s.id === 'button');
    expect(button).toBeDefined();
    if (!button) return;
    const fr = localizedSpecCopy(button, 'fr');
    const en = localizedSpecCopy(button, 'en');
    expect(fr.states.disabled).not.toBe(button.states.disabled);
    expect(en.states.disabled).toBe(button.states.disabled);
    expect(fr.variantNote('primary', 'x')).toContain('accent');
  });
});
