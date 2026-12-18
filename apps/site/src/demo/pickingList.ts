/**
 * pickingList.ts: the rows a picker starts the day with on the offline picking list.
 *
 * Where it lives: apps/site/src/demo, used by SyncDemo.tsx.
 * Problem: the offline list started empty, which hides what it is for. A picker needs the day's rows ready,
 * so the list can be ticked in the field even with no signal.
 * What it does: picks the fields that are being picked or about to be, and gives each one a row number,
 * the same every day of the demo, so the list reads like a real work order.
 * Gotcha: rows are plain titles; the sync engine (core items store) owns ticking, queueing and conflicts.
 */
import { FIELDS } from '../farm/domain';

/** Row of each field the crew starts on, by field id. Deterministic on purpose. */
const START_ROW: Record<string, number> = { f1: 12, f2: 7, f3: 9, f4: 3 };

/** One title per field being picked (or ripening), written by `label(row, fieldName)` in the page language. */
export function seedRows(label: (row: number, field: string) => string): string[] {
  return FIELDS.filter((f) => f.status === 'harvesting' || f.status === 'fruiting').map((f) =>
    label(START_ROW[f.id] ?? 1, f.name),
  );
}
