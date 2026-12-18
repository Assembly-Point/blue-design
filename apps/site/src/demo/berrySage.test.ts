import { describe, expect, it } from 'vitest';
import { answer, findAmount, findField, findVariety, SAGE_SUGGESTIONS, weight } from './berrySage';

describe('Berry Sage', () => {
  it('answers every suggested question from the farm data, in both languages', () => {
    for (const lang of ['fr', 'en'] as const) {
      for (const q of SAGE_SUGGESTIONS[lang]) {
        const a = answer(q, lang);
        expect(a.source).not.toBe('none');
        expect(a.text.length).toBeGreaterThan(20);
      }
    }
  });

  it('tells when Liberty ripens and where it grows', () => {
    const a = answer('When do we harvest Liberty?', 'en');
    expect(a.source).toBe('varieties');
    expect(a.text).toContain('Liberty ripens late, in August');
    expect(a.text).toContain('Rang des Outardes');
  });

  it('gives the soil pH of the field it was asked about, and flags a bad one', () => {
    expect(answer('What is the soil pH in Champ du Ruisseau?', 'en').text).toContain(
      'pH in Champ du Ruisseau is 4.8',
    );
    expect(answer('Quel est le pH du sol à la Butte à Gilles?', 'fr').text).toContain('4,6');
  });

  it('counts pies from the weight of berries, with the shelf value', () => {
    const a = answer('How many pies can 100 kg make?', 'en');
    expect(a.source).toBe('pies');
    // 100 000 g of berries, 650 g per classic pie: 153 pies at $22.
    expect(a.text).toContain('153 pies');
    expect(a.text).toContain('$3,366');
  });

  it('picks the recipe the question names, and reads pounds', () => {
    expect(answer('Combien de chaussons avec 12 kg?', 'fr').text).toContain('100 tartes');
    const lb = answer('how many hand pies with 100 lb', 'en');
    expect(lb.text).toContain('100 lb of berries make 377 pies');
  });

  it('writes weights in the unit the grower chose', () => {
    expect(weight(5, 'metric', 'en')).toBe('5 kg');
    expect(weight(4.5, 'metric', 'fr')).toBe('4,5 kg');
    expect(weight(5, 'imperial', 'en')).toBe('11 lb');
    expect(answer('How many pies with 220 berries', 'en', 'imperial').text).toContain('220 lb');
  });

  it('finds fields, varieties and amounts in a sentence', () => {
    expect(findField('ph de la pointe nord')?.id).toBe('f5');
    expect(findField('Rang des Outardes')?.id).toBe('f3');
    expect(findField('hello')).toBeUndefined();
    expect(findVariety('les chandler sont gros')?.id).toBe('chandler');
    expect(findAmount('50 kg', 'metric')).toEqual({ kg: 50, units: 'metric' });
    expect(findAmount('pas de nombre', 'metric')).toBeNull();
  });

  it('answers buyers, pests and the dog, and never makes up an answer', () => {
    expect(answer('Who buys our berries each week?', 'en').text).toContain('1,465 kg a week');
    expect(answer('Quels ravageurs sont ouverts?', 'fr').source).toBe('pests');
    expect(answer('Does Biscuit like them?', 'en').text).toContain('Biscuit');
    const none = answer('What is the capital of Peru?', 'en');
    expect(none.source).toBe('none');
    expect(none.text).toContain('do not know');
  });

  it('gives the same answer every time', () => {
    expect(answer('Quand récolte-t-on les Duke?', 'fr')).toEqual(
      answer('Quand récolte-t-on les Duke?', 'fr'),
    );
  });
});
