/**
 * DataDemo.tsx: the "Farm records" page, where the data components work on the blueberry farm.
 *
 * Where it lives: apps/site/src/demo, route /demo/data. Problem: the data components (tables, boards, queues,
 * schedules, documents) must be shown AND used. What it does: composes the pie ledgers (PieTables), the bakery
 * (PieKitchen), the planning views (FarmBoards) and the field journal. Every component sits in a <Ds> frame so
 * the design lens can name it. All numbers come from farm/domain.ts.
 */
import { useDemosT } from './catalog.demos';
import { FarmBoards } from './FarmBoards';
import { FieldJournal } from './FieldJournal';
import { PieKitchen } from './PieKitchen';
import { PieTables } from './PieTables';

export function DataDemo() {
  const t = useDemosT();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4">
      <h1 className="text-2xl font-semibold text-fg">{t('Demo.Data.Title')}</h1>
      <PieTables />
      <PieKitchen />
      <FarmBoards />
      <FieldJournal />
    </div>
  );
}
