import { describe, expect, it } from 'vitest';
import { keepInside, labelWidth, wrapLabel } from './labelFit';

describe('wrapLabel', () => {
  it('puts words on lines that fit and keeps every word', () => {
    const lines = wrapLabel('Champ du Ruisseau', 60);
    expect(lines).toEqual(['Champ du', 'Ruisseau']);
    for (const line of lines) expect(labelWidth(line)).toBeLessThanOrEqual(60);
  });

  it('keeps a short label on one line and a too long word whole', () => {
    expect(wrapLabel('Lun', 60)).toEqual(['Lun']);
    expect(wrapLabel('Rendement', 20)).toEqual(['Rendement']);
  });
});

describe('keepInside', () => {
  it('moves a label that would cross either edge and leaves the others alone', () => {
    const half = labelWidth('June 30') / 2;
    expect(keepInside(395, 'June 30', 400)).toBe(400 - half);
    expect(keepInside(2, 'June 30', 400)).toBe(half);
    expect(keepInside(200, 'June 30', 400)).toBe(200);
  });
});
