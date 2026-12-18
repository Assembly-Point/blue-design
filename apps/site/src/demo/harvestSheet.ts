/**
 * harvestSheet.ts: the harvest sheet of Ferme Bleuet: kilograms per field, price, revenue and pies.
 *
 * Where it lives: apps/site/src/demo, read by SheetsDemo.
 * Problem: SheetTable keeps raw cell text, and a formula typed in a cell is replaced by its value on commit. To
 * show real formulas that keep working when an input changes, the sheet keeps formulas as text (for example
 * "=B1*C1") and evaluates them itself when it draws.
 * What it does: builds the rows from FIELDS and VARIETIES, evaluates any cell (recursively, with a depth guard
 * against loops), and reads the total row. Cell references use the sheet's own letters: A is the first column.
 * Gotcha: references are by row position, so the table must not be sorted (the demo turns sorting off).
 */
import { evalFormula } from '@blue-design/data';
import { FIELDS, PIES, VARIETIES } from '../farm/domain';
import { piesPerKg } from './pieModel';

export const SHEET_COLUMNS = ['field', 'kg', 'price', 'revenue', 'pieKg', 'perKg', 'pies'] as const;
export type SheetColumn = (typeof SHEET_COLUMNS)[number];

export interface SheetRow {
  id: string;
  field: string;
  kg: string;
  price: string;
  revenue: string;
  pieKg: string;
  perKg: string;
  pies: string;
}

/** Fresh-market price per kilogram by field, in Canadian dollars. The wild lowbush berries fetch the most. */
const PRICE: Record<string, number> = { f1: 3.2, f2: 3.4, f3: 3.8, f4: 3.6, f5: 3.5, f6: 9.5 };
/** Kilograms of each field set aside for the pie kitchen. */
const PIE_KG: Record<string, number> = { f1: 600, f2: 250, f3: 900, f4: 400, f5: 150, f6: 200 };

/** Expected season yield of a field: bushes times the variety's yield; the wild field has no bushes, so by area. */
export function expectedKg(fieldId: string): number {
  const f = FIELDS.find((x) => x.id === fieldId);
  if (!f) return 0;
  if (f.bushes === 0) return Math.round(f.hectares * 3000);
  const variety = VARIETIES.find((v) => v.id === f.variety);
  return Math.round(f.bushes * (variety?.yieldKg ?? 0));
}

const classicPerKg = piesPerKg(PIES.find((p) => p.id === 'classic') ?? { berriesG: 650 });

/** One row per field, then a total row. Every revenue and pie cell is a formula on its own row. */
export function harvestRows(): SheetRow[] {
  const rows: SheetRow[] = FIELDS.map((f, i) => {
    const n = i + 1;
    return {
      id: f.id,
      field: f.name,
      kg: String(expectedKg(f.id)),
      price: String(PRICE[f.id] ?? 0),
      revenue: `=B${n}*C${n}`,
      pieKg: String(PIE_KG[f.id] ?? 0),
      perKg: String(classicPerKg),
      pies: `=E${n}*F${n}`,
    };
  });
  const sum = (col: string) => `=${rows.map((_, i) => `${col}${i + 1}`).join('+')}`;
  const products = (a: string, b: string) =>
    `=${rows.map((_, i) => `${a}${i + 1}*${b}${i + 1}`).join('+')}`;
  rows.push({
    id: 'total',
    field: '',
    kg: sum('B'),
    price: '',
    revenue: products('B', 'C'),
    pieKg: sum('E'),
    perKg: '',
    pies: products('E', 'F'),
  });
  return rows;
}

/** Value of a cell as a number: plain numbers as typed, formulas evaluated, blanks and text as 0. */
export function cellNumber(
  rows: readonly SheetRow[],
  rowIndex: number,
  col: SheetColumn,
  depth = 0,
): number {
  const raw = rows[rowIndex]?.[col] ?? '';
  if (raw.startsWith('=')) {
    if (depth > 8) return 0;
    try {
      return evalFormula(raw, (ref) => {
        const m = /^([A-Z])(\d+)$/.exec(ref);
        const refCol = SHEET_COLUMNS[(m?.[1] ?? 'A').charCodeAt(0) - 65];
        return refCol ? cellNumber(rows, Number(m?.[2]) - 1, refCol, depth + 1) : 0;
      });
    } catch {
      return Number.NaN;
    }
  }
  const n = Number(raw.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}
