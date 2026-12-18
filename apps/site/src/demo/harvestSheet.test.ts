import { describe, expect, it } from 'vitest';
import { cellNumber, expectedKg, harvestRows } from './harvestSheet';

describe('harvest sheet', () => {
  it('computes revenue as kilograms times price on each field row', () => {
    const rows = harvestRows();
    expect(cellNumber(rows, 0, 'revenue')).toBeCloseTo(28800 * 3.2, 5);
  });

  it('totals the kilograms and the revenue of all fields', () => {
    const rows = harvestRows();
    const last = rows.length - 1;
    const kg = rows.slice(0, last).reduce((s, _, i) => s + cellNumber(rows, i, 'kg'), 0);
    const revenue = rows.slice(0, last).reduce((s, _, i) => s + cellNumber(rows, i, 'revenue'), 0);
    expect(cellNumber(rows, last, 'kg')).toBe(kg);
    expect(cellNumber(rows, last, 'revenue')).toBeCloseTo(revenue, 5);
  });

  it('follows an edit: more kilograms in a field raises its revenue and the total', () => {
    const rows = harvestRows();
    const before = cellNumber(rows, rows.length - 1, 'revenue');
    const edited = rows.map((r, i) => (i === 0 ? { ...r, kg: '30000' } : r));
    expect(cellNumber(edited, 0, 'revenue')).toBeCloseTo(30000 * 3.2, 5);
    expect(cellNumber(edited, edited.length - 1, 'revenue')).toBeCloseTo(before + 1200 * 3.2, 5);
  });

  it('turns kilograms for pies into pies with the classic recipe (1.54 per kg)', () => {
    expect(cellNumber(harvestRows(), 0, 'pies')).toBeCloseTo(600 * 1.54, 5);
  });

  it('does not loop forever on a formula that refers to itself', () => {
    const rows = harvestRows().map((r, i) => (i === 0 ? { ...r, kg: '=B1' } : r));
    expect(cellNumber(rows, 0, 'kg')).toBe(0);
  });

  it('estimates the wild field by area because it has no planted bushes', () => {
    expect(expectedKg('f6')).toBe(3600);
    expect(expectedKg('nope')).toBe(0);
  });
});
