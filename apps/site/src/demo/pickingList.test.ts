import { describe, expect, it } from 'vitest';
import { seedRows } from './pickingList';

describe('picking list seed', () => {
  it('starts the day on the fields that are picked or ripening, one row each', () => {
    const rows = seedRows((row, field) => `Row ${row}, ${field}`);
    expect(rows).toEqual([
      'Row 12, Champ du Ruisseau',
      'Row 7, Butte à Gilles',
      'Row 9, Rang des Outardes',
      'Row 3, Le Grand Ouest',
    ]);
  });

  it('leaves out the fields that are flowering or resting', () => {
    const rows = seedRows((_row, field) => field).join('|');
    expect(rows).not.toContain('Pointe Nord');
    expect(rows).not.toContain('La Sauvage');
  });
});
