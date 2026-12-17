/**
 * variants.ts: the catalogue of every @apds/data variant, each with a name and a short note.
 *
 * Context: APDS documents each component in several variants (a dense table, a card grid, a
 * spreadsheet view, a docked or floating inspector). apps/builder finds every variants file under
 * packages by glob and lists these entries, so this file is the list for @apds/data.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array. Each render returns a demo from demos.tsx.
 * Gotcha: keep the ids unique, since other pages link to them, and add every new variant here or
 * it will be missing from the builder.
 */
import { createElement, type ReactNode } from 'react';
import {
  CalendarDemo,
  CardsDemo,
  InspectorDemo,
  KanbanDemo,
  LedgerDemo,
  SheetDemo,
  TreeDemo,
} from './demos/componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'data-table-ledger',
    component: 'DataTable',
    name: 'Ledger',
    note: 'Dense ruled rows, grouped sections, inline edit, 10,000 rows virtualised, sort icons on every header.',
    render: () => createElement(LedgerDemo),
  },
  {
    id: 'data-table-sheet',
    component: 'DataTable',
    name: 'Spreadsheet',
    note: 'A1 grid with row numbers, arrow-key cells and a formula bar that evaluates =A1*2+B3.',
    render: () => createElement(SheetDemo),
  },
  {
    id: 'data-table-cards',
    component: 'DataTable',
    name: 'Card grid',
    note: 'Same sort, search and column prefs as cards, one column on a phone.',
    render: () => createElement(CardsDemo),
  },
  {
    id: 'tree-outline',
    component: 'Tree',
    name: 'Outline',
    note: 'Indented hierarchy with eye and lock on the right, filter, breadcrumb, expand-all toggle, drag reorder.',
    render: () => createElement(TreeDemo, { variant: 'outline' }),
  },
  {
    id: 'tree-layers',
    component: 'Tree',
    name: 'Layers',
    note: 'Layer-panel style: eye and lock on the left, guide lines and grip handles.',
    render: () => createElement(TreeDemo, { variant: 'layers' }),
  },
  {
    id: 'inspector-docked',
    component: 'Inspector',
    name: 'Docked',
    note: 'Right-hand column with accordion sections; controls are inferred from the Zod component.',
    render: () => createElement(InspectorDemo, { variant: 'docked' }),
  },
  {
    id: 'inspector-floating',
    component: 'Inspector',
    name: 'Floating',
    note: 'Draggable card over the content with the same typed field renderers.',
    render: () => createElement(InspectorDemo, { variant: 'floating' }),
  },
  {
    id: 'kanban-lanes',
    component: 'Kanban',
    name: 'Lanes',
    note: 'Side-by-side columns, drag and drop, plus move buttons for keyboard users.',
    render: () => createElement(KanbanDemo, { variant: 'lanes' }),
  },
  {
    id: 'kanban-tabs',
    component: 'Kanban',
    name: 'Tabs',
    note: 'One column at a time with counts, built for a phone.',
    render: () => createElement(KanbanDemo, { variant: 'tabs' }),
  },
  {
    id: 'calendar-month-week',
    component: 'Calendar',
    name: 'Month and week',
    note: 'Month grid or week view driven by the same task entities.',
    render: () => createElement(CalendarDemo),
  },
];
