/**
 * demos.tsx: sample tasks and small demo components that show every @apds/data view working.
 *
 * Context: the data views of @apds/data are documented on the wiki and in the demo app. Those pages
 * need believable records, and they need the same ones every time so screenshots and tests agree.
 * What it implements: the Task entity (a title, a plan with status, estimate, due date and owner,
 * and look settings), seedTasks (a repeatable list of tasks), and one demo per view: LedgerDemo
 * (10,000 rows), SheetDemo, CardsDemo, TreeDemo, InspectorDemo, KanbanDemo and CalendarDemo.
 * The point is the one-data-source idea: every demo reads the same entity model.
 * Gotcha: the demo data is seeded, so changing the seed or the sample names changes every screenshot.
 */
import { useMemo, useState } from 'react';
import { z } from 'zod';
import type { BoardItem } from '../board-model';
import { Calendar } from '../Calendar';
import { CardGrid } from '../CardGrid';
import { DataTable } from '../DataTable';
import { createWorld, defineEntity, flatten, useQuery } from '../entity';
import { fieldsFromSchema, type SectionSpec } from '../fields';
import { Inspector } from '../Inspector';
import { Kanban } from '../Kanban';
import { SheetTable } from '../SheetTable';
import { Tree } from '../Tree';
import type { Column } from '../table-model';
import type { TreeNode } from '../tree-model';

/** One entity type feeds every demo: the point of the entity-component model. */
export const Task = defineEntity('task', {
  Title: z.object({ text: z.string().min(1) }),
  Plan: z.object({
    status: z.enum(['todo', 'doing', 'done']),
    estimate: z.number(),
    due: z.string(),
    owner: z.string(),
  }),
  Look: z.object({ opacity: z.number().gt(0).lt(1), accentColor: z.string(), pinned: z.boolean() }),
});

const owners = ['Alex', 'Sam', 'Noor', 'Wren'];
const statuses = ['todo', 'doing', 'done'] as const;

export function seedTasks(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    Title: { text: `Task ${i + 1}` },
    Plan: {
      status: statuses[i % 3] ?? 'todo',
      estimate: ((i * 7) % 13) + 1,
      due: `2026-12-${String(((i * 5) % 28) + 1).padStart(2, '0')}`,
      owner: owners[i % owners.length] ?? 'Alex',
    },
    Look: { opacity: 0.5, accentColor: '#2f81f7', pinned: i % 4 === 0 },
  }));
}

type Row = Record<string, unknown> & { id: string };

const columns: Column<Row>[] = [
  {
    id: 'title',
    header: 'Title',
    accessor: (r) => r['Title.text'],
    editable: true,
    width: 200,
    href: (r) => `#/task/${r.id}`,
  },
  { id: 'status', header: 'Status', accessor: (r) => r['Plan.status'], width: 110 },
  {
    id: 'estimate',
    header: 'Estimate',
    accessor: (r) => r['Plan.estimate'],
    type: 'number',
    editable: true,
    width: 100,
  },
  { id: 'due', header: 'Due', accessor: (r) => r['Plan.due'], type: 'date', width: 120 },
  { id: 'owner', header: 'Owner', accessor: (r) => r['Plan.owner'], width: 110 },
];

const editMap: Record<string, [string, string]> = {
  title: ['Title', 'text'],
  estimate: ['Plan', 'estimate'],
};

function useTaskWorld(n: number) {
  const world = useMemo(() => createWorld(Task, seedTasks(n)), [n]);
  const entities = useQuery(world);
  const rows = useMemo(() => entities.map((e) => flatten(e) as Row), [entities]);
  const onEdit = (row: Row, col: string, value: string) => {
    const target = editMap[col];
    if (!target) return;
    const [comp, field] = target;
    const v = field === 'estimate' ? Number(value) : value;
    try {
      world.patch(row.id, comp as 'Title' | 'Plan', { [field]: v });
    } catch {
      /* invalid values are rejected by the schema and leave the row unchanged */
    }
  };
  return { world, entities, rows, onEdit };
}

export function LedgerDemo({ n = 10000 }: { n?: number }) {
  const t = useTaskWorld(n);
  return (
    <DataTable
      id="demo-ledger"
      rows={t.rows}
      columns={columns}
      rowId={(r) => r.id}
      groupBy={(r) => String(r['Plan.status'])}
      onEdit={t.onEdit}
      urlSync={false}
    />
  );
}
export function SheetDemo() {
  const t = useTaskWorld(200);
  return (
    <SheetTable
      id="demo-sheet"
      rows={t.rows}
      columns={columns}
      rowId={(r) => r.id}
      onEdit={t.onEdit}
      urlSync={false}
      height={320}
    />
  );
}
export function CardsDemo() {
  const t = useTaskWorld(24);
  return (
    <CardGrid id="demo-cards" rows={t.rows} columns={columns} rowId={(r) => r.id} urlSync={false} />
  );
}

const initialTree: TreeNode[] = [
  { id: 'scene', parentId: null, label: 'Scene' },
  { id: 'cam', parentId: 'scene', label: 'Camera' },
  { id: 'lights', parentId: 'scene', label: 'Lights' },
  { id: 'key', parentId: 'lights', label: 'Key light' },
  { id: 'fill', parentId: 'lights', label: 'Fill light', hidden: true },
  { id: 'props', parentId: null, label: 'Props' },
  { id: 'chair', parentId: 'props', label: 'Chair', locked: true },
];
export function TreeDemo({ variant }: { variant: 'outline' | 'layers' }) {
  const [nodes, setNodes] = useState(initialTree);
  const [sel, setSel] = useState<string | null>('key');
  return (
    <Tree nodes={nodes} onChange={setNodes} selectedId={sel} onSelect={setSel} variant={variant} />
  );
}

export function InspectorDemo({ variant }: { variant: 'docked' | 'floating' }) {
  const [values, setValues] = useState<Record<string, Record<string, unknown>>>({
    plan: { status: 'doing', estimate: 5, due: '2026-12-24', owner: 'Sam' },
    look: { opacity: 0.6, accentColor: '#2f81f7', pinned: true },
  });
  const sections: SectionSpec[] = [
    { id: 'plan', title: 'Plan', fields: fieldsFromSchema(Task.components.Plan) },
    { id: 'look', title: 'Look', fields: fieldsFromSchema(Task.components.Look) },
  ];
  return (
    <div className="flex h-96 justify-end bg-bg/50">
      <Inspector
        title="Task"
        variant={variant}
        sections={sections}
        values={values}
        onChange={(s, k, v) => setValues((o) => ({ ...o, [s]: { ...o[s], [k]: v } }))}
      />
    </div>
  );
}

const kanbanColumns = statuses.map((s) => ({ id: s, title: s[0]?.toUpperCase() + s.slice(1) }));
function useBoardItems() {
  const t = useTaskWorld(9);
  const [override, setOverride] = useState<BoardItem[] | null>(null);
  const items: BoardItem[] = useMemo(
    () =>
      t.entities.map((e) => ({
        id: e.id,
        title: e.data.Title?.text ?? '',
        column: e.data.Plan?.status,
        date: e.data.Plan?.due,
      })),
    [t.entities],
  );
  return { items: override ?? items, setItems: setOverride };
}
export function KanbanDemo({ variant }: { variant: 'lanes' | 'tabs' }) {
  const b = useBoardItems();
  return <Kanban items={b.items} columns={kanbanColumns} onChange={b.setItems} variant={variant} />;
}
export function CalendarDemo() {
  const b = useBoardItems();
  return <Calendar items={b.items} initial="2026-12-17" />;
}
